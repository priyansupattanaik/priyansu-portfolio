import Image from "next/image";
import { getBlurDataURL } from "@/content/blurhash";
import { education } from "@/content/education";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { SectionTab } from "@/components/ui/SectionTab";
import "@/styles/motion-sections.css";

export function Education() {
  return (
    <section id="education" className="section band-2">
      <div className="wrap">
        <SectionTab tone="ice">04 / EDUCATION</SectionTab>
        <SectionHeading>Education</SectionHeading>
        <div className="editorial-list">
          {education.map((item, index) => (
            <article key={item.school} className="editorial-row">
              <div className="editorial-date">
                <p className="edu-dates">
                  <span>{item.dates}</span>
                  {index === 0 ? <span className="milestone-live-dot" aria-hidden="true" /> : null}
                </p>
              </div>
              <div className="editorial-body">
                <div className="editorial-head">
                  <Image
                    className={item.ink ? "edu-logo edu-logo-ink" : "edu-logo"}
                    src={item.logo}
                    alt=""
                    width={item.logoWidth}
                    height={item.logoHeight}
                    sizes="64px"
                    placeholder={getBlurDataURL(item.logo) ? "blur" : undefined}
                    blurDataURL={getBlurDataURL(item.logo)}
                  />
                  <h3 className="display-sm">{item.school}</h3>
                </div>
                <p className="edu-program">{item.program}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
