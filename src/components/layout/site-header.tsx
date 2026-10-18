import { CommandMenuTrigger } from '@/features/command-menu/command-menu-trigger';
import { DesktopNav } from '@/components/layout/desktop-nav';
import { HeaderLogo } from '@/components/layout/header-logo';
import { HeaderScroll } from '@/components/motion/header-scroll';
import { Magnetic } from '@/components/motion/magnetic';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { siteConfig } from '@/content/site';

export function SiteHeader() {
  return (
    <header data-print-hidden className="sticky top-0 z-50 bg-background">
      <HeaderScroll />
      <div className="mx-auto w-full max-w-page px-2">
        <div className="header-bar relative flex h-(--header-height) items-center justify-between border-x border-line px-4 screen-line-bottom">
          <Magnetic>
            <a
              href="#top"
              aria-label={`${siteConfig.name}, back to top`}
              className="group relative inline-flex h-10 w-24 shrink-0 items-center justify-center rounded-sm focus-visible:outline-2 focus-visible:outline-accent sm:w-28"
            >
              <HeaderLogo label={siteConfig.name} />
              <span className="sr-only">{siteConfig.name}</span>
            </a>
          </Magnetic>
          <div className="absolute left-1/2 hidden -translate-x-1/2 items-center justify-center md:flex">
            <DesktopNav />
          </div>
          <div className="flex h-8 items-center justify-self-end gap-2">
            <CommandMenuTrigger />
            <ThemeToggle />
          </div>
          <div aria-hidden className="scroll-progress" />
        </div>
      </div>
    </header>
  );
}
