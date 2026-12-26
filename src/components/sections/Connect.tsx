"use client";

import { useState, type FocusEvent, type MouseEvent } from "react";
import type { Social } from "@/content/socials";
import { socials } from "@/content/socials";
import { BannerCard } from "@/components/connect/BannerCard";
import { Brand } from "@/components/connect/Brand";
import { Arrow } from "@/components/connect/glyphs";
import { HeaderCard } from "@/components/connect/HeaderCard";
import { ProfileCard } from "@/components/connect/ProfileCard";
import { useHoverCard } from "@/components/connect/useHoverCard";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { SectionTab } from "@/components/ui/SectionTab";
import { triggerHaptic } from "@/lib/haptics";

export function Connect() {
  const hover = useHoverCard();
  const [sheetSocial, setSheetSocial] = useState<Social | null>(null);

  return (
    <section id="connect" className="section band">
      <svg
        className="corner-decor decor-connect"
        data-decor=""
        data-corner=""
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 80 80"
        style={{ pointerEvents: "none", zIndex: "var(--z-base)" }}
      >
        <circle cx="40" cy="40" r="34" fill="none" stroke="var(--cobalt)" strokeWidth="3" strokeDasharray="6 4" />
        <circle cx="40" cy="40" r="18" fill="var(--cobalt)" />
      </svg>
      <div className="wrap">
        <SectionTab tone="cobalt">07 / CONNECT</SectionTab>
        <SectionHeading>Connect</SectionHeading>
        <div className="connect-grid" data-state={hover.state}>
          {socials.map((item, index) => {
            const body = (
              <>
                <span className="lift-s" data-shadow="" aria-hidden="true" />
                <span className="lift-f connect-face">
                  <span className="mark-tile"><Brand id={item.mark} /></span>
                  <span className="connect-copy">
                    <span className="connect-name">{item.name}</span>
                    {item.card?.handle ? <span className="connect-handle">{item.card.handle}</span> : null}
                  </span>
                  <Arrow />
                </span>
              </>
            );
            return (
              <Reveal key={item.id} className="connect-item" anim="slide" i={index}>
                {item.href ? (
                  <a
                    ref={(node) => { hover.rows.current[item.id] = node; }}
                    className="lift connect-row"
                    data-sh="4"
                    data-r="16"
                    data-row={item.id}
                    href={item.href}
                    target={item.id === "email" ? undefined : "_blank"}
                    rel={item.id === "email" ? undefined : "noopener noreferrer"}
                    aria-describedby={item.card && hover.fine ? `preview-${item.id}` : undefined}
                    onMouseEnter={() => hover.scheduleOpen(item.id, "hover")}
                    onMouseLeave={(event: MouseEvent) => {
                      const next = event.relatedTarget;
                      if (next instanceof Node && hover.cards.current[item.id]?.contains(next)) return;
                      hover.scheduleClose();
                    }}
                    onFocus={(event: FocusEvent) => {
                      if (event.currentTarget.matches(":focus-visible")) hover.scheduleOpen(item.id, "focus");
                    }}
                    onBlur={(event: FocusEvent) => hover.onRowBlur(item.id, event.relatedTarget instanceof Node ? event.relatedTarget : null)}
                    onClick={(event: MouseEvent<HTMLAnchorElement>) => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                      const isCoarse = window.matchMedia("(pointer: coarse)").matches;
                      const isMobileOrTouch = !hover.fine || window.matchMedia("(max-width: 768px)").matches;
                      if (isCoarse) {
                        triggerHaptic(8);
                      }
                      if (item.card && isMobileOrTouch) {
                        event.preventDefault();
                        if (!isCoarse) triggerHaptic(8);
                        setSheetSocial(item);
                      }
                    }}
                  >
                    {body}
                  </a>
                ) : (
                  <div className="lift connect-row" data-sh="4" data-r="16" data-row={item.id}>{body}</div>
                )}
                {item.card && item.href ? (
                  <ProfileCard
                    social={item}
                    open={hover.open === item.id}
                    box={hover.boxes[item.id] ?? null}
                    cardRef={(node) => { hover.cards.current[item.id] = node; }}
                    onEnter={hover.onCardEnter}
                    onLeave={hover.scheduleClose}
                  />
                ) : null}
              </Reveal>
            );
          })}
        </div>
      </div>
      <BottomSheet
        open={sheetSocial !== null}
        onClose={() => setSheetSocial(null)}
        ariaLabel={sheetSocial ? `${sheetSocial.name} profile preview` : "Profile preview"}
        className="profile-bottom-sheet"
      >
        {sheetSocial?.card && sheetSocial.href ? (
          <div className="profile-face profile-sheet-face">
            {sheetSocial.card.style === "banner" ? (
              <BannerCard social={sheetSocial} />
            ) : (
              <HeaderCard social={sheetSocial} />
            )}
            <a
              className="profile-foot"
              href={sheetSocial.href}
              target={sheetSocial.id === "email" ? undefined : "_blank"}
              rel={sheetSocial.id === "email" ? undefined : "noopener noreferrer"}
              onClick={() => triggerHaptic(10)}
            >
              <span>{sheetSocial.card.footer}</span>
              <Arrow />
            </a>
          </div>
        ) : null}
      </BottomSheet>
    </section>
  );
}
