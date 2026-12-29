import { profile } from "@/content/profile";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <span>© 2026 {profile.name}</span>
        <a className="inline-link" href="#hero">
          Back to top
        </a>
      </div>
    </footer>
  );
}
