"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isAdminMockMode } from "@/lib/admin/mock-mode";
import { createAdminClient } from "@/lib/supabase/admin";
export async function manageUserAccount(
  targetUserId: string,
  action: "approve_student" | "block" | "unblock",
): Promise<{ success: boolean; message: string }> {
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      targetUserId,
    )
  ) {
    return { success: false, message: "Invalid user ID." };
  }

  if (!["approve_student", "block", "unblock"].includes(action)) {
    return { success: false, message: "Unsupported account action." };
  }

  if (isAdminMockMode()) {
    return {
      success: false,
      message: "Account changes are disabled in mock mode.",
    };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      message: "Your session has expired. Please sign in again.",
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, account_status")
    .eq("id", user.id)
    .maybeSingle();

  if (
    profileError ||
    !profile ||
    !["admin", "superadmin"].includes(profile.role) ||
    profile.account_status !== "active"
  ) {
    return {
      success: false,
      message: "Active administrator access is required.",
    };
  }

  // A pending administrator must never receive management permissions.
  const { data: hasAdminAccess, error: adminAccessError } =
    await supabase.rpc("is_admin");

  if (adminAccessError || hasAdminAccess !== true) {
    return {
      success: false,
      message: "Approved administrator access is required.",
    };
  }
  const { error } = await supabase.rpc("manage_account", {
    p_target_user_id: targetUserId,
    p_action: action,
  });

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/users");

  return {
    success: true,
    message:
      action === "approve_student"
        ? "Student account approved."
        : action === "block"
          ? "Account blocked."
          : "Account unblocked.",
  };
}

export async function deleteUserAccount(
  targetUserId: string,
): Promise<{ success: boolean; message: string }> {
  // 1. Validate the target user ID.
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      targetUserId,
    )
  ) {
    return { success: false, message: "Invalid user ID." };
  }

  // 2. Disable account deletion in mock mode.
  if (isAdminMockMode()) {
    return {
      success: false,
      message: "Account deletion is disabled in mock mode.",
    };
  }

  // 3. Authenticate using the normal session-based client.
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      message: "Your session has expired. Please sign in again.",
    };
  }

  // 4. Only active superadmins can delete accounts.
  const { data: actor, error: actorError } = await supabase
    .from("profiles")
    .select("role, account_status")
    .eq("id", user.id)
    .maybeSingle();

  if (
    actorError ||
    !actor ||
    actor.role !== "superadmin" ||
    actor.account_status !== "active"
  ) {
    return {
      success: false,
      message: "Only active superadmins can delete accounts.",
    };
  }

  // Confirm superadmin authority through the database.
  const { data: hasSuperadminAccess, error: superadminAccessError } =
    await supabase.rpc("is_superadmin");

  if (superadminAccessError || hasSuperadminAccess !== true) {
    return {
      success: false,
      message: "Active superadministrator access is required.",
    };
  }

  // 5. Prevent self-deletion.
  if (targetUserId.toLowerCase() === user.id.toLowerCase()) {
    return {
      success: false,
      message: "You cannot delete your own account.",
    };
  }

  try {
    // This client uses the server-only Supabase secret key.
    // Never import it into a client component.
    const adminSupabase = createAdminClient();

    // 6. Look up the target with privileged read access.
    const { data: target, error: targetError } = await adminSupabase
      .from("profiles")
      .select("id, role")
      .eq("id", targetUserId)
      .maybeSingle();

    if (targetError) {
      return {
        success: false,
        message: "Unable to verify the target account.",
      };
    }

    if (!target) {
      return {
        success: false,
        message: "Account not found.",
      };
    }

    // 7. Superadmin accounts are never eligible.
    if (target.role === "superadmin") {
      return {
        success: false,
        message: "Superadmin accounts cannot be deleted.",
      };
    }

    if (!["admin", "student"].includes(target.role)) {
      return {
        success: false,
        message: "This account role is not eligible for deletion.",
      };
    }

    // 8. Do not delete accounts that still own posts.
    const { count: postCount, error: postsError } = await adminSupabase
      .from("posts")
      .select("id", { count: "exact", head: true })
      .eq("author_id", targetUserId);

    if (postsError) {
      return {
        success: false,
        message: "Unable to verify post ownership.",
      };
    }

    if (postCount === null) {
      return {
        success: false,
        message: "Unable to determine post ownership.",
      };
    }

    if (postCount > 0) {
      return {
        success: false,
        message: "This account owns posts. Reassign its posts before deletion.",
      };
    }

    // 9. Record the request before the destructive operation.
    // This is NOT proof that deletion succeeded.
    const { error: requestAuditError } = await adminSupabase
      .from("account_audit_log")
      .insert({
        actor_id: user.id,
        target_user_id: targetUserId,
        action: "delete_account_requested",
        details: {
          target_role: target.role,
          actor_role: actor.role,
        },
      });

    if (requestAuditError) {
      return {
        success: false,
        message: "Unable to record the deletion request.",
      };
    }

    // 10. Delete the Auth user.
    // This also cascades to profiles through profiles_id_fkey.
    // The database trigger protects superadmin profiles.
    const { error: deletionError } =
      await adminSupabase.auth.admin.deleteUser(targetUserId);

    if (deletionError) {
      console.error("Account deletion failed:", deletionError.message);

      return {
        success: false,
        message:
          "Account deletion failed. The account may have dependent records or Storage objects.",
      };
    }

    // 11. Record successful completion separately.
    // target_user_id has no profile FK, so it survives deletion.
    const { error: completionAuditError } = await adminSupabase
      .from("account_audit_log")
      .insert({
        actor_id: user.id,
        target_user_id: targetUserId,
        action: "delete_account",
        details: {
          previous_role: target.role,
          actor_role: actor.role,
        },
      });

    if (completionAuditError) {
      console.error(
        "Account deleted, but completion audit failed:",
        completionAuditError.message,
      );

      revalidatePath("/admin");
      revalidatePath("/admin/users");

      return {
        success: true,
        message:
          "Account deleted, but the completion audit could not be recorded. Please notify the system administrator.",
      };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/users");

    return {
      success: true,
      message: "Account permanently deleted.",
    };
  } catch (error) {
    console.error("Unexpected account deletion error:", error);

    return {
      success: false,
      message:
        "An unexpected error occurred. Verify the account status before retrying.",
    };
  }
}
