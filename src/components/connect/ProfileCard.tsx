"use client";

import { useSyncExternalStore, type CSSProperties, type Ref } from "react";
import { createPortal } from "react-dom";
import type { Social } from "@/content/socials";
import { BannerCard } from "./BannerCard";
import { Arrow } from "./glyphs";
import { HeaderCard } from "./HeaderCard";
import type { PopBox } from "./useHoverCard";

type Props = {
  social: Social;
  open: boolean;
  box: PopBox | null;
  cardRef: Ref<HTMLDivElement>;
  onEnter: () => void;
  onLeave: () => void;
};

export function ProfileCard({ social, open, box, cardRef, onEnter, onLeave }: Props) {
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  if (!social.card || !social.href) return null;

  const isOpen = open && !!box;
  const label = `${social.name} profile preview`;
  const style: CSSProperties & Record<`--${string}`, string> = {
    top: box?.top ?? 0,
    left: box?.left ?? 0,
    width: box?.width,
    "--pop-origin-x": box ? `${box.originX}px` : "50%",
    "--pop-origin-y": box?.placement === "below" ? "0%" : "100%",
    "--pop-shift": box?.placement === "below" ? "-10px" : "10px",
  };

  const card = (
    <div
      ref={cardRef}
      id={`preview-${social.id}`}
      className="profile-card"
      data-hover-card={social.id}
      data-placement={box?.placement ?? "above"}
      data-open={isOpen ? "true" : "false"}
      inert={isOpen ? undefined : true}
      aria-hidden={isOpen ? undefined : true}
      role="group"
      aria-label={label}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      style={style}
    >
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
