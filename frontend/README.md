 # CodeDuel

Real-time 1v1 quiz and coding battle. Two players join with a room code, answer 10 MCQs per level, win 2 matches to clear a level, and solve Java problems in the Coding Arena.

![CI](https://github.com/mehersayyad192-source/codeduel/actions/workflows/ci.yml/badge.svg)

- **Live demo:** https://codeduel-chi.vercel.app
- **Backend API:** https://codeduel-xppn.onrender.com (health: `/actuator/health`, docs: `/swagger-ui.html`)
- **Demo video:** (link)

## Features

- Guest login per browser tab (two players can use one browser)
- 1v1 rooms with an invite link (WhatsApp share), host and guest flow
- 10 MCQ questions per match, timer per question, skip, time-out handling
- Server-side scoring with speed bonus (server clock only, client time is never trusted)
- Level map: 5 levels, 2 match wins clear a level, next level unlocks
- Live rival panel (polling every 2 seconds)
- Post-match review with explanations and a browser voice announcement
- Coding Arena: Java programs judged on hidden test cases through Judge0 (sandboxed)
- JUnit 5 and Rest Assured tests (11 tests) with GitHub Actions CI

## Tech stack

- **Backend:** Java 17, Spring Boot 4, Spring Web, Spring Data JPA, Hibernate, Bean Validation, RestClient
- **Database:** PostgreSQL (Neon). Tests use H2 in memory.
- **Frontend:** React (Vite), React Router, plain CSS
- **Code runner:** Judge0 (public CE instance, configurable)
- **Testing and CI:** JUnit 5, Rest Assured, GitHub Actions
- **Hosting:** Render (backend, Docker), Vercel (frontend)

## Architecture

```
Browser (React + Vite)
   |  /api  (Vite proxy in dev, Vercel rewrite in production)
   v
Spring Boot backend
   |- room       : create, join, start rooms
   |- question   : level-wise MCQ bank (5 levels x 10)
   |- match      : answers, scoring, review, rival progress
   |- level      : per-player wins, level clear and unlock rule
   |- coding     : coding problems, submit -> Judge0
   v
PostgreSQL (Neon)                 Judge0 (sandboxed code runner)
```

Game logic (scoring, timing, winner, unlock) lives only on the backend. The frontend only shows state and sends answers.

## Game rules

| Level | Name | Difficulty | Time per question |
|---|---|---|---|
| 1 | Warm-up | Easy | 20 s (1x points) |
| 2 | Getting Serious | Medium | 25 s (1.5x) |
| 3 | Hard Mode | Hard | 30 s (2x) |
| 4 | Advanced | Advanced | 40 s (3x) |
| 5 | Final Boss | Mixed | per question |

- Points = base 10 x level multiplier x speed factor (faster answer, up to 1.5x).
- A match is won by the higher total score. Winner gets +1 level win, loser gets +1 rival win.
- A level is cleared after 2 wins, and the next level unlocks.

## API

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/rooms` | Create a room (host name, level) |
| GET | `/api/rooms/{code}` | Room state |
| POST | `/api/rooms/{code}/join` | Join as second player |
| POST | `/api/rooms/{code}/start` | Start the match |
| GET | `/api/rooms/{code}/questions` | Questions for the room's level (no correct answer) |
| POST | `/api/rooms/{code}/answers` | Submit an answer, server scores it |
| GET | `/api/rooms/{code}/progress?player=NAME` | Live progress and rival status |
| GET | `/api/rooms/{code}/review?player=NAME` | Review (409 until the match is finished) |
| GET | `/api/progress/{profile}` | Level wins and unlocked levels |
| GET | `/api/coding/problems` | Coding problems (no hidden tests) |
| GET | `/api/coding/problems/{id}` | One problem with starter code |
| POST | `/api/coding/problems/{id}/submit` | Run code on all hidden tests |

## Run locally

Backend (needs a PostgreSQL URL; Neon works):

```powershell
cd backend
$env:DB_URL="jdbc:postgresql://HOST/neondb?sslmode=require"
$env:DB_USER="your_user"
$env:DB_PASSWORD="your_password"
.\mvnw spring-boot:run
```

Backend runs at `http://localhost:8080`. Optional variables: `JUDGE0_URL` (default `https://ce.judge0.com`) and `JUDGE0_LANGUAGE_ID` (default `62`, Java).

Frontend:

```powershell
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`. To test two players, use a normal window for one player and an incognito window for the other.

## Tests

```powershell
cd backend
.\mvnw test
```

Expected: 11 tests pass. The tests use an H2 in-memory database (`src/test/resources`), so no Neon connection is needed.

| Test class | Covers |
|---|---|
| RoomApiTest | Create room returns WAITING with host |
| AnswerApiTest | No correct-answer leak, valid answer, duplicate 409, non-player 403, bad position 400 |
| ReviewProgressTest | Review 409 before finish, review 200 after finish with winner, progress counts |
| BackendApplicationTests | Spring context loads |

## CI

GitHub Actions (`.github/workflows/ci.yml`) runs on every push to `main`:

- **backend:** Java 17, `./mvnw test`
- **frontend:** Node 20, `npm ci`, `npm run build`

## Deployment

- **Backend:** Render, Docker, root directory `backend`. Environment variables: `DB_URL`, `DB_USER`, `DB_PASSWORD` (required), `JUDGE0_URL` and `JUDGE0_LANGUAGE_ID` (optional).
- **Frontend:** Vercel, root directory `frontend`. `vercel.json` rewrites `/api/*` to the Render backend, so no CORS setup is needed.

## Project structure

```
CodeDuel/
├── .github/workflows/ci.yml
├── backend/
│   ├── Dockerfile
│   └── src/main/java/com/codeduel/
│       ├── room/        rooms, join, start
│       ├── question/    MCQ bank and seeder (50 questions)
│       ├── match/       answers, scoring, review, progress
│       ├── level/       level wins and unlock
│       └── coding/      coding problems and Judge0 client
└── frontend/
    ├── vercel.json
    └── src/
        ├── api/         HTTP calls and session storage
        ├── pages/       Login, Dashboard, Levels, Create, Lobby, Play, Result, Coding
        └── voice/       browser speech for results
```

## Roadmap

- Real-time coding duel (both players solve the same problem, first correct wins)
- WebSocket live rival updates (replacing polling)
- JWT login (reuse the ApplyRank auth)
- More questions and coding problems