# SmartCV AI

SmartCV AI is a French-first web application for creating, improving, organizing, previewing and exporting professional CVs with AI assistance.

## Project Status

The repository is being initialized. Development is organized into the 14 milestones defined in the project brief; the current milestone is project initialization and architecture.

## Technology

- Frontend: React, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router, TanStack Query, React Hook Form and Zod
- Backend: Node.js, NestJS, TypeScript, REST, JWT, Swagger, class-validator and Prisma
- Database: PostgreSQL
- AI: configurable OpenAI and Anthropic provider adapters
- Testing: Jest, Supertest, React Testing Library and Playwright
- Infrastructure: GitHub and Docker Compose

## Prerequisites

- Node.js 22 or newer
- npm 10 or newer
- Docker Desktop with Docker Compose

## Getting Started

1. Copy `.env.example` to `.env` and replace the development secrets.
2. Start PostgreSQL with `docker compose up -d postgres`.
3. Install dependencies with `npm install`.
4. Start the API with `npm run dev:api` or the frontend with `npm run dev:web`.

The API health endpoint is available at `http://localhost:3000/health`. Never commit `.env` or real credentials.

## Architecture

See [docs/architecture.md](docs/architecture.md) for application boundaries and the planned folder structure. See [docs/roadmap.md](docs/roadmap.md) for the 14 development milestones.