"use client";

import { profile } from "@/content/profile";
import { useActiveOccasion } from "@/lib/atmosphere-client";

const phrases = [profile.name, profile.title, profile.availability];

export function Ticker() {
  const occasion = useActiveOccasion();
  const items = occasion?.tickerPhrase ? [...phrases, occasion.tickerPhrase] : phrases;
  const unit = items.flatMap((phrase) => [phrase, ""]);
  const track = [...unit, ...unit];
  return (
    <div className="ticker-band" data-occasion={occasion?.id ?? ""}>
      <p className="sr-only">Priyansu Pattanaik, AI Engineer, open to AI/ML engineer roles.</p>
      <div className="ticker">
        <div className="ticker-track">
          {track.map((item, index) =>
            item ? (
              <span key={`${item}-${index}`} className="ticker-item">{item}</span>
            ) : (
              <span key={`sq-${index}`} className="ticker-sq" aria-hidden="true" />
            ),
          )}
        </div>
      </div>
    </div>
  );
}
