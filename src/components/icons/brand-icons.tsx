import { designTokens } from '@/config/design-tokens';
import { cn } from '@/lib/utils';

const BORDER_WIDTH_PX = 1;

export function PixelLogoMark({ className }: Readonly<{ className?: string }>) {
  return (
    <svg
      viewBox="-1 -1 13 9"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <g>
        <rect x="0" y="0" width="0.92" height="0.92" />
        <rect x="1" y="0" width="0.92" height="0.92" />
        <rect x="2" y="0" width="0.92" height="0.92" />
        <rect x="3" y="0" width="0.92" height="0.92" />
        <rect x="0" y="1" width="0.92" height="0.92" />
        <rect x="4" y="1" width="0.92" height="0.92" />
        <rect x="0" y="2" width="0.92" height="0.92" />
        <rect x="4" y="2" width="0.92" height="0.92" />
        <rect x="0" y="3" width="0.92" height="0.92" />
        <rect x="1" y="3" width="0.92" height="0.92" />
        <rect x="2" y="3" width="0.92" height="0.92" />
        <rect x="3" y="3" width="0.92" height="0.92" />
        <rect x="0" y="4" width="0.92" height="0.92" />
        <rect x="0" y="5" width="0.92" height="0.92" />
        <rect x="0" y="6" width="0.92" height="0.92" />
        <rect x="6" y="0" width="0.92" height="0.92" />
        <rect x="7" y="0" width="0.92" height="0.92" />
        <rect x="8" y="0" width="0.92" height="0.92" />
        <rect x="9" y="0" width="0.92" height="0.92" />
        <rect x="6" y="1" width="0.92" height="0.92" />
        <rect x="10" y="1" width="0.92" height="0.92" />
        <rect x="6" y="2" width="0.92" height="0.92" />
        <rect x="10" y="2" width="0.92" height="0.92" />
        <rect x="6" y="3" width="0.92" height="0.92" />
        <rect x="7" y="3" width="0.92" height="0.92" />
        <rect x="8" y="3" width="0.92" height="0.92" />
        <rect x="9" y="3" width="0.92" height="0.92" />
        <rect x="6" y="4" width="0.92" height="0.92" />
        <rect x="6" y="5" width="0.92" height="0.92" />
        <rect x="6" y="6" width="0.92" height="0.92" />
      </g>
    </svg>
  );
}

type GlyphMarkProps = {
  fontSize?: number;
};

export function GlyphMark(_props: Readonly<GlyphMarkProps>) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: designTokens.light.background,
        color: designTokens.light.foreground,
        border: `${BORDER_WIDTH_PX}px solid ${designTokens.light.border}`,
        padding: 24,
      }}
    >
      <PixelLogoMark />
    </div>
  );
}

const GITHUB_PATH =
  'M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.56 9.56 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z';

const LINKEDIN_PATH =
  'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452z';

const X_PATH =
  'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z';

const MEDIUM_PATH =
  'M13.54 12a6.8 6.8 0 0 1-6.77 6.82A6.8 6.8 0 0 1 0 12a6.8 6.8 0 0 1 6.77-6.82A6.8 6.8 0 0 1 13.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z';

const WELLFOUND_PATH =
  'M23.998 8.128c.063-1.379-1.612-2.376-2.795-1.664-1.23.598-1.322 2.52-.156 3.234 1.2.862 2.995-.09 2.951-1.57zm0 7.748c.063-1.38-1.612-2.377-2.795-1.665-1.23.598-1.322 2.52-.156 3.234 1.2.863 2.995-.09 2.951-1.57zm-20.5 1.762L0 6.364h3.257l2.066 8.106 2.245-8.106h3.267l2.244 8.106 2.065-8.106h3.257l-3.54 11.274H11.39c-.73-2.713-1.46-5.426-2.188-8.14l-2.233 8.14H3.5z';

type BrandIconProps = {
  path: string;
  className?: string;
  logo?: string;
};

function BrandIcon({ path, className, logo }: Readonly<BrandIconProps>) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      data-logo={logo}
      className={cn('size-4', logo !== undefined && 'social-logo', className)}
    >
      <path fill="currentColor" d={path} />
    </svg>
  );
}

type SocialIconProps = {
  className?: string;
  colored?: boolean;
};

export function GitHubIcon({ className, colored = false }: Readonly<SocialIconProps>) {
  return <BrandIcon path={GITHUB_PATH} className={className} logo={colored ? 'github' : undefined} />;
}

export function LinkedInIcon({ className, colored = false }: Readonly<SocialIconProps>) {
  return <BrandIcon path={LINKEDIN_PATH} className={className} logo={colored ? 'linkedin' : undefined} />;
}

export function XIcon({ className, colored = false }: Readonly<SocialIconProps>) {
  return <BrandIcon path={X_PATH} className={className} logo={colored ? 'x' : undefined} />;
}

export function MediumIcon({ className, colored = false }: Readonly<SocialIconProps>) {
  return <BrandIcon path={MEDIUM_PATH} className={className} logo={colored ? 'medium' : undefined} />;
}

export function WellfoundIcon({ className, colored = false }: Readonly<SocialIconProps>) {
  return <BrandIcon path={WELLFOUND_PATH} className={className} logo={colored ? 'wellfound' : undefined} />;
}

export function AppleIcon({ className }: Readonly<{ className?: string }>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={cn('size-4', className)}>
      <path fill="currentColor" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
    </svg>
  );
}

export function GmailIcon({ className }: Readonly<{ className?: string }>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={cn('size-4', className)}>
      <path
        fill="#EA4335"
        d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L24 5.457Z"
      />
      <path
        fill="#4285F4"
        d="M0 5.457v13.909c0 .904.732 1.636 1.636 1.636h3.819V11.73L0 5.457Z"
      />
      <path
        fill="#FBBC05"
        d="m18.545 4.638-6.545 4.91-6.545-4.91L3.927 3.493C2.31 2.278 0 3.434 0 5.457l12 9 12-9c0-2.023-2.31-3.179-3.927-1.964l-1.528 1.145Z"
      />
      <path
        fill="#34A853"
        d="M12 16.64 5.455 11.73V21h13.09V11.73L12 16.64Z"
      />
    </svg>
  );
}


