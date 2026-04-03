# ChatBot Web App

A full-stack conversational AI application powered by Google Gemini. Features persistent conversation history, streaming responses via SSE, user authentication, and a responsive React UI.

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [PostgreSQL](https://www.postgresql.org/) v14 or higher
- A [Google Gemini API key](https://aistudio.google.com/)

---

## Project Structure

```
My Personal Placement/ChatBot Web/
├── backend/          # Node.js/Express API server
│   ├── src/
│   │   ├── db/
│   │   │   └── migrations/   # SQL migration files
│   │   ├── middleware/       # Auth, rate limiting, validation, error handler
│   │   ├── routes/           # Express route handlers
│   │   ├── services/         # Business logic (auth, chat, gemini)
│   │   └── __tests__/        # Backend tests
│   ├── .env.example
│   └── package.json
├── frontend/         # React SPA
│   ├── src/
│   │   ├── api/              # Axios client and API helpers
│   │   ├── components/       # UI components
│   │   ├── context/          # React context (Auth, Chat)
│   │   ├── hooks/            # Custom hooks (useSSE, useGuestSession)
│   │   ├── pages/            # Page components
│   │   └── __tests__/        # Frontend tests
│   └── package.json
└── README.md
```

---

## Installation

### 1. Backend

```bash
cd "My Personal Placement/ChatBot Web/backend"
npm install
```

### 2. Frontend

```bash
cd "My Personal Placement/ChatBot Web/frontend"
npm install
```

---

## Environment Configuration

### Backend

Copy the example file and fill in your values:

```bash
cd "My Personal Placement/ChatBot Web/backend"
cp .env.example .env
```

Edit `.env`:

| Variable | Description | Example |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:password@localhost:5432/chatbot_db` |
| `JWT_SECRET` | Secret for signing access JWTs | `a-long-random-string` |
| `REFRESH_TOKEN_SECRET` | Secret for signing refresh tokens | `another-long-random-string` |
| `GEMINI_API_KEY` | Your Google Gemini API key | `AIza...` |
| `GEMINI_MODEL` | Gemini model name | `gemini-1.5-flash` |
| `SYSTEM_PROMPT` | AI persona/behavior instruction | `You are a helpful assistant.` |
| `PORT` | Backend server port | `3001` |
| `FRONTEND_URL` | Frontend origin for CORS | `http://localhost:5173` |
| `NODE_ENV` | Environment | `development` |

---

## Database Setup

### 1. Create the database

```bash
psql -U postgres -c "CREATE DATABASE chatbot_db;"
```

### 2. Run migrations

```bash
psql -U postgres -d chatbot_db -f "My Personal Placement/ChatBot Web/backend/src/db/migrations/001_init.sql"
```

---

## Running the Application

### Backend (development)

```bash
cd "My Personal Placement/ChatBot Web/backend"
npm run dev
```

The API server starts on `http://localhost:3001` (or the `PORT` you configured).

### Frontend (development)

```bash
cd "My Personal Placement/ChatBot Web/frontend"
npm run dev
```

The React app starts on `http://localhost:5173` and proxies `/api` requests to the backend.

### Production

```bash
# Build frontend
cd "My Personal Placement/ChatBot Web/frontend"
npm run build

# Start backend
cd "My Personal Placement/ChatBot Web/backend"
npm start
```

---

## Running Tests

### Backend

```bash
cd "My Personal Placement/ChatBot Web/backend"
npm test
```

### Frontend

```bash
cd "My Personal Placement/ChatBot Web/frontend"
npm test
```

---

## API Overview

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | — | Create account |
| POST | `/auth/login` | — | Returns JWT + sets refresh cookie |
| POST | `/auth/logout` | JWT | Clears refresh cookie |
| GET | `/conversations` | JWT | List conversations (paginated) |
| POST | `/conversations` | JWT | Create new conversation |
| PATCH | `/conversations/:id` | JWT | Rename conversation |
| DELETE | `/conversations/:id` | JWT | Delete conversation |
| GET | `/conversations/:id/messages` | JWT | Get messages (paginated) |
| POST | `/conversations/:id/messages` | JWT | Send message → SSE stream |

---

## Guest Mode

Visitors can try the chatbot without registering. Guest sessions allow up to 5 messages per browser session. Guest messages are never persisted to the database.
