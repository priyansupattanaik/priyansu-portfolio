import Link from "next/link";
import { profile } from "@/content/profile";

export default function NotFound() {
  return (
    <main id="main-content" tabIndex={-1} className="missing band">
      <div className="wrap">
        <article className="lift" data-sh="6" data-r="16">
          <span className="lift-s" data-shadow="" aria-hidden="true" />
          <div className="lift-f card-face scene">
            <p className="scene-label">404</p>
            <h1 className="section-title">Page missing</h1>
            <p>This address is not on {profile.name}&apos;s site.</p>
            <Link className="draw-link" href="/">Back home</Link>
          </div>
        </article>
      </div>
    </main>
  );
}
