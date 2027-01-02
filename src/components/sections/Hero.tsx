import "@/styles/motion-atmosphere.css";
import Image from "next/image";
import { profile } from "@/content/profile";
import { education } from "@/content/education";
import { socials } from "@/content/socials";
import { HeroBadgeStage } from "@/components/badge/HeroBadgeStage";
import { LanyardStage } from "@/components/badge/LanyardStage";
import { HeroAtmosphere } from "@/components/sections/HeroAtmosphere";
import { CopyButton } from "@/components/ui/CopyButton";
import { LocalTime } from "@/components/ui/LocalTime";
import { HeroActions } from "./HeroActions";

const github = socials.find((item) => item.id === "github");
const repoCount = github?.card?.stats?.find((stat) => stat.label === "repositories")?.value ?? "";
const githubHandle = profile.github.replace(/^https:\/\/github\.com\//, "");
const primaryEdu = education[0];
const eduYear = primaryEdu?.dates.slice(-4) ?? "";

function VerifiedMark() {
  return (
    <svg className="hero-verified" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path
        d="M10 1.4l2.3 1.7 2.8-.1.9 2.6 2.4 1.4-.7 2.7 1 2.7-2.1 1.9-.3 2.8-2.8.4-1.9 2.1-2.7-.9-2.7.9-1.9-2.1-2.8-.4-.3-2.8-2.1-1.9 1-2.7-.7-2.7 2.4-1.4.9-2.6 2.8.1L10 1.4z"
        fill="currentColor"
      />
      <path
        d="M6.1 10.3l2.6 2.6 5.3-5.5"
        fill="none"
        stroke="var(--paper)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Hero() {
  return (
    <section id="hero" className="hero band" data-hero="">
      <HeroAtmosphere />
      <LanyardStage />
      <div className="wrap hero-wrap">
        <div className="bp-cover">
          <div className="hero-badge-col">
            <HeroBadgeStage />
          </div>
        </div>

        <div className="hero-body">
          <div className="hero-identity">
            <Image
              className="hero-avatar"
              src={profile.image}
              alt=""
              width={72}
              height={72}
              sizes="72px"
            />
            <div className="hero-identity-copy">
              <p className="hero-eyebrow">
                <span className="hero-status-dot" aria-hidden="true" />
                <span className="hero-eyebrow-text">
                  {profile.availability}
                </span>
              </p>
              <h1 className="hero-name" data-hero-name="">
                <span className="line-mask">
                  <span className="hero-line hero-given">{profile.given}</span>
                </span>
                <span className="sr-only"> </span>
                <span className="line-mask">
                  <span className="hero-line hero-family">{profile.family}</span>
                </span>
                <VerifiedMark />
                <span className="sr-only">, {profile.title}</span>
              </h1>
              {profile.specialty ? <p className="hero-specialty">{profile.specialty}</p> : null}
            </div>
            <HeroActions />
          </div>

          <dl className="hero-specs">
            <div className="hero-spec">
              <dt>Status</dt>
              <dd>
                <span className="hero-spec-dot" aria-hidden="true" />
                {profile.availability}
              </dd>
            </div>
            <div className="hero-spec">
              <dt>Based in</dt>
              <dd>
                <span>{profile.city}, Odisha</span>
                <LocalTime />
              </dd>
            </div>
            <div className="hero-spec">
              <dt>Education</dt>
              <dd>
                {primaryEdu ? `${primaryEdu.program} · ${primaryEdu.school} (${eduYear})` : "—"}
              </dd>
            </div>
            <div className="hero-spec">
              <dt>Email</dt>
              <dd>
                <a className="hero-spec-link" href={`mailto:${profile.email}`}>
                  {profile.email}
                </a>
                <CopyButton className="hero-copy-btn" />
              </dd>
            </div>
            <div className="hero-spec">
              <dt>GitHub</dt>
              <dd>
                <a
                  className="hero-spec-link"
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {repoCount ? `${repoCount} public repositories · ` : ""}
                  github.com/{githubHandle}
                </a>
              </dd>
            </div>
            <div className="hero-spec">
              <dt>Now</dt>
              <dd>
                <span className="hero-spec-now">NOW · {profile.now.date}</span>
                <span aria-hidden="true">—</span>
                <a
                  className="hero-spec-link"
                  href={profile.now.projectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {profile.now.projectName}
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
