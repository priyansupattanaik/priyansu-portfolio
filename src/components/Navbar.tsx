import { useState, useEffect, memo } from "react";
import { Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
  { id: "resume", label: "Resume", href: "/resume/Priyansu.pdf", external: true },
];

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const handleScroll = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      const offset = el.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: offset, behavior: "smooth" });
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#FBFBFA]/90 backdrop-blur-md border-b border-[#E7E7E5]">
      <div className="max-w-[1080px] mx-auto px-6 sm:px-8 py-4 flex items-center justify-between">
        {/* Left: "Priyansu Pattanaik" in body font, medium weight. No logo badge. */}
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="text-[16px] font-medium text-[#1C1C1C] hover:text-[#D96A32] transition-colors"
        >
          Priyansu Pattanaik
        </a>

        {/* Right: Work, Experience, About, Contact, Resume */}
        <nav className="hidden sm:flex items-center gap-6 text-sm text-[#6B6B6B]">
          {NAV_ITEMS.map((item) =>
            item.external ? (
              <a
                key={item.id}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1C1C1C] transition-colors link-underline"
              >
                {item.label}
              </a>
            ) : (
              <button
                key={item.id}
                type="button"
                onClick={() => handleScroll(item.id)}
                className="hover:text-[#1C1C1C] transition-colors cursor-pointer link-underline"
              >
                {item.label}
              </button>
            )
          )}
        </nav>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="sm:hidden p-1.5 text-[#1C1C1C] hover:text-[#D96A32] transition-colors"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu dropdown */}
      {mobileOpen && (
        <div className="sm:hidden fixed inset-x-0 top-[57px] bg-[#FBFBFA] border-b border-[#E7E7E5] px-6 py-6 shadow-md flex flex-col gap-4 text-base">
          {NAV_ITEMS.map((item) =>
            item.external ? (
              <a
                key={item.id}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="py-1 text-[#1C1C1C] hover:text-[#D96A32] transition-colors"
              >
                {item.label}
              </a>
            ) : (
              <button
                key={item.id}
                type="button"
                onClick={() => handleScroll(item.id)}
                className="py-1 text-left text-[#1C1C1C] hover:text-[#D96A32] transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            )
          )}
        </div>
      )}
    </header>
  );
};

export default memo(Navbar);
