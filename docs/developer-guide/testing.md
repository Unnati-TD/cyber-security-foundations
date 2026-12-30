# Testing Guide

## Test Layers

| Layer | Command | Location | Coverage |
| --- | --- | --- | --- |
| Lint | `npm run lint` | Entire repo | ESLint + Next.js core-web-vitals + TypeScript rules |
| Typecheck | `npm run typecheck` | Entire repo | `tsc --noEmit` strict mode |
| Unit & Integration | `npm test` | `tests/unit/`, `tests/integration/` | Crypto, terminal interpreter, GUI↔Terminal sync, all 8 graders, XP/dedup, achievements, store persistence, assessment scoring, PDF generation, CSV escaping, docs isolation |
| E2E (Playwright) | `npm run test:e2e` | `tests/e2e/` | Completes every lab end-to-end, Final Assessment + PDF download, Dashboard, `/docs`, mobile viewport, dark mode, keyboard nav |
| Screenshots | `npm run screenshots` | `tests/e2e/screenshots.spec.ts` | Saves desktop & mobile screenshots into `docs/assets/screenshots/` and `public/screenshots/` |

To reuse system Google Chrome locally instead of downloading Chromium:

```bash
PW_CHANNEL=chrome npm run test:e2e
```
