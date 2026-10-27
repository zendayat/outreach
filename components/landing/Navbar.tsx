"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import "../../app/globals.css";

type AccountProfile = {
  role: "student" | "admin" | "superadmin";
  student_status: "not_applicable" | "pending" | "approved" | "rejected";
};

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const navbarRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    async function loadProfile(userId: string) {
      const { data, error } = await supabase
        .from("profiles")
        .select("role, student_status")
        .eq("id", userId)
        .maybeSingle();

      if (!active) return;

      if (error || !data) {
        setProfile(null);
        return;
      }

      if (
        (data.role === "student" ||
          data.role === "admin" ||
          data.role === "superadmin") &&
        (data.student_status === "not_applicable" ||
          data.student_status === "pending" ||
          data.student_status === "approved" ||
          data.student_status === "rejected")
      ) {
        setProfile(data as AccountProfile);
      } else {
        setProfile(null);
      }
    }

    async function syncSession() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      setIsAuthenticated(Boolean(user));

      if (user) {
        await loadProfile(user.id);
      } else {
        setProfile(null);
      }
    }

    void syncSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;

      if (event === "SIGNED_OUT" || !session?.user) {
        setIsAuthenticated(false);
        setProfile(null);
        return;
      }

      setIsAuthenticated(true);

      if (
        event === "SIGNED_IN" ||
        event === "USER_UPDATED" ||
        event === "INITIAL_SESSION"
      ) {
        const userId = session.user.id;

        // Defer the profile query to avoid running Supabase queries
        // directly inside the authentication callback.
        setTimeout(() => {
          if (active) void loadProfile(userId);
        }, 0);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);
  useEffect(() => {
    if (!accountMenuOpen) return;

    function handlePointerDown(event: MouseEvent) {
      const target = event.target;

      if (target instanceof Element && !target.closest("[data-account-menu]")) {
        setAccountMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setAccountMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [accountMenuOpen]);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > lastScrollY && currentScrollY > 80) {
        setHidden(true);
      } else {
        setHidden(false);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const updateNavbarHeight = () => {
      if (navbarRef.current) {
        document.documentElement.style.setProperty(
          "--navbar-height",
          `${navbarRef.current.offsetHeight}px`,
        );
      }
    };

    updateNavbarHeight();
    window.addEventListener("resize", updateNavbarHeight);

    return () => window.removeEventListener("resize", updateNavbarHeight);
  }, [menuOpen, isAuthenticated, profile]);

  async function handleSignOut() {
    if (isSigningOut) return;

    setIsSigningOut(true);
    setAccountMenuOpen(false);
    setMenuOpen(false);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();

      if (error) {
        console.error("Unable to sign out:", error.message);
        return;
      }

      setMenuOpen(false);
      window.location.assign("/");
    } catch (error) {
      console.error("Unable to sign out:", error);
    } finally {
      setIsSigningOut(false);
    }
  }

  const accountHref =
    profile?.role === "admin" || profile?.role === "superadmin"
      ? "/admin"
      : profile?.role === "student" && profile.student_status === "approved"
        ? "/student"
        : "/student/pending";

  const accountLabel =
    profile?.role === "admin" || profile?.role === "superadmin"
      ? "Admin Panel"
      : profile?.role === "student" && profile.student_status === "approved"
        ? "Student Portal"
        : profile?.role === "student" && profile.student_status === "rejected"
          ? "Account Status"
          : "Pending Approval";

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header
      ref={navbarRef}
      className={`
        fixed top-10 left-1/2 -translate-x-1/2
        w-[75vw] z-100
        bg-black/65
        rounded-lg border-2 border-indigo-900 text-white
        transition-all duration-200 ease-out
        ${hidden ? "py-1 opacity-0 -translate-y-20" : "p-3 opacity-100 translate-y-0"}
      `}
    >
      <nav className="flex items-center justify-between">
        <Link
          href="/"
          className="bg-white p-2 border-2 border-indigo-900 rounded-lg"
          aria-label="IICK home"
        >
          <img src="/assets/iick_logo2.png" alt="IICK Logo" className="h-10" />
        </Link>

        {/* Desktop navbar */}
        <div className="w-fit m-auto relative hidden [@media(min-width:900px)]:block">
          <a href="#about" className="text-cyan-300 font-plex font-bold mx-5">
            About Us
          </a>

          <a
            href="#learn-islam"
            className="text-cyan-300 font-plex mx-5 font-bold"
          >
            Learn Islam
          </a>

          <a
            href="#outreach"
            className="text-cyan-300 font-plex mx-5 font-bold"
          >
            Outreach
          </a>

          <a href="#contact" className="text-cyan-300 font-plex mx-5 font-bold">
            Contact Us
          </a>

          {!isAuthenticated && (
            <a
              href="#take-the-step"
              className="font-plex mx-5 bg-black/50 p-2 border-2 border-orange-400 rounded-lg text-cyan-300 font-bold"
            >
              Be A Muslim
            </a>
          )}
        </div>

        {/* Desktop account navigation */}
        <div className="hidden [@media(min-width:900px)]:flex items-center">
          {!isAuthenticated ? (
            <>
              <Link href="/login" className="text-cyan-300 font-plex mx-3">
                Login
              </Link>

              <Link
                href="/sign"
                className="text-cyan-300 font-plex mx-3 bg-black/50 p-2 border-2 border-white rounded-lg"
              >
                Sign Up
              </Link>
            </>
          ) : profile ? (
            <div className="relative" data-account-menu>
              <button
                type="button"
                onClick={() => setAccountMenuOpen((open) => !open)}
                aria-label="Open account menu"
                aria-expanded={accountMenuOpen}
                aria-haspopup="menu"
                className="flex items-center justify-center h-11 w-11 rounded-lg border-2 border-indigo-900 bg-black/50 text-cyan-300 hover:border-orange-400 hover:text-orange-300 transition-colors duration-200"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                </svg>
              </button>

              <div
                role="menu"
                aria-label="Account menu"
                className={`absolute right-0 top-full mt-3 w-64 origin-top-right rounded-xl border border-indigo-900 bg-[#07172e]/[0.98] p-3 shadow-2xl shadow-black/40 backdrop-blur-md transition-all duration-200 ${
                  accountMenuOpen
                    ? "visible translate-y-0 opacity-100"
                    : "invisible -translate-y-2 opacity-0 pointer-events-none"
                }`}
              >
                <div className="border-b border-white/10 px-3 pb-3 pt-1">
                  <p className="font-plex text-sm font-bold text-white">
                    {profile.role === "superadmin"
                      ? "Super Admin"
                      : profile.role === "admin"
                        ? "Administrator"
                        : "Student"}
                  </p>

                  <p className="mt-1 font-plex text-xs text-cyan-300">
                    {profile.role === "student"
                      ? profile.student_status === "approved"
                        ? "Approved student"
                        : profile.student_status === "rejected"
                          ? "Application rejected"
                          : "Awaiting approval"
                      : "Staff account"}
                  </p>
                </div>

                <Link
                  href={accountHref}
                  role="menuitem"
                  onClick={() => setAccountMenuOpen(false)}
                  className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-3 font-plex text-sm font-semibold text-cyan-300 transition-colors duration-200 hover:bg-white/5 hover:text-orange-300"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="3" y="3" width="7" height="9" rx="1" />
                    <rect x="14" y="3" width="7" height="5" rx="1" />
                    <rect x="14" y="12" width="7" height="9" rx="1" />
                    <rect x="3" y="16" width="7" height="5" rx="1" />
                  </svg>

                  {accountLabel}
                </Link>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => void handleSignOut()}
                  disabled={isSigningOut}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-3 font-plex text-sm font-semibold text-orange-300 transition-colors duration-200 hover:bg-orange-400/10 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M10 17l5-5-5-5" />
                    <path d="M15 12H3" />
                    <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
                  </svg>

                  {isSigningOut ? "Signing out..." : "Log out"}
                </button>
              </div>
            </div>
          ) : (
            <span className="font-plex mx-3 text-sm text-cyan-300">
              Loading account...
            </span>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((current) => !current)}
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          className="[@media(min-width:900px)]:hidden text-cyan-300 text-3xl"
        >
          {menuOpen ? "×" : "☰"}
        </button>
      </nav>

      {/* Mobile vertical navbar */}
      <div
        className={`[@media(min-width:900px)]:hidden overflow-hidden transition-all duration-500 ease-in-out ${
          menuOpen ? "max-h-[32rem] opacity-100 mt-3" : "max-h-0 opacity-0"
        }`}
      >
        <div className="flex flex-col items-center gap-4 pt-3 z-100">
          <a
            href="#what-we-do"
            className="text-cyan-300 font-plex"
            onClick={closeMenu}
          >
            What We Do
          </a>

          <a
            href="#about"
            className="text-cyan-300 font-plex"
            onClick={closeMenu}
          >
            About Us
          </a>

          <a
            href="#outreach"
            className="text-cyan-300 font-plex"
            onClick={closeMenu}
          >
            Outreach
          </a>

          <a
            href="#learn-islam"
            className="text-cyan-300 font-plex"
            onClick={closeMenu}
          >
            Learn Islam
          </a>

          {!isAuthenticated && (
            <a
              href="#take-the-step"
              className="text-cyan-300 font-plex bg-black/50 p-2 border-2 border-orange-400 rounded-lg font-bold"
              onClick={closeMenu}
            >
              Be A Muslim
            </a>
          )}

          {!isAuthenticated ? (
            <>
              <Link
                href="/login"
                className="text-cyan-300 font-plex"
                onClick={closeMenu}
              >
                Login
              </Link>

              <Link
                href="/sign"
                className="text-cyan-300 font-plex bg-black/50 p-2 border-2 border-white rounded-lg"
                onClick={closeMenu}
              >
                Sign Up
              </Link>
            </>
          ) : profile ? (
            <>
              <Link
                href={accountHref}
                className="text-cyan-300 font-plex"
                onClick={closeMenu}
              >
                {accountLabel}
              </Link>

              <button
                type="button"
                onClick={handleSignOut}
                disabled={isSigningOut}
                className="text-cyan-300 font-plex bg-black/50 p-2 border-2 border-white rounded-lg disabled:opacity-60"
              >
                {isSigningOut ? "Signing Out..." : "Logout"}
              </button>
            </>
          ) : (
            <span className="text-cyan-300 font-plex text-sm">
              Loading account...
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
