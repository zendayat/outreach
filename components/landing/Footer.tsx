import {
  FaFacebookSquare,
  FaInstagram,
  FaTiktok,
  FaWhatsapp,
} from "react-icons/fa";

const Footer = () => {
  const navLinks = [
    { name: "Home", href: "#" },
    { name: "Reads n Blogs", href: "#" },
    { name: "Contact Us", href: "#" },
    { name: "Classes", href: "#" },
    { name: "Admin Services", href: "#" },
  ];

  const socialIcons = [
    { social: <FaInstagram />, href: "#" },
    { social: <FaFacebookSquare />, href: "#" },
    { social: <FaTiktok />, href: "#" },
    { social: <FaWhatsapp />, href: "#" },
  ];

  return (
    <footer className="w-full py-10 px-4 sm:px-6 lg:px-8 font-inter relative overflow-hidden bg-cyan-400 mt-10">
      <div className="w-full max-w-7xl mx-auto flex flex-col items-center relative z-10">
        {/* Logo */}
        <div className="mb-6 flex items-center justify-center">
          {/* Keep your existing SVG here */}

          <span className="text-gray-900 dark:text-white text-3xl font-extrabold tracking-wide">
            IICK
          </span>
        </div>

        {/* Navigation */}
        <nav className="mb-6 w-full">
          <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-base font-medium">
            {navLinks.map((link) => (
              <li key={link.name}>
                <a
                  href={link.href}
                  className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-all duration-300 relative after:absolute after:left-0 after:bottom-0 after:h-0.5 after:w-0 after:bg-gray-900 dark:after:bg-white after:transition-all after:duration-300 hover:after:w-full"
                >
                  {link.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Icons */}
        <div className="my-6 flex flex-wrap justify-center gap-4 text-2xl">
          {socialIcons.map((icon, index) => (
            <a
              key={index}
              href={icon.href}
              //   aria-label={icon.name}
              className="text-orange-400 text-2xl hover:text-white transition-colors duration-300"
            >
              {icon.social}
            </a>
          ))}
        </div>

        <p className="text-center text-xs text-gray-500 dark:text-gray-500 mt-4">
          &copy; {new Date().getFullYear()} Islamic Information Center, Kenya.
          All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
