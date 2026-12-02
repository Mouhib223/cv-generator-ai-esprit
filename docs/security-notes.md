# Security Notes

## Runtime audit

`npm audit --omit=dev` reports **0 vulnerabilities** as of 2026-12-02. No runtime dependency carries a known advisory.

## Development-dependency advisories (10 moderate, all dev-only)

Running the full `npm audit` reveals 10 moderate advisories. Every affected package is part of the Jest test toolchain and is never bundled into the production artifact. No user data is at risk.

| Advisory                                  | Package     | Version range  | GHSA                | Dev-only |
| ----------------------------------------- | ----------- | -------------- | ------------------- | -------- |
| Glob: AbortSignal cancellation bypass     | `glob`      | 9.0.0 – 13.0.7 | GHSA-3g3m-2fjr-6pw4 | ✓        |
| minimatch DoS via globparts amplification | `minimatch` | 7.0.0 – 11.0.7 | GHSA-g3hv-75wg-m249 | ✓        |
| minimatch escape output mismatch          | `minimatch` | 7.0.0 – 11.0.7 | GHSA-c859-jr93-m5j4 | ✓        |

Both packages are transitive dependencies of `jest`, `jest-cli`, `@jest/core`, `jest-config`, `jest-runtime`, `jest-circus` and `jest-runner`.

### Why no forced fix was applied

`npm audit fix --force` would upgrade Jest to `30.5.2`, which is outside the declared peer-dependency range of the current project configuration. Such an upgrade risks breaking the test suite and other jest-dependent tooling. The safe fix is a deliberate Jest major-version upgrade with full test validation, planned as a separate maintenance task.

### Decision

Accept these advisories until a controlled Jest upgrade is scheduled. Re-evaluate when any advisory is upgraded to high or critical severity, or when a safe fix path that stays within the stated dependency range becomes available.

## Sensitive data policy

- `.env` files are excluded by `.gitignore`; only `.env.example` with placeholder values is tracked.
- AI provider keys (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`) are server-only environment variables and are never embedded in frontend builds.
- JWT secrets are environment variables with minimum-length enforcement at startup.
- CV content and personal data are never written to application logs (enforced in Phase 8).
