# SmartCV AI

**Academic context:** ESPRIT — AI for Software Engineering — Academic Year 2026/2027.

SmartCV AI is a French-first web application that helps users create, improve, organize, preview and export professional CVs with AI assistance.

## Prerequisites on Windows

- Git for Windows
- Node.js 20.19 or newer and npm 10 or newer
- Docker Desktop with the WSL 2 backend enabled

## Install and Run

1. Clone the repository and open its folder in PowerShell or VS Code.
2. Copy `.env.example` to `.env`, set a local database password, and replace the placeholder JWT secrets with random values of at least 32 characters.
3. Install dependencies with `npm install`.
4. Start PostgreSQL with `docker compose up -d db`.
5. Start both applications with `npm run dev`.

The frontend runs at `http://localhost:5173`, the API at `http://localhost:3000/api`, the health check at `http://localhost:3000/api/health`, and Swagger at `http://localhost:3000/api/docs`.

## Scripts

| Command             | Purpose                                         |
| ------------------- | ----------------------------------------------- |
| `npm run dev`       | Start the frontend and API together             |
| `npm run dev:web`   | Start the Vite frontend                         |
| `npm run dev:api`   | Start the NestJS API in watch mode              |
| `npm run build`     | Build all workspaces                            |
| `npm run lint`      | Run shared ESLint rules                         |
| `npm run typecheck` | Type-check all workspaces                       |
| `npm test`          | Run unit tests                                  |
| `npm run format`    | Format supported source and documentation files |

## Git Workflow

Keep `main` stable and use one feature branch per milestone or substantial module, for example `feat/project-setup` and `feat/design-system`. Use Conventional Commits such as `feat(frontend): add design tokens` and `test(api): cover health endpoint`. Push feature branches and merge only after the relevant checks pass.

Never commit `.env` files, API keys, passwords, database credentials or private tokens. The tracked `.env.example` files contain local placeholders only.

## Architecture and Roadmap

See [docs/architecture.md](docs/architecture.md) for system boundaries and the planned folder structure, and [docs/roadmap.md](docs/roadmap.md) for the 14 development milestones.
