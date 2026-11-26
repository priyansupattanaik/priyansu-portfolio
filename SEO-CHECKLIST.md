# SEO checklist for the site owner

Code in this repo already serves the tags, JSON-LD, `robots.txt`, and `sitemap.xml`. The items below happen outside the repository.

## Live URLs

- Canonical host: `https://priyansupattanaik.vercel.app`
- Robots: `https://priyansupattanaik.vercel.app/robots.txt`
- Sitemap: `https://priyansupattanaik.vercel.app/sitemap.xml`
- Also deployed on Netlify at `https://priyansupattanaik.netlify.app`. Pick one host in Search Console and point the other at it with a 301 if both should not be indexed separately.

## Do this once the next production deploy is live

1. Open Google Search Console for `https://priyansupattanaik.vercel.app` and submit `https://priyansupattanaik.vercel.app/sitemap.xml`.
2. Use the URL inspection tool on `/`, `/work/career-copilot`, and `/work/vision-guard-ai`.
3. Confirm the live HTML title is `Priyansu Pattanaik | AI Engineer` and the canonical is `https://priyansupattanaik.vercel.app/`.
4. In Bing Webmaster Tools, submit the same sitemap.
5. Re-check PageSpeed Insights on the deployed URL after the deploy. Local Lighthouse is not a substitute for field data.
6. If a custom domain is added later, change `profile.domain` in `src/content/profile.ts`, redeploy, and set that host as the only canonical in Vercel (redirect `www` and any preview host).

## Needs from owner

- No custom domain is configured in this repo. Say if one should replace `priyansupattanaik.vercel.app`.
- Say if the Netlify host should 301 to the Vercel host.
- `sitemap.xml` `lastmod` is the git revision `2026-11-26T04:59:38+05:30`. Update that date in `src/app/sitemap.ts` when public content changes.
