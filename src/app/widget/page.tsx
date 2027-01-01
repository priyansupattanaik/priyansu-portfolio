import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getBlurDataURL } from "@/content/blurhash";
import { GlanceHint } from "@/components/widget/GlanceHint";
import { Button } from "@/components/ui/Button";
import { profile } from "@/content/profile";

export const metadata: Metadata = {
  title: profile.given,
  description: profile.availability,
  robots: { index: false, follow: false },
  manifest: "/widget/manifest.webmanifest",
  alternates: { canonical: "/widget" },
  appleWebApp: {
    capable: true,
    title: profile.given,
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    title: profile.given,
    description: profile.availability,
    url: "/widget",
    siteName: profile.name,
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: profile.given,
    description: profile.availability,
  },
};

export default function WidgetPage() {
  return (
    <main id="main" tabIndex={-1} className="glance">
      <article className="glance-card">
        <Image
          className="glance-photo"
          src={profile.image}
          alt=""
          width={88}
          height={110}
          sizes="88px"
          placeholder="blur"
          blurDataURL={getBlurDataURL(profile.image)}
          priority
        />
        <div className="glance-copy">
          <p className="glance-kicker">{profile.city}</p>
          <h1 className="section-title">{profile.name}</h1>
          <p className="glance-role">{profile.title}</p>
          <p className="glance-status">{profile.availability}</p>
          {profile.specialty ? <p className="glance-specialty">{profile.specialty}</p> : null}
        </div>
        <div className="glance-actions">
          <Button href={`mailto:${profile.email}`} tone="cobalt">Email Priyansu</Button>
          <nav className="glance-nav" aria-label="Portfolio">
            <Link href="/work">Work</Link>
            <a href="/Priyansu_Pattanaik_CV.pdf" target="_blank" rel="noopener noreferrer">Resume</a>
            <Link href="/">Portfolio</Link>
          </nav>
        </div>
        <GlanceHint />
      </article>
    </main>
  );
}
