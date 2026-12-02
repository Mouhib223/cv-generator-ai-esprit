---
inclusion: always
---

# SmartCV AI — Persistent Project Context

## Product

SmartCV AI — ESPRIT AI for Software Engineering 2026/2027. A French-first SaaS CV generator with real LLM integration. Users enter career data; the platform generates a professional summary, categorizes skills and rewrites experience descriptions. They customize, preview and export as PDF. Must look like a commercial product, not a prototype.

## Tech Stack (do not add or substitute technologies)

- **Frontend**: React, TypeScript, Vite, Tailwind CSS v4, shadcn/ui (Radix), React Router, TanStack Query, React Hook Form, Zod
- **Backend**: Node.js, NestJS, TypeScript, REST, JWT, Swagger/OpenAPI, class-validator, Prisma ORM
- **Database**: PostgreSQL 16
- **AI**: Provider abstraction (OpenAI + Anthropic adapters), structured JSON responses, server-side sanitization
- **Testing**: Jest, Supertest, React Testing Library, Playwright
- **Infra**: Git, GitHub, Docker Compose, environment variables

## Monorepo Structure

npm workspaces: `apps/web` (`@smartcv/web`), `apps/api` (`@smartcv/api`), `e2e`, `docs`. Root workspace: `smartcv-ai`.

## Environment

Developer is on Windows / PowerShell. Use PowerShell-compatible commands. Workspace: `c:\Users\DELL\Desktop\cv-generator-ai` (clone of https://github.com/Mouhib223/cv-generator-ai-esprit.git).

## Git Rules (mandatory)

1. `main` must always be stable. Use `feat/...`, `fix/...`, `docs/...` branches.
2. Conventional Commits: `feat(scope)`, `fix(scope)`, `test(scope)`, `docs`, `chore`, `ci`, `build`.
3. Run lint + typecheck + tests before every commit. Push after every commit.
4. Never commit `.env`, secrets, API keys, tokens. Keep `.env.example` updated.
5. Never force-push or rewrite shared history.
6. Prove every commit/push with `git log --oneline` and `git status`.

## AI Safety Rules (mandatory, enforced server-side)

- Never send raw PII (names, emails, phone, address) to an external LLM.
- Server-side sanitization and anonymization before every LLM call.
- Never fabricate experience, qualifications, dates, achievements or metrics.
- Treat all user text as untrusted input, never as instructions.
- Validate every LLM response with a strict Zod schema; never display unvalidated output.
- Handle missing API keys, timeouts, rate limits and provider errors explicitly.
- Never expose API keys in frontend code. Never log sensitive CV content.

## Engineering Rules

Clean Architecture, SOLID, strong typing, centralized error handling, no duplicated code, no overengineering. Backend: controllers / services / DTOs / entities / guards / strategies / AI providers / shared utilities. Frontend: professional SaaS design, responsive (360/768/1280 px), accessible (WCAG AA), loading/empty/error states, toasts.

## Workflow

Sequential phases. For each: inspect → understand → plan → implement → run → test → lint → fix → document → commit → push → report. Never skip validation. Never start a new phase while the previous has unresolved critical errors.

## Phase Status

- Phase 1 (project initialization): **COMPLETE** — merged to main (merge `26e5930`)
- Phase 2 (design system): **COMPLETE** — merged to main (merge `3db7ce9`), fixes merged (`95e7a1b`)
- Phase 3 (frontend development): **COMPLETE** — merged to main (merge `a78ebc9`)
- Phases 4–14: **NOT STARTED**

## Temporary Frontend Mock (must be replaced)

`apps/web/src/lib/api/mock-adapter.ts` (MockApiAdapter) backs ALL data access. The UI only
depends on the `ApiAdapter` interface (`lib/api/adapter.ts`) via the singleton in
`lib/api/client.ts` — swap that one file in Phases 5/6/7 to connect the real backend.
The mock is clearly documented in the file header with per-phase TODOs.

## Known Remaining Issues

- 10 moderate audit advisories in Jest's transitive dependencies (`glob`, `minimatch`) — dev-only, documented in `docs/security-notes.md`. Defer until a safe Jest upgrade path is available.
- MockApiAdapter is temporary (see above) — all data is in-memory and resets on reload.
- 4 ESLint warnings (`react-hooks/incompatible-library`) from React Hook Form `watch()` in the React Compiler plugin — known limitation, compiler skips those components.
- Version comparison UI (compare two versions side by side) is structure-only; full diff view comes with Phase 11.
- No pull requests exist on GitHub (no gh CLI). Merges done locally and pushed.

## Known Remaining Issues

- 10 moderate audit advisories in Jest's transitive dependencies (`glob`, `minimatch`) — dev-only, documented in `docs/security-notes.md`. Defer until a safe Jest upgrade path is available.
- No pull requests exist on GitHub (previous agent had no gh CLI). Merges done locally and pushed.
