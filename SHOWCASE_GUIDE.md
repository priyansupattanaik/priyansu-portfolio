# 🚀 Automated GitHub Portfolio Showcase Guide

Your portfolio is equipped with an automated synchronization pipeline that discovers, parses, and adds projects pushed to your GitHub account (`priyansupattanaik`) directly to your portfolio's **Projects** section — with zero manual code editing required.

---

## 🎯 How to Showcase a Project

You have two ways to showcase any project you push to GitHub:

### Option 1: GitHub Topic (Quickest)
1. Go to your project's repository on GitHub.
2. In the right-hand sidebar under **About**, click the ⚙️ gear icon to edit topics.
3. Add the topic:
   ```
   portfolio-showcase
   ```
4. Save changes. The sync engine will automatically:
   - Use your repository name as the title.
   - Use your repository description.
   - Infer the category (AI & Machine Learning, Developer Tools, Web Development, etc.) from topics and technologies.
   - Grab the first screenshot/image in your `README.md` (or the GitHub social preview).
   - Use the repository homepage as the live link (if set).
   - Collect tech tags from repo topics and languages.

---

### Option 2: README Comment / Frontmatter (Full Control)
If you want to customize the project image, category, live URL, or tech tags, add an HTML comment block anywhere in your project's `README.md` (e.g. at the top or bottom):

```markdown
<!-- portfolio-showcase
name: Career Copilot AI
category: AI & Machine Learning
description: AI career platform with resume parsing, ATS scoring, and CrewAI multi-agent workflows.
image: https://raw.githubusercontent.com/priyansupattanaik/career-copilot/main/docs/preview.png
liveUrl: https://careercopilotai.vercel.app/
technologies: Python, FastAPI, React, CrewAI, LLMs
-->
```

#### Supported Fields:
| Field | Description | Default / Fallback |
| :--- | :--- | :--- |
| `name` | Display title for the card | Formatted repository name (e.g. `career-copilot` ➔ `Career Copilot`) |
| `category` | Project category tab | Smart-inferred: *"AI & Machine Learning"*, *"Developer Tools"*, *"Web Development"*, *"Game Development"*, *"Frontend UI (Hackathon)"* |
| `description` | 2–3 line summary | Repository description or first paragraph of `README.md` |
| `image` | Direct image URL for the card | First image found in `README.md`, or GitHub's OpenGraph social banner |
| `liveUrl` | Live demo / deployment link | Repository homepage URL set in repo sidebar |
| `technologies` | Comma-separated list of tech | Repository GitHub topics + primary detected languages |

> [!NOTE]
> All fields inside `<!-- portfolio-showcase ... -->` are optional! Any omitted fields will use smart fallbacks.

---

## ⚡ How the Automation Runs

### 1. Automatic Scheduled Sync
The GitHub Action [`.github/workflows/sync-portfolio.yml`](.github/workflows/sync-portfolio.yml) runs **every 6 hours** in the background. If any new showcase projects or metadata changes are detected, it automatically commits them to `main`, which triggers Netlify to deploy the updated portfolio.

### 2. Manual 1-Click Trigger
Whenever you push a new project and want to see it on your portfolio immediately:
1. Go to your **`priyansu-portfolio`** repository on GitHub.
2. Click the **Actions** tab.
3. Select **Sync GitHub Showcase Projects** on the left.
4. Click **Run workflow** ➔ **Run workflow**.
5. Within 1 minute, the project will be fetched, committed, and deployed.

### 3. Local Command
To test or update showcase projects locally on your computer:
```bash
npm run sync-projects
```
*(Optionally set `GITHUB_TOKEN=your_pat` in your `.env` to prevent GitHub unauthenticated rate limiting).*

---

## ⚡ Instant Push Sync from Any Repository (Optional)

If you want your portfolio to update the exact second you `git push` in an individual project repository, add this tiny 15-line workflow file `.github/workflows/notify-portfolio.yml` to that project's repository:

```yaml
name: Notify Portfolio

on:
  push:
    branches: [ main, master ]

jobs:
  notify:
    runs-on: ubuntu-latest
    steps:
      - name: Trigger portfolio showcase sync
        run: |
          curl -X POST https://api.github.com/repos/priyansupattanaik/priyansu-portfolio/dispatches \
            -H "Authorization: token ${{ secrets.PORTFOLIO_SYNC_PAT }}" \
            -H "Accept: application/vnd.github.v3+json" \
            -d '{"event_type": "portfolio-showcase-sync"}'
```
*(Requires a Personal Access Token stored as `PORTFOLIO_SYNC_PAT` in that repo's secrets with `repo` scope).*

---

## 🛡️ Flagship Projects Protection
Your hand-crafted flagship projects (Career Copilot, Vision Guard AI, Prompt LAB, Aegis Node, etc.) in `src/data/data.tsx` are protected. If a synced repository has the same URL or title as an existing flagship project, your custom high-detail flagship entry will be preserved.
