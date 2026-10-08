import { PROFILE } from "../../data/content";
import avatar from "../../assets/profile-image/me.jpg";
import HeroGraphic from "../HeroGraphic";
import Reveal from "../motion/Reveal";
import Pill from "../ui/Pill";

export default function Profile() {
  const words = PROFILE.name.split(" ");
  return (
    <section id="top" className="rail screen-line-top screen-line-bottom">
      <span className="rail-y" aria-hidden="true" />
      <Reveal delay={120}>
        <div className="cover screen-line-bottom">
          <HeroGraphic />
        </div>
      </Reveal>
      <Reveal delay={320}>
        <div className="profile-row">
          <img className="avatar" src={avatar} alt={PROFILE.name} width={112} height={112} />
          <div className="profile-id">
            <h1 className="t-name">
              {words.map((word, index) => (
                <span key={word}>
                  {index > 0 ? " " : null}
                  <span className="word-mask">
                    <span className="word" style={{ animationDelay: `${index * 120}ms` }}>
                      {word}
                    </span>
                  </span>
                </span>
              ))}
            </h1>
            <p className="t-meta role-line">{PROFILE.role}</p>
          </div>
          <Pill className="status-pill">
            <span className="status-dot" aria-hidden="true" />
            {PROFILE.status}
          </Pill>
        </div>
      </Reveal>
    </section>
  );
}
