# Priyansu Pattanaik Portfolio — AI Engineer

React 18 + Vite 5 + Tailwind 3 portfolio with serverless AI chat (`Lea`) + no-DB CMS.

## Quick start

```bash
npm install
cp .env.example .env   # fill server-side keys locally only
npm run dev            # http://127.0.0.1:8080
npm test
npm run build
```

## Env (server-only, Netlify Dashboard)

```
OPENROUTER_API_KEY=
GROQ_API_KEY=
NVIDIA_API_KEY=
OPENROUTER_MODEL=openrouter/free
GROQ_MODEL=llama-3.3-70b-versatile
NVIDIA_MODEL=nvidia/llama-3.1-nemotron-ultra-253b-v1
APP_URL=https://priyansupattanaik.netlify.app/
```

Never use `VITE_*` for secrets. `.env` is gitignored. Rotate keys if ever exposed.

## AI chat

Frontend `POST /.netlify/functions/chat` with `{messages:[{role:"user"|"assistant",content}]}`.
Server prepends system prompt, validates (max 24 msgs, 8k chars, 100KB body), rate-limits 10/min/IP, CORS same-origin + `APP_URL`, falls back OpenRouter → Groq → NVIDIA.

## Security notes

- CSP in `index.html` (no `unsafe-eval`, tight `connect-src`/`img-src`).
- No client `system` role accepted.
- Chat history capped at 100 msgs in `localStorage`.

## Edit everything without code (no DB, Netlify)

Content lives in `public/content/portfolio.json`. The site fetches it at runtime and falls back to `src/data/data.tsx`, so it never blanks.

1. Netlify Dashboard → Identity → Enable Identity, Registration: Invite only, add yourself as user.
2. Netlify Dashboard → Identity → Services → Enable Git Gateway (repo must be connected via GitHub/GitLab).
3. Deploy this build. Open `https://YOUR-SITE.netlify.app/admin/` → Login with Identity.
4. Edit Personal info / Skills / Projects / Experience / Certifications / Social links → Publish. Each publish commits JSON + uploads to git and triggers a redeploy (~1 min). No code edits needed.
5. Profile photo: Admin → Personal info → Profile photo → Upload your suit photo → Publish. It saves to `/profile-image/...` and updates `profileImage` automatically. First time: you can also manually replace `public/profile-image/me.JPG` with the new photo and redeploy.
6. Local preview of CMS JSON: edit `public/content/portfolio.json` directly and `npm run dev` — changes appear without touching `src/`.

## LinkedIn badge (official builder embed)

Footer renders the official badge from your screenshots: `platform.linkedin.com/badges/js/profile.js` + `LI-profile-badge` div (`data-vanity="priyansupattanaik"`, medium, theme follows site dark/light).
- Lazy-loads on scroll into view; glass link-card fallback if blocked/offline; `noscript` link included.
- CSP in `index.html` allows `platform.linkedin.com` (script/style/img/connect/frame) + `media.licdn.com` images.
- Edit without code: `/admin` → LinkedIn badge (vanity/size/theme/show), or `public/content/portfolio.json` → `linkedinBadge`.
