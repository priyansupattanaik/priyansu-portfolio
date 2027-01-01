import Image from "next/image";
import { getBlurDataURL } from "@/content/blurhash";
import type { Social } from "@/content/socials";
import { Avatar } from "./Avatar";
import { Brand } from "./Brand";
import { Calendar } from "./glyphs";
import { Stats } from "./Stats";

export function BannerCard({ social }: { social: Social }) {
  const card = social.card;
  if (!card || card.style !== "banner") return null;
  const isLinkedIn = social.id === "linkedin";

  return (
    <div className={`profile-inner ${isLinkedIn ? "is-linkedin" : ""}`}>
      <div className="banner">
        {card.cover ? (
          <Image
            className="banner-img"
            src={card.cover}
            alt={card.bannerAlt || `${card.name}, ${social.name} profile banner`}
            fill
            sizes="(max-width: 767px) 92vw, 360px"
            placeholder={getBlurDataURL(card.cover) ? "blur" : undefined}
            blurDataURL={getBlurDataURL(card.cover)}
          />
        ) : (
          <span className="banner-fallback" />
        )}
        <span className={`platform-badge ${isLinkedIn ? "badge-linkedin" : ""}`}>
          <Brand id={social.mark} />
        </span>
      </div>
      <div className="avatar-row">
        <Avatar alt={card.avatarAlt || `${card.name} ${social.name} profile photo`} src={card.avatar} />
      </div>
      <div className="profile-identity">
        <p className="profile-name">{card.name}</p>
        {card.handle ? <p className="profile-muted">{card.handle}</p> : null}
      </div>
      {card.detail ? <p className="profile-detail">{card.detail}</p> : null}
      {card.bio ? <p className="profile-detail">{card.bio}</p> : null}
      {card.joined ? (
        <p className="profile-muted join-line"><Calendar />{card.joined}</p>
      ) : null}
      {card.stats && card.stats.length ? (
        <div className="profile-stat-box">
          <Stats stats={card.stats} />
        </div>
      ) : null}
    </div>
  );
}
