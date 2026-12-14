---
name: verify
description: Run Lemmot's full local check (lint, tests, typecheck + build, learner bundle budget) and report results. Use after finishing a change, before committing, or when asked whether the work is done.
---

Run `npm run verify`. It runs, in order: `npm run lint`, `npm test`, `npm run build` (which typechecks first),
`npm run check:bundle`.

If a step fails:
1. Read the first error. Fix the cause, not the symptom. Do not weaken a lint rule, skip a test, raise the bundle
   budget, or add `@ts-expect-error` to get green, unless the user agrees.
2. Re-run `npm run verify` until it passes.

If the change touches UI, also check it in the browser when the playwright tools are available: run
`npm run dev`, open the changed screen, and check keyboard use and 200% text.

Report in this shape:
- lint: pass (N warnings) / fail
- tests: N passed / N failed
- build + typecheck: pass / fail
- bundle: N KiB of 125 KiB JS
- Anything not verified, and why.
