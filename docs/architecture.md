# SmartCV AI Architecture

## Overview

SmartCV AI is a French-first web application for creating and managing professional CVs. The initial system is a single repository with a React client, a modular NestJS REST API and PostgreSQL persistence. The API remains a modular monolith until scale or independent deployment needs justify a different boundary.

## Runtime Boundaries

- `apps/web` owns navigation, accessible forms, client-side validation, server-state caching and CV presentation. It communicates with the API through HTTP and never receives provider credentials.
- `apps/api` owns authentication, authorization, domain validation, persistence, AI orchestration and PDF generation. Controllers translate HTTP requests; services implement use cases; Prisma is the persistence boundary.
- PostgreSQL is the source of truth for users, CV content and immutable CV versions. Local development uses the `db` service in `docker-compose.yml`.
- AI integrations are server-side adapters behind one provider interface. Provider selection is configuration-driven so use cases do not depend on OpenAI or Anthropic SDK details.

## Planned Source Layout

```text
apps/
  web/
    src/
      app/                 # Router and application providers
      components/ui/       # Shared shadcn/ui primitives
      features/            # Auth, dashboard, editor, settings
      lib/                 # API client and frontend utilities
      styles/              # Tailwind entry and design tokens
  api/
    prisma/                # Schema, migrations and seed data
    src/
      common/              # Config, guards, filters and validation
      modules/
        auth/
        users/
        cvs/
        ai/
        templates/
        export/
    test/                  # API integration tests
e2e/                       # Playwright user workflows
docs/                      # Architecture, AI safety and delivery docs
```

## Data Ownership

The relational model will center on `User` and `Cv`. CV-owned records include personal profile data, experiences, education, skills, languages and certifications. Every record is authorized through its owning user. CV versions are immutable snapshots with creation metadata; comparisons operate on snapshots rather than mutating prior versions. The Prisma schema and ER diagram will be delivered with the database phase.

## AI Request Flow

1. Validate and bound user input at the API boundary.
2. Remove contact details and unnecessary identifiers in a server-side anonymization step.
3. Send only the minimum professional context to the configured provider, treating all user content as untrusted data.
4. Parse the provider response against a strict use-case schema and reject invalid or unsupported output.
5. Return only validated content. Technical logs contain provider, status and timing metadata, never CV text or secrets.

Summary generation, skill synthesis and experience rewriting must only use facts supplied by the user. Missing API keys, timeouts, quotas, rate limits and provider failures are handled as explicit service errors; provider credentials remain in server environment variables.

## Security and Operations

- Authentication uses JWTs; every CV and version operation is scoped to the authenticated owner.
- Configuration is supplied by environment variables. `.env.example` contains local-only values and placeholders, not real secrets; `.env` files are ignored by Git.
- PostgreSQL binds to localhost in development and persists data in a named Docker volume.
- CI runs workspace builds, linting and tests on pull requests and pushes.
- PDF rendering is planned with Playwright in the API runtime. The production image must include its required browser dependencies; this will be validated in the export milestone.

## Frontend Design System

The frontend tokens, light/dark theme behavior, shared components, accessibility rules and responsive layout guidance are documented in [design-system.md](design-system.md).
