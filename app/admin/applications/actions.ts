"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isAdminMockMode } from "@/lib/admin/mock-mode";

export async function reviewAdminApplication(
  targetUserId: string,
  action: "approve_admin" | "reject_admin",
): Promise<{ success: boolean; message: string }> {
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      targetUserId,
    )
  ) {
    return { success: false, message: "Invalid applicant ID." };
  }

  if (action !== "approve_admin" && action !== "reject_admin") {
    return { success: false, message: "Unsupported review action." };
  }

  if (isAdminMockMode()) {
    return {
      success: false,
      message: "Application reviews are disabled in mock mode.",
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
    profile.role !== "superadmin" ||
    profile.account_status !== "active"
  ) {
    return {
      success: false,
      message: "Only an active superadmin can review these applications.",
    };
  }

  // Independently verify superadmin permissions in the database.
  const { data: hasSuperadminAccess, error: superadminAccessError } =
    await supabase.rpc("is_superadmin");

  if (superadminAccessError || hasSuperadminAccess !== true) {
    return {
      success: false,
      message: "Active superadministrator access is required.",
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
  revalidatePath("/admin/applications");
  revalidatePath("/admin/users");

  return {
    success: true,
    message:
      action === "approve_admin"
        ? "Administrator application approved."
        : "Administrator application rejected.",
  };
}
