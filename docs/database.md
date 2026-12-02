# SmartCV AI — Database

PostgreSQL 16, accessed exclusively through Prisma ORM. The schema lives in
`apps/api/prisma/schema.prisma`; migrations in `apps/api/prisma/migrations`.

## Local setup

```bash
docker compose up -d db        # dev database on 127.0.0.1:5433
docker compose up -d db-test   # throwaway test database on 127.0.0.1:5434
npm run prisma:migrate --workspace @smartcv/api    # create/apply migrations
npm run prisma:seed --workspace @smartcv/api       # demo user + sample CV
```

Port 5433 is used for the dev database because 5432 is typically occupied
by a local PostgreSQL service on developer machines (Windows).

The seed creates `demo@smartcv.dev` / `demo1234` with one sample CV —
development only, never executed against production.

## Conventions

- **Identifiers**: `cuid()` (compact, sortable, no sequential leakage).
- **Timestamps**: `createdAt` / `updatedAt` on every mutable model.
- **Ownership cascade**: deleting a `User` cascades to every owned row
  (CV, sections, versions, tokens, AI usage). Deleting a `Cv` cascades to
  all its sections and versions.
- **Sortable sections**: `Experience`, `Education`, `Skill`, `Language`,
  `Certification` carry an `order` column plus a composite index
  `(@@index([cvId, order]))` so a section list can be re-ordered with a
  single update.
- **Enums** for closed vocabularies: `CvStatus`, `CvTemplate`, `SkillLevel`,
  `SkillCategory`.
- **Immutability**: `CvVersion` rows are append-only snapshots. Nothing
  ever mutates a snapshot after creation.

## ER Diagram

```mermaid
erDiagram
    User ||--o{ RefreshToken : owns
    User ||--o{ Cv : owns
    User ||--o{ AiUsage : tracked

    Cv ||--o| PersonalInfo : has
    Cv ||--o{ Experience : has
    Cv ||--o{ Education : has
    Cv ||--o{ Skill : has
    Cv ||--o{ Language : has
    Cv ||--o{ Certification : has
    Cv ||--o{ CvVersion : snapshots

    User {
        string id PK
        string fullName
        string email UK
        string passwordHash
        datetime createdAt
        datetime updatedAt
    }

    RefreshToken {
        string id PK
        string tokenHash UK
        string userId FK
        datetime expiresAt
        datetime revokedAt
        datetime createdAt
    }

    Cv {
        string id PK
        string title
        enum template
        enum status
        json customization
        int order
        string userId FK
        datetime createdAt
        datetime updatedAt
    }

    PersonalInfo {
        string id PK
        string cvId FK,UK
        string fullName
        string jobTitle
        string summary
        string email
        string phone
        string address
        string linkedin
        string github
        string website
        string photoUrl
    }

    Experience {
        string id PK
        string cvId FK
        string company
        string role
        string location
        datetime startDate
        datetime endDate
        boolean current
        string description
        int order
    }

    Education {
        string id PK
        string cvId FK
        string institution
        string degree
        string field
        datetime startDate
        datetime endDate
        boolean current
        string description
        int order
    }

    Skill {
        string id PK
        string cvId FK
        string name
        enum level
        enum category
        int order
    }

    Language {
        string id PK
        string cvId FK
        string name
        string level
        int order
    }

    Certification {
        string id PK
        string cvId FK
        string name
        string issuer
        datetime date
        string url
        int order
    }

    CvVersion {
        string id PK
        string cvId FK
        string label
        json snapshot
        datetime createdAt
    }

    AiUsage {
        string id PK
        string userId FK
        date date
        int summaryCount
        int skillsCount
        int experienceCount
    }
```

## Table reference

| Table           | Purpose                                                      | Key constraints                                                       |
| --------------- | ------------------------------------------------------------ | --------------------------------------------------------------------- |
| `User`          | Account and identity.                                        | `email` unique.                                                       |
| `RefreshToken`  | Hashed refresh tokens (one row per active session).          | `tokenHash` unique, `expiresAt`, `revokedAt` for rotation/revocation. |
| `Cv`            | One CV document with template + customization JSON + status. | Index `(userId, updatedAt)` for the dashboard list.                   |
| `PersonalInfo`  | One-to-one contact block of a CV.                            | `cvId` unique.                                                        |
| `Experience`    | Work experience entries.                                     | Index `(cvId, order)`.                                                |
| `Education`     | Education entries.                                           | Index `(cvId, order)`.                                                |
| `Skill`         | Skills with level and category.                              | Unique `(cvId, name)`.                                                |
| `Language`      | Spoken languages with level.                                 | Unique `(cvId, name)`.                                                |
| `Certification` | Certifications with issuer, date, verification URL.          | Index `(cvId, order)`.                                                |
| `CvVersion`     | Immutable snapshot for history, restore and compare.         | Index `(cvId, createdAt)`.                                            |
| `AiUsage`       | Daily per-user AI call counters for quota enforcement.       | Unique `(userId, date)`.                                              |

## Customization JSON

`Cv.customization` stores the template options (accent color, font,
spacing, section order and visibility). The API validates the shape on
write; the frontend renders it directly. Keeping it JSON rather than a
relational table keeps template options flexible without migrations.

## Password hashing

Seeded and (in Phase 5) registered passwords use Node's `scrypt`:
`scrypt$salt$hash`. No native dependency, FIPS-appropriate parameters
(N=16384, r=8, p=1 via `scryptSync` defaults with keylen 64).
