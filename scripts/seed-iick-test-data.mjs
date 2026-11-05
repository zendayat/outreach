import { createClient } from "@supabase/supabase-js";
import { randomBytes, randomUUID } from "node:crypto";
import { chmod, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const MANIFEST_PATH = path.join(ROOT, "iick-test-seed-manifest.json");
const CREDENTIALS_PATH = path.join(ROOT, "iick-test-credentials.json");

const SUPERADMIN_ID = "8872e674-b02a-46bb-9582-d5ecbceffdbf";
const EXECUTE = process.argv.includes("--execute");

const TEST_USERS = [
  {
    full_name: "Yusuf Abdullah",
    email: "yusuf.abdullah@example.test",
    phone: "+254700000102",
    location: "Nairobi",
    role: "admin",
    is_revert: false,
    student_status: "not_applicable",
    account_status: "active",
  },
  {
    full_name: "Maryam Ali",
    email: "maryam.ali@example.test",
    phone: "+254700000103",
    location: "Kilifi",
    role: "admin",
    is_revert: false,
    student_status: "not_applicable",
    account_status: "active",
  },
  {
    full_name: "Daniel Mwangi",
    email: "daniel.mwangi@example.test",
    phone: "+254700000104",
    location: "Mombasa",
    role: "student",
    is_revert: true,
    student_status: "pending",
    account_status: "active",
  },
  {
    full_name: "Fatuma Said",
    email: "fatuma.said@example.test",
    phone: "+254700000105",
    location: "Malindi",
    role: "student",
    is_revert: true,
    student_status: "approved",
    account_status: "active",
  },
  {
    full_name: "Peter Kamau",
    email: "peter.kamau@example.test",
    phone: null,
    location: "Nairobi",
    role: "student",
    is_revert: false,
    student_status: "pending",
    account_status: "active",
  },
  {
    full_name: "Khadija Noor",
    email: "khadija.noor@example.test",
    phone: "+254700000107",
    location: "Kilifi",
    role: "student",
    is_revert: true,
    student_status: "approved",
    account_status: "active",
  },
  {
    full_name: "",
    email: "new.student@example.test",
    phone: "+254700000108",
    location: null,
    role: "student",
    is_revert: false,
    student_status: "pending",
    account_status: "active",
  },
];

const REVERTS = [
  {
    full_name: "Daniel Mwangi",
    email: "daniel.mwangi@example.test",
    phone: "+254700000201",
    location: "Mombasa",
  },
  {
    full_name: "Sarah Wanjiku",
    email: "sarah.wanjiku@example.test",
    phone: "+254700000202",
    location: "Nairobi",
  },
  {
    full_name: "Ibrahim Juma",
    email: "ibrahim.juma@example.test",
    phone: "+254700000203",
    location: "Kilifi",
  },
  {
    full_name: "Mary Njeri",
    email: "mary.njeri@example.test",
    phone: "+254700000204",
    location: "Malindi",
  },
];

const QUESTIONS = [
  {
    full_name: "Abdullah M.",
    email: "abdullah@example.test",
    question:
      "Subject: Understanding the purpose of life\n\nHow does Islam explain the purpose of our existence, and where can I start learning about it?",
  },
  {
    full_name: "Sarah K.",
    email: "sarah@example.test",
    question:
      "Subject: Learning about Islam\n\nI would like to learn about the basic beliefs and practices of Islam. Are beginner classes available?",
  },
  {
    full_name: "Mohamed A.",
    email: "mohamed@example.test",
    question:
      "Subject: Speaking with someone\n\nIs there someone I can speak with to ask a few questions about becoming Muslim?",
  },
];

const VOLUNTEERS = Array.from({ length: 10 }, (_, index) => {
  const number = String(index + 1).padStart(3, "0");

  return {
    full_name: `Test Volunteer ${number}`,
    email: `volunteer${number}@example.test`,
    location: null,
    available_from: null,
    experience: null,
    status: "pending",
  };
});

const POSTS = [
  {
    slug: "what-is-islam",
    title: "What Is Islam?",
    excerpt:
      "Discover the foundations of Islam, its central beliefs, and what it means to worship one God.",
    content:
      "Islam is a monotheistic faith centered on the worship of one God, Allah, and following the guidance revealed through His prophets, including Muhammad ﷺ. The word Islam conveys submission to God, and its teachings emphasize faith, prayer, charity, justice, good character, and compassion. Muslims believe the Qur'an is the final revelation from God.",
    cover_image: "/assets/bluebg.jpg",
    category: "Foundations of Islam",
    status: "draft",
    created_at: "2026-01-15T00:00:00.000Z",
    published_at: null,
  },
  {
    slug: "is-islam-terrorism",
    title: "Is Islam Terrorism?",
    excerpt:
      "Explore the distinction between the teachings of Islam and the actions of individuals or groups.",
    content:
      "Islam and terrorism are not synonymous. Islam teaches the sanctity of human life, justice, mercy, and accountability for one's actions. Understanding Islam through its primary teachings provides a more accurate picture of the faith.",
    cover_image: "/assets/bluebg.jpg",
    category: "Misconceptions",
    status: "draft",
    created_at: "2026-01-20T00:00:00.000Z",
    published_at: null,
  },
  {
    slug: "standing-with-the-truth",
    title: "Standing With the Truth",
    excerpt:
      "Why sincere inquiry, honesty, and seeking reliable knowledge matter when searching for truth.",
    content:
      "Standing with the truth requires honesty, courage, and a willingness to seek knowledge even when it challenges our assumptions. Seeking the truth begins with sincere questions, reliable knowledge, reflection, and a commitment to follow evidence wherever it leads.",
    cover_image: "/assets/bluebg.jpg",
    category: "Seeking Knowledge",
    status: "draft",
    created_at: "2026-02-01T00:00:00.000Z",
    published_at: null,
  },
  {
    slug: "why-learn-about-islam",
    title: "Why Learn About Islam?",
    excerpt:
      "An invitation to learn about Islam directly, ask questions, and move beyond assumptions.",
    content:
      "Learning about Islam provides an opportunity to understand its beliefs, practices, history, and worldview directly rather than relying on assumptions or second-hand portrayals. Islam encourages the pursuit of knowledge and invites people to reflect, ask questions, and seek understanding.",
    cover_image: "/assets/bluebg.jpg",
    category: "Discover Islam",
    status: "draft",
    created_at: "2026-02-10T00:00:00.000Z",
    published_at: null,
  },
];

function fail(message) {
  throw new Error(message);
}

function checkError(result, label) {
  if (result.error) {
    throw new Error(`${label}: ${result.error.message}`);
  }

  return result.data;
}

async function main() {
  process.loadEnvFile(path.join(ROOT, ".env.local"));

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secret) {
    fail(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in .env.local."
    );
  }

  if (!secret.startsWith("sb_secret_")) {
    fail(
      "SUPABASE_SECRET_KEY does not appear to be a new-format sb_secret_ key."
    );
  }

  const supabase = createClient(url, secret, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });

  const manifest = {
    seed_id: randomUUID(),
    created_at: new Date().toISOString(),
    superadmin_reference_id: SUPERADMIN_ID,
    auth_user_ids: [],
    profile_ids: [],
    admin_application_ids: [],
    new_revert_ids: [],
    question_ids: [],
    volunteer_ids: [],
    post_ids: [],
  };

  const credentials = [];
  const createdAuthIds = [];

  console.log("\nIICK test-data seed preflight");
  console.log("-----------------------------");
  console.log(`Mode: ${EXECUTE ? "EXECUTE" : "PREVIEW ONLY"}`);
  console.log(`Test Auth users: ${TEST_USERS.length}`);
  console.log(`New revert submissions: ${REVERTS.length}`);
  console.log(`Questions: ${QUESTIONS.length}`);
  console.log(`Volunteer submissions: ${VOLUNTEERS.length}`);
  console.log(`Draft posts: ${POSTS.length}`);

  const { data: superadmin, error: superadminError } =
    await supabase
      .from("profiles")
      .select("id, role, account_status")
      .eq("id", SUPERADMIN_ID)
      .maybeSingle();

  if (superadminError) {
    fail(`Could not verify the superadmin: ${superadminError.message}`);
  }

  if (
    !superadmin ||
    superadmin.role !== "superadmin" ||
    superadmin.account_status !== "active"
  ) {
    fail("The expected active superadmin profile was not found.");
  }

  const existingEmails = new Set();

  for (let page = 1; ; page += 1) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage: 100,
    });

    if (error) {
      fail(`Could not inspect Auth users: ${error.message}`);
    }

    for (const user of data.users) {
      if (user.email) existingEmails.add(user.email.toLowerCase());
    }

    if (data.users.length < 100) break;
  }

  const conflicts = TEST_USERS
    .map((user) => user.email)
    .filter((email) => existingEmails.has(email.toLowerCase()));

  if (conflicts.length) {
    fail(
      `These test emails already exist. Nothing was created:\n${conflicts.join("\n")}`
    );
  }

  console.log("\nPreflight passed.");
  console.log("All seven test emails are unused.");
  console.log("The existing superadmin reference is valid.");

  if (!EXECUTE) {
    console.log("\nPreview complete. No database changes were made.");
    console.log("Review the script, then use --execute when ready.");
    return;
  }

  try {
    // Create Auth users. The existing database trigger should create
    // the matching profile and, for admins, a pending admin application.
    for (const fixture of TEST_USERS) {
      const password = randomBytes(24).toString("base64url");

      const { data, error } = await supabase.auth.admin.createUser({
        email: fixture.email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: fixture.full_name,
          account_type_requested:
            fixture.role === "admin" ? "admin" : "student",
        },
      });

      if (error || !data.user) {
        throw new Error(
          `Could not create ${fixture.email}: ${error?.message ?? "No user returned"}`
        );
      }

      const userId = data.user.id;
      createdAuthIds.push(userId);
      manifest.auth_user_ids.push(userId);

      credentials.push({
        email: fixture.email,
        password,
        role: fixture.role,
      });

      // Wait briefly for the database trigger to finish.
      let profileExists = false;

      for (let attempt = 0; attempt < 10; attempt += 1) {
        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("id")
          .eq("id", userId)
          .maybeSingle();

        if (profileError) {
          throw new Error(
            `Profile lookup failed for ${fixture.email}: ${profileError.message}`
          );
        }

        if (profile) {
          profileExists = true;
          break;
        }

        await new Promise((resolve) => setTimeout(resolve, 300));
      }

      if (!profileExists) {
        throw new Error(
          `The profile trigger did not create a profile for ${fixture.email}.`
        );
      }

      const { error: updateProfileError } = await supabase
        .from("profiles")
        .update({
          full_name: fixture.full_name,
          email: fixture.email,
          phone: fixture.phone,
          location: fixture.location,
          role: fixture.role,
          is_revert: fixture.is_revert,
          student_status: fixture.student_status,
          account_status: fixture.account_status,
        })
        .eq("id", userId);

      if (updateProfileError) {
        throw new Error(
          `Could not configure profile ${fixture.email}: ${updateProfileError.message}`
        );
      }

      manifest.profile_ids.push(userId);

      if (fixture.role === "admin") {
        const { data: application, error: applicationError } =
          await supabase
            .from("admin_applications")
            .select("id")
            .eq("user_id", userId)
            .maybeSingle();

        if (applicationError || !application) {
          throw new Error(
            `The admin application trigger did not create an application for ${fixture.email}.`
          );
        }

        const { error: approveError } = await supabase
          .from("admin_applications")
          .update({
            status: "approved",
            reviewed_at: new Date().toISOString(),
            reviewed_by: SUPERADMIN_ID,
          })
          .eq("id", application.id);

        if (approveError) {
          throw new Error(
            `Could not approve test admin application: ${approveError.message}`
          );
        }

        manifest.admin_application_ids.push(application.id);
      }

      console.log(`Created test account: ${fixture.email}`);
    }

    const revertRows = REVERTS.map((row) => ({
      ...row,
      status: "pending",
    }));

    const insertedReverts = checkError(
      await supabase.from("new_reverts").insert(revertRows).select("id"),
      "Inserting new revert submissions"
    );

    manifest.new_revert_ids.push(...insertedReverts.map((row) => row.id));

    const insertedQuestions = checkError(
      await supabase
        .from("questions")
        .insert(
          QUESTIONS.map((row) => ({
            ...row,
            status: "pending",
          }))
        )
        .select("id"),
      "Inserting questions"
    );

    manifest.question_ids.push(...insertedQuestions.map((row) => row.id));

    const insertedVolunteers = checkError(
      await supabase
        .from("volunteers")
        .insert(VOLUNTEERS)
        .select("id"),
      "Inserting volunteer submissions"
    );

    manifest.volunteer_ids.push(...insertedVolunteers.map((row) => row.id));

    const insertedPosts = checkError(
      await supabase
        .from("posts")
        .insert(
          POSTS.map((post) => ({
            ...post,
            author_id: SUPERADMIN_ID,
          }))
        )
        .select("id"),
      "Inserting draft posts"
    );

    manifest.post_ids.push(...insertedPosts.map((row) => row.id));

    // Save the manifest and credentials only after successful completion.
    await writeFile(
      MANIFEST_PATH,
      JSON.stringify(manifest, null, 2),
      { flag: "wx", mode: 0o600 }
    );

    await chmod(MANIFEST_PATH, 0o600);

    await writeFile(
      CREDENTIALS_PATH,
      JSON.stringify(credentials, null, 2),
      { flag: "wx", mode: 0o600 }
    );

    await chmod(CREDENTIALS_PATH, 0o600);

    console.log("\nSeed completed successfully.");
    console.log(`Manifest: ${path.basename(MANIFEST_PATH)}`);
    console.log(`Credentials: ${path.basename(CREDENTIALS_PATH)}`);
    console.log("Keep both files private and out of Git.");
  } catch (error) {
    console.error("\nSeed failed:", error.message);
    console.error("Attempting to remove records created by this run...");

    // Remove content records inserted by this run.
    const cleanupTables = [
      ["posts", manifest.post_ids],
      ["questions", manifest.question_ids],
      ["volunteers", manifest.volunteer_ids],
      ["new_reverts", manifest.new_revert_ids],
    ];

    for (const [table, ids] of cleanupTables) {
      if (!ids.length) continue;

      const { error: cleanupError } = await supabase
        .from(table)
        .delete()
        .in("id", ids);

      if (cleanupError) {
        console.error(`Cleanup warning (${table}): ${cleanupError.message}`);
      }
    }

    // Deleting only Auth IDs created during this run also removes their
    // trigger-created profiles and cascading admin applications.
    for (const userId of createdAuthIds.reverse()) {
      const { error: deleteError } =
        await supabase.auth.admin.deleteUser(userId);

      if (deleteError) {
        console.error(
          `Auth cleanup warning (${userId}): ${deleteError.message}`
        );
      }
    }

    console.error(
      "Check Supabase before retrying. No pre-existing account was targeted."
    );

    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error("\nSeed preflight failed:", error.message);
  process.exitCode = 1;
});
