import { profile } from "@/content/profile";
import { socials } from "@/content/socials";
import { Reveal } from "@/components/motion/Reveal";

export function Footer() {
  const links = socials.filter((item) => item.id === "github" || item.id === "linkedin" || item.id === "email");
  return (
    <footer className="footer band">
      <Reveal className="wrap footer-row" anim="fade">
        <p>Copyright {profile.name}</p>
        <nav aria-label="Footer">
          {links.map((item) =>
            item.href ? (
              <a key={item.id} className="draw-link" href={item.href} target={item.id === "email" ? undefined : "_blank"} rel={item.id === "email" ? undefined : "noopener noreferrer"}>
                {item.name === "X (Twitter)" ? "X" : item.name}
              </a>
            ) : null,
          )}
        </nav>
      </Reveal>
    </footer>
  );
}
