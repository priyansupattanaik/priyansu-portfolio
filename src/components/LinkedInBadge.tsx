import { useEffect, useRef, useState } from "react";
import { Linkedin } from "lucide-react";
import { useTheme } from "./theme-provider";

export const LINKEDIN_BADGE_SCRIPT = "https://platform.linkedin.com/badges/js/profile.js";

export type LinkedInBadgeSize = "small" | "medium" | "large" | "extra-large";
export type LinkedInBadgeTheme = "auto" | "light" | "dark";

/** Extract the `/in/<vanity>` slug from any LinkedIn public-profile URL. */
export const getLinkedInVanity = (url: string | undefined | null): string => {
  if (!url || typeof url !== "string") return "";
  const match = url.match(/linkedin\.com\/in\/([A-Za-z0-9-]+)/i);
  return match?.[1] ?? "";
};

let badgeScriptPromise: Promise<boolean> | null = null;

const loadLinkedInScript = (): Promise<boolean> => {
  if (badgeScriptPromise) return badgeScriptPromise;
  badgeScriptPromise = new Promise((resolve) => {
    if (typeof document === "undefined") return resolve(false);
    if (document.querySelector(`script[src="${LINKEDIN_BADGE_SCRIPT}"]`)) {
      return resolve(true);
    }
    const script = document.createElement("script");
    script.src = LINKEDIN_BADGE_SCRIPT;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
    // Don't hang forever on ad-blockers: resolve false after 8s.
    setTimeout(() => resolve(false), 8000);
  });
  return badgeScriptPromise;
};

type LinkedInBadgeProps = {
  vanity: string;
  size?: LinkedInBadgeSize;
  theme?: LinkedInBadgeTheme;
  locale?: string;
  name?: string;
  headline?: string;
  profileUrl?: string;
};

const LinkedInBadge = ({
  vanity,
  size = "medium",
  theme = "auto",
  locale = "en_US",
  name = "Priyansu Pattanaik",
  headline = "AI Engineer",
  profileUrl,
}: LinkedInBadgeProps) => {
  const { theme: appTheme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const [scriptFailed, setScriptFailed] = useState(false);
  const [shouldLoad, setShouldLoad] = useState(false);

  const resolvedTheme: "light" | "dark" =
    theme === "auto" ? (appTheme === "light" ? "light" : "dark") : theme;

  const href = profileUrl || `https://www.linkedin.com/in/${vanity}?trk=profile-badge`;

  // Lazy-load the third-party script only when scrolled into view (privacy + perf).
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !vanity) return;
    if (typeof IntersectionObserver === "undefined") {
      setShouldLoad(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [vanity]);

  useEffect(() => {
    if (!shouldLoad || !vanity) return;
    let cancelled = false;
    loadLinkedInScript().then((ok) => {
      if (cancelled) return;
      if (!ok) {
        setScriptFailed(true);
        return;
      }
      // LinkedIn renders an iframe inside the badge div. If nothing appears
      // (ad-blocker strips it), fall back to the link card.
      setTimeout(() => {
        if (cancelled) return;
        const hasFrame = !!containerRef.current?.querySelector("iframe");
        if (!hasFrame) setScriptFailed(true);
      }, 6000);
    });
    return () => {
      cancelled = true;
    };
  }, [shouldLoad, vanity, resolvedTheme, size]);

  if (!vanity) return null;

  return (
    <div ref={containerRef} className="flex flex-col items-center gap-3">
      {/* Official LinkedIn badge. Remount on theme/size change so it re-renders. */}
      {!scriptFailed && (
        <div
          key={`${resolvedTheme}-${size}`}
          className="badge-base LI-profile-badge"
          data-locale={locale}
          data-size={size}
          data-theme={resolvedTheme}
          data-type="VERTICAL"
          data-vanity={vanity}
          data-version="v1"
        >
          <a className="badge-base__link LI-simple-link" href={href}>
            {name}
          </a>
        </div>
      )}

      {scriptFailed ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="glass-card-interactive flex w-full max-w-[280px] items-center gap-4 p-5"
          aria-label={`View ${name} on LinkedIn`}
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0A66C2] text-white">
            <Linkedin size={22} strokeWidth={1.5} />
          </span>
          <span>
            <span className="block text-sm font-semibold text-foreground">{name}</span>
            <span className="mt-0.5 block text-xs text-muted-foreground">{headline}</span>
            <span className="mt-2 inline-block rounded-full border border-[#0A66C2]/40 px-4 py-1.5 text-xs font-semibold text-[#0A66C2]">
              View profile
            </span>
          </span>
        </a>
      ) : (
        <noscript>
          <a href={href}>View {name} on LinkedIn</a>
        </noscript>
      )}
    </div>
  );
};

export default LinkedInBadge;
