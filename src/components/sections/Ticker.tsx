import { profile } from "@/content/profile";

const phrases = [profile.name, profile.title, profile.availability];

export function Ticker() {
  const unit = phrases.flatMap((phrase) => [phrase, ""]);
  const track = [...unit, ...unit];
  return (
    <div className="ticker-band">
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
