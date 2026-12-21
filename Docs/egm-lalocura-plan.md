# La Locura – Plan

La Locura is a web-based classroom feedback and engagement tool for first-grade classrooms. It gives real-time, visual, playful feedback that encourages quiet, attentive, well-behaved behavior and gently discourages interruptions and off-task actions.

## Stack

- Vite + React + TypeScript, Tailwind CSS, React Router (hash routing)
- State: React state/context only; data via plain `fetch` (`src/api/client.ts`)
- Static bundle hosted on GitHub Pages at https://lalocura.egmzone.com (base `/`)
- Quality: ESLint, Prettier, Playwright e2e
- CI/CD: GitHub Actions builds and deploys to Pages

## Backend

- Base URL from `VITE_API_BASE_URL`; no auth; CORS must be enabled by the backend.
- Database tables (when created) use the `lalocura_` prefix, e.g. `lalocura_student`.

## Features

- Classroom board: student cards with behavior feedback buttons (Quiet, Attentive, Interrupting, Off-task) and a running score.
- Persistence hooks in `src/features/classroom/api.ts` (`/students`).

## Versioning

Major.Minor.Patch, shown in the footer. Current: 0.1.0.

## Conventions

Branches: `main`, `feature/<name>`.
