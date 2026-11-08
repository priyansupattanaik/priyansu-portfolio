import { profile } from "@/content/profile";
import { CopyButton } from "@/components/ui/CopyButton";
import { Reveal } from "@/components/motion/Reveal";

export function Contact() {
  return (
    <section id="contact" className="section band-2">
      <div className="wrap">
        <Reveal>
          <div className="lift contact-card" data-sh="8" data-r="24">
            <span className="lift-s" aria-hidden="true" />
            <div className="lift-f contact-face">
              <h2 className="hello">Say hello.</h2>
              <a className="mail-link" href={`mailto:${profile.email}`}>{profile.email}</a>
              <CopyButton />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
