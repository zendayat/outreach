// Fix: Provide deterministic, fictional profiles for development-only testing.
// These fixtures are local constants and are never written to Supabase.

export type MockAdminProfile = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  role: string | null;
  is_revert: boolean;
  student_status: string | null;
  account_status: "active" | "blocked";
  created_at: string;
};

export const mockAdminProfiles: MockAdminProfile[] = [
  {
    id: "mock-superadmin-001",
    full_name: "Amina Hassan",
    email: "amina.hassan@example.test",
    phone: "+254700000101",
    location: "Mombasa",
    role: "superadmin",
    is_revert: false,
    student_status: null,
    account_status: "active",
    created_at: "2026-10-20T09:00:00.000Z",
  },
  {
    id: "mock-admin-001",
    full_name: "Yusuf Abdullah",
    email: "yusuf.abdullah@example.test",
    phone: "+254700000102",
    location: "Nairobi",
    role: "admin",
    is_revert: false,
    student_status: null,
    account_status: "active",
    created_at: "2026-10-19T10:30:00.000Z",
  },
  {
    id: "mock-admin-002",
    full_name: "Maryam Ali",
    email: "maryam.ali@example.test",
    phone: "+254700000103",
    location: "Kilifi",
    role: "admin",
    is_revert: false,
    student_status: null,
    account_status: "active",
    created_at: "2026-10-18T08:15:00.000Z",
  },
  {
    id: "mock-student-pending-001",
    full_name: "Daniel Mwangi",
    email: "daniel.mwangi@example.test",
    phone: "+254700000104",
    location: "Mombasa",
    role: "student",
    is_revert: true,
    student_status: "pending",
    account_status: "active",
    created_at: "2026-10-17T11:45:00.000Z",
  },
  {
    id: "mock-student-approved-001",
    full_name: "Fatuma Said",
    email: "fatuma.said@example.test",
    phone: "+254700000105",
    location: "Malindi",
    role: "student",
    is_revert: true,
    student_status: "approved",
    account_status: "active",
    created_at: "2026-10-16T14:20:00.000Z",
  },
  {
    id: "mock-student-pending-002",
    full_name: "Peter Kamau",
    email: "peter.kamau@example.test",
    phone: null,
    location: "Nairobi",
    role: "student",
    is_revert: false,
    student_status: "pending",
    account_status: "active",
    created_at: "2026-10-15T07:40:00.000Z",
  },
  {
    id: "mock-student-approved-002",
    full_name: "Khadija Noor",
    email: "khadija.noor@example.test",
    phone: "+254700000107",
    location: "Kilifi",
    role: "student",
    is_revert: true,
    student_status: "approved",
    account_status: "active",
    created_at: "2026-10-14T12:00:00.000Z",
  },
  {
    id: "mock-student-pending-003",
    full_name: null,
    email: "new.student@example.test",
    phone: "+254700000108",
    location: null,
    role: "student",
    is_revert: false,
    student_status: "pending",
    account_status: "active",
    created_at: "2026-10-13T16:10:00.000Z",
  },
];

// Fix: Provide fictional dashboard fixtures for development-only testing.
// These records remain in memory and are never written to Supabase.

export type MockAdminRecord = {
  id: string;
  created_at: string;
};

// Fix: Add fictional contact details for the development-only reverts page.
export type MockNewRevert = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  location: string;
  created_at: string;
};

export const mockNewReverts: MockNewRevert[] = [
  {
    id: "mock-revert-001",
    full_name: "Daniel Mwangi",
    email: "daniel.mwangi@example.test",
    phone: "+254700000201",
    location: "Mombasa",
    created_at: "2026-10-23T09:00:00.000Z",
  },
  {
    id: "mock-revert-002",
    full_name: "Sarah Wanjiku",
    email: "sarah.wanjiku@example.test",
    phone: "+254700000202",
    location: "Nairobi",
    created_at: "2026-10-22T10:30:00.000Z",
  },
  {
    id: "mock-revert-003",
    full_name: "Ibrahim Juma",
    email: "ibrahim.juma@example.test",
    phone: "+254700000203",
    location: "Kilifi",
    created_at: "2026-10-21T08:15:00.000Z",
  },
  {
    id: "mock-revert-004",
    full_name: "Mary Njeri",
    email: "mary.njeri@example.test",
    phone: "+254700000204",
    location: "Malindi",
    created_at: "2026-10-20T11:45:00.000Z",
  },
];
export type MockVolunteer = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  location: string;
  available_from: string;
  experience: string;
  status: string;
  submitted_at: string;
};

export const mockQuestions: MockAdminRecord[] = [
  { id: "mock-question-001", created_at: "2026-10-23T12:00:00.000Z" },
  { id: "mock-question-002", created_at: "2026-10-22T14:20:00.000Z" },
  { id: "mock-question-003", created_at: "2026-10-21T07:40:00.000Z" },
];

// Fix: Add fictional question details for the development-only admin workflow.
// These records are local fixtures and are never written to Supabase.
export type MockQuestionDetail = MockAdminRecord & {
  full_name: string;
  email: string;
  subject: string;
  message: string;
  acknowledged: boolean;
  answer: string;
};

export const mockQuestionDetails: MockQuestionDetail[] = [
  {
    id: "mock-question-001",
    full_name: "Abdullah M.",
    email: "abdullah@example.test",
    subject: "Understanding the purpose of life",
    message:
      "How does Islam explain the purpose of our existence, and where can I start learning about it?",
    created_at: "2026-10-23T12:00:00.000Z",
    acknowledged: false,
    answer: "",
  },
  {
    id: "mock-question-002",
    full_name: "Sarah K.",
    email: "sarah@example.test",
    subject: "Learning about Islam",
    message:
      "I would like to learn about the basic beliefs and practices of Islam. Are beginner classes available?",
    created_at: "2026-10-22T14:20:00.000Z",
    acknowledged: true,
    answer: "",
  },
  {
    id: "mock-question-003",
    full_name: "Mohamed A.",
    email: "mohamed@example.test",
    subject: "Speaking with someone",
    message:
      "Is there someone I can speak with to ask a few questions about becoming Muslim?",
    created_at: "2026-10-21T07:40:00.000Z",
    acknowledged: false,
    answer: "",
  },
];

export const mockPosts: MockAdminRecord[] = [
  { id: "mock-post-001", created_at: "2026-10-23T08:00:00.000Z" },
  { id: "mock-post-002", created_at: "2026-10-21T15:30:00.000Z" },
  { id: "mock-post-003", created_at: "2026-10-19T10:00:00.000Z" },
  { id: "mock-post-004", created_at: "2026-10-17T13:15:00.000Z" },
  { id: "mock-post-005", created_at: "2026-10-15T09:45:00.000Z" },
];

export const mockPendingApprovals = mockAdminProfiles.filter(
  (profile) =>
    profile.role === "student" && profile.student_status === "pending",
);

// Fix: Keep volunteer fixtures empty until genuine test records are explicitly approved.
export const mockVolunteers: MockVolunteer[] = [];
