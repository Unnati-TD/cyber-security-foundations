# Contributing to Cyber Foundations Lab

Thank you for helping make beginner cybersecurity education free, friendly, and hands-on!

## How You Can Contribute

- **Fix typos or clarify explanations** for non-technical students
- **Add new interactive labs** using the reusable `LabShell` and Zod `LabConfigSchema`
- **Improve accessibility** (keyboard navigation, screen reader labels, contrast)
- **Expand translations or classroom discussion prompts** inside `docs/instructor-guide/`

## Local Workflow

1. Fork the repository and create a branch (`git checkout -b feat/my-change`).
2. Install dependencies: `npm ci`.
3. Make your changes cleanly with simple English in all student-facing text.
4. Run checks before opening a pull request:
   - `npm run lint`
   - `npm run typecheck`
   - `npm test`
   - `npm run build`
   - `npm run test:e2e` (for UI/lab changes)

## Ground Rules

- Never add real malware, exploit payloads, or arbitrary shell execution.
- Use reserved `.example` domains in all simulated URLs and emails.
- Never import or bundle `docs/instructor-guide/` inside `src/`.
- Keep all fonts, icons, and assets bundled locally for offline classrooms.
- Follow the [MIT License](LICENSE) for all contributions.
