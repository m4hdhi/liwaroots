# Liwa Roots | Agent Instructions

## Project context
- Tatweer Hackathon, Track 2: Community. Working product name: Liwa Roots.
- Target preview: https://tatweer.pagik.eu (deployment not yet verified).
- Build a working community platform for participation in Liwa's agriculture: a static React frontend (GitHub Pages) backed by the Liwa Roots API in `server/`.
- Use `docs/PLAN.md` as the main implementation specification. Read `docs/PROGRESS.md` at the start of each new session and consult only relevant documents.
- Product rationale: `docs/CONCEPT.md`; features: `docs/FEATURES.md`; visual direction: `docs/DESIGN.md`; decisions: `docs/DECISIONS.md`.

## Development principles
- Use React, TypeScript, Vite and CSS. Keep implementation simple, modular and maintainable.
- Prefer native browser features and existing dependencies. Justify new dependencies.
- Use typed mock data, reusable components, shared design tokens and consistent naming.
- Use hash-based routing for static hosting; preserve direct navigation and refresh behavior.
- Keep public landing, member portal and farmer portal separate while sharing common components.
- Make relevant demo controls interactive using local state; localStorage is optional for non-sensitive demo preferences only.
- The API in `server/` (Hono, SQLite, bearer-token accounts, demo sandboxes, Server-Sent Events) is approved; see README. Do not add real payments, money transfers, donation processing or new external services without approval.
- Do not build features outside the current task without approval.

## Resource efficiency
- Inspect only relevant files. Use targeted searches and small, focused changes.
- Avoid unnecessary repository scans, duplicate code, unrelated refactoring and full-file rewrites.
- Do not inspect generated dependencies or build artifacts unless necessary.
- Keep explanations and completion reports concise; never sacrifice correctness or validation.

## Design and content
- Follow `docs/DESIGN.md`. Use centralized CSS variables, responsive layouts, accessible controls and reduced-motion support.
- English-first for the hackathon. Do not implement additional languages unless approved; keep future localization and RTL support feasible.
- Use a consistent visual identity inspired by Liwa's sand dunes and date palms. Do not imply official endorsement.
- Use licensed, original or approved images and assets; keep an asset provenance record as assets are added.
- Clearly label simulated data, actions and accounts. Do not invent verified partners, real farm data, pricing commitments or measured impact.
- Membership means participation in a farm program, not ownership of land or a financial investment. Harvest depends on actual production in a future operational service.

## Security and deployment
- This is a public demonstration. Never include secrets, credentials, real customer information or private data.
- Do not collect real passwords, payments or personal data. Login is a role-based demo entry only.
- Do not add analytics, tracking or external services without approval.
- Target GitHub Pages using a static Vite build and GitHub Actions. Preserve custom-domain configuration when established.
- Keep `origin` pointed at the team repository `m4hdhi/liwaroots` and `preview` pointed at the private repository `icymust/tatweer-track2`. Preserve both histories and specify the remote explicitly when pushing.
- The Pages workflow publishes only from `preview/main`, on push or manual dispatch. Keep Vite's relative asset base and `public/CNAME` for `tatweer.pagik.eu`.
- Never commit dependencies, secrets or generated local artifacts. Do not commit, push, deploy or modify DNS without user authorization. Never force-push or perform destructive Git operations.
- Preserve unrelated user changes.

## Quality and continuity
- Run applicable type checks and production build before reporting implementation complete. Verify affected routes, mobile and desktop views, links and assets when possible.
- Do not claim tests or deployment succeeded unless verified. Report missing checks and blockers.
- Update `docs/PROGRESS.md` after meaningful tasks. Record approved major decisions in `docs/DECISIONS.md`; keep relevant specifications current without duplicating them.
- Treat draft decisions as proposals, not authorization for scope, architecture or branding changes.
- Follow explicit user instructions first. Make minor implementation decisions independently; seek approval for major changes.

## Completion report
Briefly state: implementation summary, files changed, validation results, unresolved issues, and decisions requiring approval.
