import Image from "next/image";
import { getBlurDataURL } from "@/content/blurhash";
import { profile } from "@/content/profile";
import { Barcode } from "./Barcode";

export function StaticBadge() {
  return (
    <div className="badge-drop">
      <div
        className="badge-drag"
        data-badge=""
        data-flipped="false"
        role="group"
        aria-label="ID badge: Priyansu Pattanaik, AI Engineer. Drag or use arrow keys to move, double-click or press Enter to flip."
        tabIndex={0}
      >
        <div className="badge-sway">
          <div className="badge lift" data-sh="8" data-r="24">
            <span className="lift-s" data-shadow="" aria-hidden="true" />
            <div className="badge-flipper">
              <div className="badge-face badge-front">
                <span className="badge-sheen" data-decor="" aria-hidden="true" />
                <div className="badge-strip">
                  <div id="badge-slot" className="slot" data-slot="" />
                </div>
                <div className="badge-photo">
                  <Image
                    src={profile.image}
                    alt={profile.name}
                    width={1200}
                    height={1494}
                    sizes="(max-width: 1023px) 240px, 300px"
                    priority
                    fetchPriority="high"
                    placeholder="blur"
                    blurDataURL={getBlurDataURL(profile.image)}
                    draggable={false}
                    className="badge-id-photo"
                    style={{ objectPosition: "50% 24%" }}
                  />
                </div>
                <div className="badge-meta">
                  <p className="badge-name">{profile.name.toUpperCase()}</p>
                  <p className="badge-role">{profile.title}</p>
                  <Barcode name={profile.name} />
                </div>
              </div>

              <div className="badge-face badge-back" aria-hidden="true">
                <span className="badge-sheen" data-decor="" aria-hidden="true" />
                <div className="badge-strip">
                  <div className="slot" />
                </div>
                <div className="badge-magstripe" />
                <div className="badge-back-body">
                  <div className="badge-back-head">
                    <span className="badge-back-id">ID // BACK</span>
                    <span className="badge-status-dot" />
                  </div>
                  <dl className="badge-back-grid">
                    <div className="badge-back-row">
                      <dt>ROLE</dt>
                      <dd>{profile.title}</dd>
                    </div>
                    {profile.specialty ? (
                      <div className="badge-back-row">
                        <dt>FOCUS</dt>
                        <dd>{profile.specialty}</dd>
                      </div>
                    ) : null}
                    <div className="badge-back-row">
                      <dt>STATUS</dt>
                      <dd>{profile.availability}</dd>
                    </div>
                    <div className="badge-back-row">
                      <dt>SITE</dt>
                      <dd>{profile.domain}</dd>
                    </div>
                    <div className="badge-back-row">
                      <dt>EMAIL</dt>
                      <dd>{profile.email}</dd>
                    </div>
                  </dl>
                  <div className="badge-back-foot">
                    <span className="badge-holo" />
                    <span className="badge-back-hint">Double-click to flip</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
