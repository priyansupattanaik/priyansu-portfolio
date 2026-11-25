import { profile } from "@/content/profile";
import { socials } from "@/content/socials";
import { Brand } from "@/components/connect/Brand";
import { Reveal } from "@/components/motion/Reveal";

export function Footer() {
  const links = socials.filter((item) => item.id === "linkedin" || item.id === "github" || item.id === "email");
  return (
    <footer className="footer band">
      <Reveal className="wrap footer-row" anim="fade">
        <p>Copyright {profile.name}</p>
        <nav aria-label="Footer">
          {links.map((item) =>
            item.href ? (
              <a key={item.id} className="footer-link" href={item.href} aria-label={item.name} target={item.id === "email" ? undefined : "_blank"} rel={item.id === "email" ? undefined : "noopener noreferrer"}>
                <Brand id={item.mark} />
              </a>
            ) : null,
          )}
        </nav>
      </Reveal>
    </footer>
  );
}
