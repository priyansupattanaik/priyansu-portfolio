"use client";

import { useSyncExternalStore, type FocusEvent, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { socials } from "@/content/socials";
import { Brand } from "@/components/connect/Brand";
import { Arrow } from "@/components/connect/glyphs";
import { ProfileCard } from "@/components/connect/ProfileCard";
import { useHoverCard } from "@/components/connect/useHoverCard";
import { Stagger } from "@/components/motion/Stagger";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { SectionTab } from "@/components/ui/SectionTab";

export function Connect() {
  const hover = useHoverCard();
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const cards = hover.fine ? socials.filter((item) => item.card && item.href) : [];

  return (
    <section id="connect" className="section band">
      <div className="wrap">
        <SectionTab tone="cobalt">07 / CONNECT</SectionTab>
        <SectionHeading>Connect</SectionHeading>
        <Stagger className="connect-grid" axis="x">
          {socials.map((item) => {
            const body = (
              <>
                <span className="lift-s" data-shadow="" aria-hidden="true" />
                <span className="lift-f connect-face">
                  <span className="mark-tile"><Brand id={item.mark} /></span>
                  <span className="connect-name">{item.name}</span>
                  <Arrow />
                </span>
              </>
            );
            if (!item.href) {
              return <div key={item.id} className="lift connect-row" data-sh="4" data-r="16" data-row={item.id}>{body}</div>;
            }
            return (
              <a
                key={item.id}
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
                onFocus={() => hover.scheduleOpen(item.id, "focus")}
                onBlur={(event: FocusEvent) => hover.onRowBlur(item.id, event.relatedTarget instanceof Node ? event.relatedTarget : null)}
              >
                {body}
              </a>
            );
          })}
        </Stagger>
      </div>
      {mounted && cards.length
        ? createPortal(
            <div className="card-layer">
              {cards.map((item) => (
                <ProfileCard
                  key={item.id}
                  social={item}
                  open={hover.open === item.id}
                  box={hover.open === item.id ? hover.box : null}
                  cardRef={(node) => { hover.cards.current[item.id] = node; }}
                  onEnter={hover.clearTimers}
                  onLeave={hover.scheduleClose}
                />
              ))}
            </div>,
            document.body,
          )
        : null}
    </section>
  );
}
