# CodeDuel
# CodeDuel

![CI](https://github.com/mehersayyad192-source/codeduel/actions/workflows/ci.yml/badge.svg)

Real-time 1v1 MCQ quiz battle...

Real-time 1v1 MCQ quiz battle. Ek player room banata hai, doosra invite link se join karta hai, aur dono 10 questions khelte hain. Scoring server par hoti hai, aur match ke baad har answer ka review milta hai.

## Features

- Room create, join, aur start (guest naam ke saath)
- 1v1 match, 10 MCQ questions (Java, SQL, React, Spring, JavaScript, Database, Algorithms)
- Levels: Easy, Medium, Hard, Advanced (multiplier ke saath)
- Server-side scoring: correct answer, speed bonus (server time se), aur time out check
- Match ke baad review: score, margin, har question ka explanation
- Browser voice (free) se result announce

## Tech Stack

- **Backend:** Java 17, Spring Boot 4, Spring Data JPA, Hibernate, Bean Validation
- **Database:** PostgreSQL (Neon)
- **Frontend:** React (Vite), React Router
- **Tools:** Maven, Git

## Architecture

- `room` package: room entity, create/join/start, room status (WAITING, IN_PROGRESS, FINISHED)
- `question` package: question bank, seed data (10 questions), level multiplier
- `match` package: answers, server scoring, review API
- Frontend `api/rooms.js` sirf HTTP calls karta hai. Game logic backend par hai.

## API

| Method | Endpoint | Kaam |
|---|---|---|
| POST | `/api/rooms` | Room banao (host ka naam) |
| GET | `/api/rooms/{code}` | Room ki state |
| POST | `/api/rooms/{code}/join` | Player join kare |
| POST | `/api/rooms/{code}/start` | Match shuru kare |
| GET | `/api/rooms/{code}/questions` | Questions (correct answer ke bina) |
| POST | `/api/rooms/{code}/answers` | Answer submit, server par scoring |
| GET | `/api/rooms/{code}/review?player=NAME` | Sirf FINISHED room par result |

## Setup

### Backend

Neon PostgreSQL ka connection environment variables se set karo:

```powershell
$env:DB_URL="jdbc:postgresql://HOST/neondb?sslmode=require"
$env:DB_USER="your_user"
$env:DB_PASSWORD="your_password"
cd backend
.\mvnw spring-boot:run
```

Backend `http://localhost:8080` par chalega.

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

Frontend `http://localhost:5173` par chalega. Do players test karne ke liye doosre player ke liye incognito window use karo.

## Roadmap

- Live rival progress (polling, phir WebSocket)
- Power-ups (50-50, Time Freeze, Double Points) aur streak multiplier
- Live AI voice reactions match ke beech mein
- Coding questions (Judge0 sandbox)
- Login (JWT) aur group mode
- Docker aur deployment