# Requirements v3

Older ledgers: `docs/requirements.md` is not in this tree. It was removed in commit `a0d0c99`. This file is the ledger for the motion revision. Rows stay open until the evidence file exists and the command exited 0.

| ID | Requirement | How verified | Evidence | Status |
| --- | --- | --- | --- | --- |
| R1 | Card Desk sections exist and this revision does not invent copy | File inspection, text baseline | docs/evidence/baseline/text-before.json | PASS |
| R2 | Blank sections are visible without a scroll trigger | Diagnosis and T1, T2 | docs/evidence/diagnosis.md | PASS |
| R3 | Reveal and Scrub fail safe | Source `data-failsafe` and T2 | docs/evidence/interaction/round-5/report.md | PASS |
| R4 | Motion tokens and shared primitives | tokens.css, src/components/motion | docs/decisions.md | PASS |
| R5 | Interaction suite exits 0 | `node scripts/interaction-test.mjs` | docs/evidence/interaction/round-5/report.md | PASS with gaps listed in the final report |
| R6 | audit.mjs exits 0 | `node scripts/audit.mjs` | docs/evidence/verify-v3/audit.json | PASS |
| R7 | lint, typecheck, build | pnpm commands | docs/evidence/verify-v3/commands.md | PASS |
| R8 | Reduced motion leaves content in the final state | T13 | docs/evidence/interaction/round-5/report.md | PASS |
| R9 | Experience notes are not newly rendered | Decision | docs/decisions.md | pending user approval |
| R10 | Adversarial pass | docs/evidence/adversarial-v3 | docs/evidence/adversarial-v3/search.md | partial |
