import type { Social } from "@/content/socials";
import { Avatar } from "./Avatar";
import { Brand } from "./Brand";
import { Book, Fork, LinkGlyph } from "./glyphs";
import { Stats } from "./Stats";

export function HeaderCard({ social }: { social: Social }) {
  const card = social.card;
  if (!card || card.style !== "header") return null;
  const isWellfound = social.id === "wellfound";
  return (
    <div className="profile-inner">
      <div className="profile-head">
        {isWellfound ? <span className="w-mark">w:</span> : <Brand id={social.mark} />}
        <span className="head-handle">{card.headerHandle}</span>
        {card.headerLabel ? <span className="head-label">{card.headerLabel}</span> : null}
      </div>
      <div className="identity">
        <Avatar alt={card.avatarAlt || `${card.name}, ${social.name} profile photo`} src={card.avatar} />
        <div>
          <p className="profile-name">{card.name}</p>
          <p className="profile-muted">{card.handle}</p>
        </div>
      </div>
      <p className="profile-detail">{card.bio}</p>
      {card.linkLine ? (
        <p className="profile-muted join-line"><LinkGlyph />{card.linkLine}</p>
      ) : null}
      {card.stats && card.stats.length ? (
        <div className="profile-stat-box">
          <Stats stats={card.stats} />
        </div>
      ) : null}
      {card.pinned ? (
        <>
          <p className="pin-label">PINNED</p>
          <div className="pinned">
            <p className="pin-repo"><span>{card.pinned.repo}</span><span className="public-badge">{card.pinned.badge}</span></p>
            <p className="profile-muted join-line">{card.pinned.language}</p>
            <p className="profile-muted join-line"><Fork />{card.pinned.forks}</p>
          </div>
        </>
      ) : null}
      {card.story ? (
        <>
          <p className="pin-label">{card.storyLabel || "LATEST STORY"}</p>
          <div className="pinned">
            <p className="profile-muted join-line"><Book />{card.story.date}</p>
            <p className="story-title">{card.story.title}</p>
          </div>
        </>
      ) : null}
    </div>
  );
}
