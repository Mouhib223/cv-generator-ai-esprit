# SmartCV AI Architecture

## Overview

SmartCV AI is a French-first web application for creating and managing professional CVs. The initial system is a single repository with a React client, a modular NestJS REST API and PostgreSQL persistence. The API remains a modular monolith until scale or independent deployment needs justify a different boundary.

## Runtime Boundaries

- `apps/web` owns navigation, accessible forms, client-side validation, server-state caching and CV presentation. It communicates with the API through HTTP and never receives provider credentials.
- `apps/api` owns authentication, authorization, domain validation, persistence, AI orchestration and PDF generation. Controllers translate HTTP requests; services implement use cases; Prisma is the persistence boundary.
- PostgreSQL is the source of truth for users, CV content and immutable CV versions. Local development uses the `db` service in `docker-compose.yml`.
- AI integrations are server-side adapters behind one provider interface. Provider selection is configuration-driven so use cases do not depend on OpenAI or Anthropic SDK details.

## Source Layout (as of Phase 4)

```text
apps/
  web/                       # React client (Phase 3)
  api/
    prisma/
      schema.prisma          # PostgreSQL schema (see docs/database.md)
      migrations/            # SQL migrations (prisma migrate)
      seed.mjs               # development seed
    src/
      common/
        dto/                 # shared Swagger/DTO contracts
        filters/             # global exception filter + Prisma error mapper
        interceptors/        # request logging (method/path/status only)
        logger/              # structured JSON logger
        middleware/          # request-id middleware
        utils/               # redaction and misc helpers
      config/                # Zod-validated environment
      modules/
        health/              # GET /api/health (app + database status)
        auth/                # shell — Phase 5
        users/               # shell — Phase 5
        cv/                  # shell — Phase 6
        versions/            # shell — Phase 11
        ai/                  # shell — Phase 7
        export/              # shell — Phase 10
      prisma/                # global PrismaModule + PrismaService
    test/                    # Jest + Supertest e2e, DB reset helper
e2e/                         # Playwright user workflows (Phase 12)
docs/
```

## API Conventions

- **Prefix and versioning**: all business routes live under `/api/v1/...`
  (URI versioning, default `v1`). Health is version-neutral at
  `/api/health` for operational probes.
- **Error contract**: every error returns
  `{ statusCode, code, message, details, timestamp, path }` from the global
  exception filter. Codes: `VALIDATION_ERROR`, `UNAUTHORIZED`,
  `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`,
  `SERVICE_UNAVAILABLE`, `INTERNAL_ERROR`. Prisma errors are mapped
  (`P2002` → 409, `P2025` → 404, `P2003` → 409).
- **Validation**: a global `ValidationPipe` with `whitelist`,
  `forbidNonWhitelisted` and `transform`. Every request body must match a
  class-validator DTO; unknown fields are rejected with 400.
- **DTO convention**: one DTO class per request/response payload, placed
  in the feature's `dto/` folder, named `<Purpose><Direction>.dto.ts`
  (e.g. `CreateCvDto`, `UpdateCvDto`, `CvResponseDto`). DTOs carry
  `@ApiProperty` decorators so Swagger documents the real contract;
  response shapes are also exported as DTO classes for the OpenAPI
  schema. Shared shapes live in `src/common/dto/`.
- **Security headers**: helmet is applied globally. CORS is restricted to
  `WEB_ORIGIN`. Request bodies are limited (10 kb JSON) — CV content is
  stored per-field, never as one giant blob.
- **Request correlation**: every request gets an `x-request-id` header
  (accepted from the client or generated) echoed on the response. The
  logging interceptor logs method, path, status and duration — never
  bodies, queries or CV content. The `redact()` utility scrubs personal
  data from any structured log meta.

## Data Ownership

The relational model centers on `User` and `Cv`. CV-owned records include
personal profile data, experiences, education, skills, languages and
certifications. Every record is authorized through its owning user
(cascade on delete). CV versions are immutable snapshots with creation
metadata; comparisons operate on snapshots rather than mutating prior
versions. See [database.md](database.md) for the ER diagram and table
reference.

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
- PostgreSQL binds to localhost in development (host port 5433, and 5434
  for the throwaway test database) and persists data in a named Docker
  volume.
- CI runs workspace builds, linting and tests on pull requests and pushes.
- PDF rendering is planned with Playwright in the API runtime. The production image must include its required browser dependencies; this will be validated in the export milestone.

## Frontend Design System

The frontend tokens, light/dark theme behavior, shared components, accessibility rules and responsive layout guidance are documented in [design-system.md](design-system.md).
