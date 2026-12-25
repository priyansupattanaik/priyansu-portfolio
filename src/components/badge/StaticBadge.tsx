import { profile } from "@/content/profile";
import { Barcode } from "./Barcode";

export function StaticBadge() {
  return (
    <div className="badge-drop">
      <div
        className="badge-drag"
        data-badge=""
        role="group"
        aria-label="ID badge: Priyansu Pattanaik, AI Engineer. Drag or use arrow keys to move, press Enter for press feedback."
        tabIndex={0}
      >
        <div className="badge-sway">
          <div className="badge lift" data-sh="8" data-r="24">
            <span className="lift-s" data-shadow="" aria-hidden="true" />
            <div className="badge-face">
              <span className="badge-sheen" data-decor="" aria-hidden="true" />
              <div className="badge-strip">
                <div id="badge-slot" className="slot" data-slot="" />
              </div>
              <div className="badge-photo">
                {/* native img: already-compressed WebP, sync decode for LCP */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={profile.image}
                  alt={profile.name}
                  width={800}
                  height={996}
                  decoding="sync"
                  fetchPriority="high"
                  draggable={false}
                  className="badge-id-photo"
                />
              </div>
              <div className="badge-meta">
                <p className="badge-name">{profile.name.toUpperCase()}</p>
                <p className="badge-role">AI Engineer</p>
                <Barcode name={profile.name} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
