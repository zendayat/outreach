// Fix: Keep IICK admin mock mode server-only and development-only.
// Production must always use the real Supabase data path.

export function isAdminMockMode(): boolean {
  return (
    process.env.NODE_ENV === "development" &&
    process.env.IICK_ADMIN_MOCKS === "true"
  );
}
