import { profile } from "@/content/profile";
import { IdBadge } from "@/components/badge/IdBadge";
import { Lanyard } from "@/components/badge/Lanyard";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Pill";

export function Hero() {
  return (
    <section id="hero" className="hero band" data-hero="">
      <Lanyard />
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <div className="hero-chip">
            <Pill tone="mint" shadow>
              <span className="ink-sq" aria-hidden="true" />
              {profile.availability}
            </Pill>
          </div>
          <h1 className="hero-name" data-hero-name="">
            <span className="line-mask">
              <span className="hero-line">{profile.given}</span>
            </span>
            <span className="line-mask">
              <span className="hero-line hero-line-2">{profile.family}</span>
            </span>
          </h1>
          <div className="hero-pill">
            <Pill tone="cobalt" shadow className="title-pill">
              {profile.title}
            </Pill>
          </div>
          <div className="hero-actions">
            <div className="hero-btn">
              <Button href={`mailto:${profile.email}`} tone="cobalt">Email me</Button>
            </div>
            <div className="hero-btn hero-btn-2">
              <Button href={profile.github} external tone="card">GitHub</Button>
            </div>
          </div>
        </div>
        <div className="hero-badge-col">
          <div className="badge-parallax" data-parallax="">
            <IdBadge />
          </div>
        </div>
      </div>
    </section>
  );
}
