# AI Interviewer

AI Interviewer is a voice-driven interview simulator that:

- Takes a candidate's GitHub profile URL.
- Generates an adaptive live interview flow.
- Captures user and assistant conversation turns.
- Produces a final score and written feedback after the session.

The project is organized as a Bun + TypeScript monorepo using Turborepo.

## Tech Stack

- Runtime/package manager: Bun
- Monorepo orchestration: Turborepo
- Frontend: React + TypeScript + Tailwind
- Backend: Express + TypeScript
- Database: Prisma + SQLite
- AI/Realtime:
	- OpenAI Realtime API (interview loop)
	- Gemini API (final interview scoring)
	- Deepgram WebSocket (live speech transcription from mic audio)

## Monorepo Structure

```
apps/
	backend/    # Express API, Realtime orchestration, Prisma
	frontend/   # React app (voice interview UI)
packages/
	eslint-config/
	typescript-config/
	ui/
```

## Prerequisites

- Bun 1.3+
- Node.js 18+ (tooling compatibility)
- Git
- API keys:
	- `OPENAI_KEY`
	- `GEMINI_API_KEY`
	- Deepgram token/key for frontend transcription flow

## Quick Start

1. Install dependencies from repo root:

```bash
bun install
```

2. Generate Prisma client and apply migrations:

```bash
cd apps/backend
bunx prisma generate
bunx prisma migrate deploy
cd ../..
```

3. Configure environment variables (see section below).

4. Start all apps in development mode from repo root:

```bash
bun run dev
```

This runs Turborepo dev pipelines across workspaces.

## Environment Variables

Create an `.env` file in `apps/backend`:

```env
OPENAI_KEY=your_openai_key
GEMINI_API_KEY=your_gemini_key

# Optional, Prisma SQLite path fallback is already configured in prisma.config.ts
# DATABASE_URL=file:./prisma/dev.db
```

### Deepgram note

The frontend interview component currently opens a Deepgram WebSocket and expects a token in code. Update the Deepgram token flow before production use (preferably issue short-lived tokens from backend instead of exposing a long-lived key client-side).

## Running Apps Individually

### Backend

```bash
cd apps/backend
bun run dev
```

Backend default port: `3001`

### Frontend

```bash
cd apps/frontend
bun run dev
```

Frontend talks to backend URL configured in `apps/frontend/src/lib/config.ts`.

## Root Scripts

From repo root:

- `bun run dev` - run workspace dev commands via Turbo
- `bun run build` - build all workspaces
- `bun run lint` - run lint pipelines
- `bun run check-types` - run type checks
- `bun run format` - format TS/TSX/MD files

## API Overview (Backend)

Base URL: `http://localhost:3001`

- `POST /api/v1/pre-interview`
	- Body: `{ "github": "https://github.com/<username>" }`
	- Creates interview record using scraped GitHub metadata
	- Returns `{ id }`

- `POST /api/v1/session/:interviewId`
	- Accepts SDP offer body (`application/sdp`)
	- Initializes OpenAI Realtime session
	- Returns SDP answer

- `POST /api/v1/session/user/response/:interviewId`
	- Body: `{ "message": "..." }`
	- Stores transcript chunks as user messages

- `GET /api/v1/result/:interviewId`
	- Returns interview status, score, feedback, and transcript
	- Triggers scoring if interview is not yet finalized

## Interview Flow

1. User enters GitHub profile URL.
2. Backend scrapes profile context and creates interview row.
3. Frontend starts mic capture and Realtime call setup.
4. Deepgram transcription sends user messages to backend.
5. Assistant turns are captured via sideband WebSocket events.
6. Result endpoint computes final score/feedback with Gemini.

## Database

Prisma schema is in `apps/backend/prisma/schema.prisma`.

Core models:

- `Interview`
- `Message`

Current provider is SQLite.

## Troubleshooting

- `fatal: not a git repository`
	- Ensure you are in the actual repo root that contains `.git`.

- Frontend cannot reach backend
	- Verify backend is running on `http://localhost:3001`.
	- Confirm `apps/frontend/src/lib/config.ts` points to the same URL.

- Missing API key errors
	- Confirm `OPENAI_KEY` and `GEMINI_API_KEY` are set in backend environment.

- Prisma client/runtime issues
	- Re-run:

```bash
cd apps/backend
bunx prisma generate
```

## Credits

Initial concept implementation follows the public tutorial by Harkirat Singh:
https://www.youtube.com/watch?v=iNJ7z4YLQFk