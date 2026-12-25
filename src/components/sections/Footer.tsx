import { profile } from "@/content/profile";
import { socials } from "@/content/socials";
import { Brand } from "@/components/connect/Brand";

export function Footer() {
  const links = socials.filter(
    (item) =>
      item.id === "linkedin" ||
      item.id === "github" ||
      item.id === "x" ||
      item.id === "wellfound" ||
      item.id === "medium",
  );

  return (
    <footer className="glass-footer">
      <div className="wrap glass-footer-row">
        <p className="glass-footer-copy">© {new Date().getFullYear()} {profile.name}</p>
        <nav className="glass-footer-nav" aria-label="Social links">
          {links.map((item) =>
            item.href ? (
              <a
                key={item.id}
                className="glass-footer-link"
                href={item.href}
                aria-label={item.name}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Brand id={item.mark} />
              </a>
            ) : null,
          )}
        </nav>
      </div>
    </footer>
  );
}
