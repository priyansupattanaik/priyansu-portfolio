# Priyansu Pattanaik Portfolio — AI Engineer

React 18 + Vite 5 + Tailwind 3 portfolio with serverless AI chat (`Lea`).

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

## Edit content

All site content lives in `src/data/data.tsx` (single source of truth — no database).

1. Edit Personal info / Skills / Projects / Experience / Certifications / Social links / LinkedIn badge in `src/data/data.tsx`.
2. Profile photo: replace `public/profile-image/me.JPG` with the new photo (same filename, JPG).
3. Commit + push — Netlify rebuilds and deploys (~1 min).

## LinkedIn badge (official builder embed)

Footer renders the official badge from your screenshots: `platform.linkedin.com/badges/js/profile.js` + `LI-profile-badge` div (`data-vanity="priyansupattanaik"`, medium, theme follows site dark/light).
- Lazy-loads on scroll into view; glass link-card fallback if blocked/offline; `noscript` link included.
- CSP in `index.html` allows `platform.linkedin.com` (script/style/img/connect/frame) + `media.licdn.com` images.
- Badge config lives in `src/data/data.tsx` → `linkedinBadge` (vanity/size/theme/show).
