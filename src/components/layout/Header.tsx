import { useEffect, useState } from "react";
import { SECTIONS, SECTION_IDS } from "../../lib/sections";
import { setCommandOpen } from "../../lib/command";
import { useObservedSection } from "../../hooks/activeSection";
import IconMonogram from "../icons/IconMonogram";
import IconSearch from "../icons/IconSearch";
import Kbd from "../ui/Kbd";
import ThemeToggle from "../ui/ThemeToggle";

const NAV = ["projects", "stack", "experience", "contact"] as const;

export default function Header() {
  const active = useObservedSection(SECTION_IDS);
  const [mac, setMac] = useState(false);
  useEffect(() => {
    setMac(navigator.platform.includes("Mac"));
  }, []);
  const shortcut = mac ? "⌘K" : "Ctrl K";
  return (
    <header className="site-header screen-line-bottom">
      <div className="rail header-inner">
        <span className="rail-y" aria-hidden="true" />
        <a className="logo-link" href="#top" aria-label="Priyansu Pattanaik, home">
          <IconMonogram size={24} />
        </a>
        <div className="header-side">
          <nav className="nav-links" aria-label="Sections">
            {NAV.map((id) => {
              const section = SECTIONS.find((item) => item.id === id);
              return (
                <a key={id} className={active === id ? "nav-link t-small is-active" : "nav-link t-small"} href={`#${id}`}>
                  {section?.label}
                </a>
              );
            })}
          </nav>
          <span className="nav-divider" aria-hidden="true" />
          <button type="button" className="search-btn" aria-label={`Search ${shortcut}`} onClick={() => setCommandOpen(true)}>
            <IconSearch size={16} />
            <span className="search-kbd">
              <Kbd />
            </span>
          </button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
