# Redesign State — "Show the evidence"

- **Branch:** `redesign/show-the-evidence`
- **Worktree:** `D:\My Creations\priyansu-portfolio-redesign` (original `D:\My Creations\priyansu-portfolio` left untouched)
- **Current Phase:** Phase 3 complete (static Hero + Vision Guard AI + DESIGN.md); moving to Phase 4 (Full build)

## Phase 2 Evidence Inventory
- **Hero exhibit (fallback per brief since no real Vision Guard screen is available):** `public/evidence/career-copilot-report.webp` (2022x2205, 2x capture from Career Copilot demo `/resume-analysis/report/demo-ats-1`).
- **Vision Guard AI (dark chapter):** Real architecture and abstention contract from `https://github.com/priyansupattanaik/visionguard-VideoRAG` README (`YOLO11` + `BoT-SORT` + `LangGraph` + `SigLIP`, `detector_fact` / `event_fact` vs unverified `semantic_description`, `--query "find the person" --absent-query "find the elephant"`). No fake frame.
- **Career Copilot (light chapter):** `public/evidence/career-copilot-dashboard.webp` (2022x1584, 2x capture) + `public/evidence/career-copilot-report.webp`, plus real decision from `README.md`: deterministic `evidence-keyword-coverage-v4` over embedding/cosine-similarity ATS, and explicit `This comparison is not a hiring prediction.`
- **AegisNode (terminal chapter):** `public/evidence/aegisnode-scanner.webp` (1901x1157, 2x capture from `https://npm-aegisnode.vercel.app/#demo` checking `crossenv`), plus real CLI commands (`aegisnode init`, `aegisnode verify <pkg>`, `npm install crossenv`), ~219,000 OSV malicious packages dataset checked, fail-open + absolute path loop-prevention architecture.
- **Prompt LAB:** Real output from running `PromptOptimizer().optimize(prompt='Fix authentication.', project_path='sample_projects/fastapi_demo', current_file='app/auth.py', use_llm=False)`: quality `46 -> 86`, alignment `10% -> 100%`, projected tokens `341 -> 84` (`257` saved).
- **Stockwise:** Real output from `@stockwise/analytics` (`vitest` 15/15 passing + Node execution of `calculateSharpeRatio` `6.15`, `calculateBeta` `1.39`, `calculateHistoricalVaR` `1.50%`, `calculateMaxDrawdown` `33.33%`), with `SourceCitation` grounding rule.
