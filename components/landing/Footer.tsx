import Link from "next/link";
import {
  FaFacebookSquare,
  FaInstagram,
  FaTiktok,
  FaWhatsapp,
} from "react-icons/fa";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Reads & Blogs", href: "/blog" },
  { name: "Contact Us", href: "/#contact" },
  { name: "Classes", href: "/#learn-islam" },
  { name: "Admin Services", href: "/admin" },
];

const socialLinks = [
  {
    name: "Instagram",
    icon: FaInstagram,
    href: "https://www.instagram.com/",
  },
  {
    name: "Facebook",
    icon: FaFacebookSquare,
    href: "https://www.facebook.com/",
  },
  {
    name: "TikTok",
    icon: FaTiktok,
    href: "https://www.tiktok.com/",
  },
  {
    name: "WhatsApp",
    icon: FaWhatsapp,
    href: "https://www.whatsapp.com/",
  },
];

const Footer = () => {
  return (
    <footer className="relative mt-10 w-full overflow-hidden bg-cyan-400 px-4 py-10 font-sans sm:px-6 lg:px-8">
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center">
        {/* Logo */}
        <Link
          href="/"
          aria-label="IICK home"
          className="mb-6 inline-flex items-center justify-center"
        >
          <span className="text-3xl font-extrabold tracking-wide text-[#17233d]">
            IICK
          </span>
        </Link>

        {/* Navigation */}
        <nav aria-label="Footer navigation" className="mb-6 w-full">
          <ul className="flex flex-wrap justify-center gap-x-5 gap-y-3 text-sm font-medium sm:text-base">
            {navLinks.map((link) => (
              <li key={link.name}>
                <Link
                  href={link.href}
                  className="relative text-[#17233d]/75 transition-colors duration-300 after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:bg-[#17233d] after:transition-all after:duration-300 hover:text-[#17233d] hover:after:w-full"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Social links */}
        <div className="my-5 flex flex-wrap justify-center gap-5">
          {socialLinks.map(({ name, icon: Icon, href }) => (
            <a
              key={name}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={name}
              className="text-2xl text-[#b45309] transition-colors duration-300 hover:text-white"
            >
              <Icon aria-hidden="true" />
            </a>
          ))}
        </div>

        {/* Copyright */}
        <p className="mt-4 text-center text-xs text-[#17233d]/70">
          &copy; {new Date().getFullYear()} Islamic Information Centre Kenya.
          All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
