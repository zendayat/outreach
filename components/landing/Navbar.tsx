"use client";
import { useEffect, useRef, useState } from "react";
import "../../app/globals.css";
// import DropdownMenu from "../landing/dropdown"

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const navbarRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > lastScrollY && currentScrollY > 80) {
        // scrolling down
        setHidden(true);
      } else {
        // scrolling up
        setHidden(false);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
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

    return () => {
      window.removeEventListener("resize", updateNavbarHeight);
    };
  }, []);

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
      <nav className=" flex items-center justify-between">
        <a
          href="/"
          className=" bg-white p-2 border-2  border-indigo-900 rounded-lg"
        >
          <img
            src="/assets/iick_logo2.png"
            alt="IIICK Logo"
            className=" h-10"
          />
        </a>

        {/* Desktop navbar */}
        <div className=" w-fit m-auto relative hidden [@media(min-width:900px)]:block">
          <a href="#about" className=" text-cyan-300 font-plex font-bold mx-5">
            About Us
          </a>
          <a
            href="#learn-islam"
            className=" text-cyan-300 font-plex mx-5 font-bold"
          >
            Learn Islam
          </a>

          <a
            href="#outreach"
            className=" text-cyan-300 font-plex mx-5 font-bold"
          >
            Outreach
          </a>
          <a
            href="#contact"
            className=" text-cyan-300 font-plex mx-5 font-bold"
          >
            Contact Us
          </a>
          <a
            href="#take-the-step"
            className=" font-plex mx-5 bg-black/50 p-2 border-2 border-orange-400 rounded-lg text-cyan-300 font-bold"
          >
            Be A Muslim
          </a>
        </div>

        {/* Desktop login/signup */}
        <div className="hidden [@media(min-width:900px)]:block">
          <a href="/login" className=" text-cyan-300 font-plex mx-3">
            Login
          </a>
          <a
            href="/signup"
            className=" text-cyan-300 font-plex mx-3 bg-black/50 p-2 border-2 border-white rounded-lg"
          >
            Sign Up
          </a>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => {
            console.log("clicked");
            setMenuOpen(!menuOpen);
          }}
          className="[@media(min-width:900px)]:hidden text-cyan-300 text-3xl"
        >
          ☰
        </button>
      </nav>

      {/* Mobile vertical navbar */}
      <div
        className={`[@media(min-width:900px)]:hidden overflow-hidden transition-all duration-500 ease-in-out ${
          menuOpen ? "max-h-96 opacity-100 mt-3" : "max-h-0 opacity-0"
        }`}
      >
        <div className="flex flex-col items-center gap-4 pt-3 z-100">
          <a
            href="#what-we-do"
            className="text-cyan-300 font-plex"
            onClick={() => setMenuOpen(false)}
          >
            What We Do
          </a>

          <a
            href="#about"
            className="text-cyan-300 font-plex"
            onClick={() => setMenuOpen(false)}
          >
            About Us
          </a>

          <a
            href="#outreach"
            className="text-cyan-300 font-plex"
            onClick={() => setMenuOpen(false)}
          >
            Outreach
          </a>

          <a
            href="#learn-islam"
            className="text-cyan-300 font-plex"
            onClick={() => setMenuOpen(false)}
          >
            Learn Islam
          </a>

          <a
            href="#take-the-step"
            className="text-cyan-300 font-plex bg-black/50 p-2 border-2 border-orange-400 rounded-lg font-bold"
            onClick={() => setMenuOpen(false)}
          >
            Be A Muslim
          </a>

          <a
            href="/login"
            className="text-cyan-300 font-plex"
            onClick={() => setMenuOpen(false)}
          >
            Login
          </a>

          <a
            href="/signup"
            className="text-cyan-300 font-plex bg-black/50 p-2 border-2 border-white rounded-lg"
            onClick={() => setMenuOpen(false)}
          >
            Sign Up
          </a>
        </div>
      </div>
    </header>
  );
}
