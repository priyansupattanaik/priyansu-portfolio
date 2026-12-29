import Link from "next/link";
import { profile } from "@/content/profile";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand-link" href="/">
          {profile.name}
        </Link>
        <nav className="header-nav" aria-label="Primary">
          <Link href="/#work">Work</Link>
          <Link href="/#background">Background</Link>
          <a href="/Priyansu_Pattanaik_CV.pdf" target="_blank" rel="noopener noreferrer">
            Resume
          </a>
          <a href={`mailto:${profile.email}`}>Email</a>
        </nav>
      </div>
    </header>
  );
}
