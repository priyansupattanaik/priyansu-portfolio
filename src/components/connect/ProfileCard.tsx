"use client";

import { useSyncExternalStore, type Ref } from "react";
import { createPortal } from "react-dom";
import type { Social } from "@/content/socials";
import { BannerCard } from "./BannerCard";
import { Arrow } from "./glyphs";
import { HeaderCard } from "./HeaderCard";

type Box = { top: number; left: number; width: number };

type Props = {
  social: Social;
  open: boolean;
  box: Box | null;
  cardRef: Ref<HTMLDivElement>;
  onEnter: () => void;
  onLeave: () => void;
};

export function ProfileCard({ social, open, box, cardRef, onEnter, onLeave }: Props) {
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  if (!social.card || !social.href) return null;

  const label = `${social.name} profile preview`;
  const card = (
    <div
      ref={cardRef}
      id={`preview-${social.id}`}
      className="profile-card"
      data-hover-card={social.id}
      data-open={open && box ? "true" : "false"}
      inert={open && box ? undefined : true}
      aria-hidden={open && box ? undefined : true}
      role="group"
      aria-label={label}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      style={{ top: box?.top ?? 0, left: box?.left ?? 0, width: box?.width }}
    >
      <span className="lift-s" data-shadow="" aria-hidden="true" />
      <div className="profile-face">
        {social.card.style === "banner" ? (
          <BannerCard social={social} />
        ) : (
          <HeaderCard social={social} />
        )}
        <a className="profile-foot" href={social.href} target="_blank" rel="noopener noreferrer">
          <span>{social.card.footer}</span>
          <Arrow />
        </a>
      </div>
    </div>
  );

  if (!mounted) return null;
  return createPortal(card, document.body);
}
