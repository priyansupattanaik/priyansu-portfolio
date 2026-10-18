import { siteConfig } from '@/content/site';

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mx-auto w-full max-w-page px-2">
      <div
        data-reveal
        className="flex flex-col gap-2 border-x border-line px-4 py-6 font-mono text-caption text-subtle-foreground screen-line-top sm:flex-row sm:justify-between"
      >
        <p>
          © {year} {siteConfig.name}
        </p>
        <p>Built with Next.js and Tailwind CSS · Typeface: Geist</p>
      </div>
    </footer>
  );
}
