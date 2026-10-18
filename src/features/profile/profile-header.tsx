import { ProfileAvatar } from '@/features/profile/profile-avatar';
import { ProfileCover } from '@/features/profile/profile-cover';
import { GmailIcon } from '@/components/icons/brand-icons';
import { siteConfig } from '@/content/site';
import { cssVars } from '@/lib/utils';

export function ProfileHeader() {
  return (
    <section id="top" aria-labelledby="profile-name" className="mx-auto w-full max-w-page px-2">
      <div className="border-x border-line screen-line-top screen-line-bottom">
        <ProfileCover />
        <div className="px-4 pb-4">
          <div className="flex items-end gap-4">
            <ProfileAvatar />
            <div className="min-w-0 pb-1">
              <h1 id="profile-name" className="hero-title text-display text-foreground md:text-display-lg">
                {siteConfig.name}
              </h1>
              <div
                className="hero-enter mt-1 flex flex-wrap items-center gap-2 font-mono text-meta text-subtle-foreground"
                style={cssVars({ '--i': 1 })}
              >
                <span>{siteConfig.role}</span>
                <span aria-hidden className="text-line">·</span>
                <a
                  href={`mailto:${siteConfig.email}`}
                  aria-label={`Email ${siteConfig.email}`}
                  className="inline-flex items-center gap-1 text-muted-foreground transition-colors duration-(--duration-fast) ease-(--ease-out) hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <GmailIcon aria-hidden className="size-3.5 shrink-0" />
                  <span className="break-all">{siteConfig.email}</span>
                </a>
              </div>
            </div>
          </div>
          {siteConfig.summary.map((paragraph) => (
            <p
              key={paragraph}
              className="hero-enter mt-4 max-w-(--measure) text-body-lg text-muted-foreground"
              style={cssVars({ '--i': 2 })}
            >
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
