# Development Roadmap

Each milestone is developed on a feature branch, validated before commit, and pushed when remote access is available. `main` remains the stable integration branch.

1. **Project initialization & architecture** — workspace, tooling, local database, CI baseline and architecture documentation.
2. **UI/UX Design & Design System** — French-first flows, responsive layouts, visual tokens and reusable accessible components.
3. **Frontend development** — application navigation, dashboard, forms, settings and user-facing states.
4. **Backend architecture** — domain modules, configuration, Prisma, PostgreSQL, validation, errors and Swagger.
5. **Authentication & Authorization** — registration, sign-in, profile, JWT handling and owner-scoped access.
6. **CV management** — CRUD for CVs and personal, experience, education, skill, language and certification data.
7. **AI integration** — provider abstraction and the three CV assistance use cases.
8. **AI safety & validation** — anonymization, prompt-injection defenses, strict output schemas and safe error logging.
9. **CV editor & live preview** — template selection, customization and synchronized preview.
10. **PDF generation** — downloadable documents and checks for layout, pagination and fonts.
11. **Version management** — immutable snapshots, history and version comparison.
12. **Testing & Quality Assurance** — unit, API, component and browser coverage plus quality and security checks.
13. **Deployment** — production containers, configuration, secrets and database migration instructions.
14. **Documentation & academic deliverables** — architecture and ER diagrams, API and AI docs, test report, deployment guide, French report and demo scenario.
