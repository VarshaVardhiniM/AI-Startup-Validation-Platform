# Idealyze — AI Startup Idea Validation Platform

An AI-powered full-stack platform that validates startup ideas using Google Gemini AI. Get market demand analysis, SWOT insights, competitor intelligence, feasibility scoring, downloadable PDF reports, and an idea-aware AI Startup Mentor — all in one place.

---

## Features

- AI-powered startup idea analysis via Google Gemini REST API
- Feasibility scoring (0–100), SWOT breakdown, market demand & competitor analysis
- Real-time innovation dashboard with industry distribution charts & search/filtering
- Multi-page vector PDF report export & one-click share link
- Idea-aware AI Startup Mentor chat with persistent history
- JWT-based authentication (`24h` HS256 tokens) & BCrypt password hashing
- Embedded H2 database (zero setup — no MySQL installation required)

---

## Prerequisites

Make sure the following are installed on your machine:

| Tool | Version | Download |
|------|---------|----------|
| Java (JDK) | 17 or higher | https://adoptium.net/ |
| Maven | 3.8+ | https://maven.apache.org/ or `brew install maven` |
| Node.js | 18+ | https://nodejs.org/ |

> **Note:** No database installation needed — the app uses an embedded H2 database that is created automatically under `backend/data/`.

---

## Configuration

1. Copy `.env.example` to `.env` in the project root:
   ```bash
   cp .env.example .env
   ```
2. Set your Google AI Studio Gemini API key in `.env`:
   ```properties
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
   `.env` is listed in `.gitignore` and loaded automatically by `backend/src/main/resources/application.properties` via `spring.config.import`.

| Property | Purpose |
|----------|---------|
| `GEMINI_API_KEY` / `spring.ai.google.genai.api-key` | Your Google AI Studio Gemini API key |
| `jwt.secret` | JWT signing secret |
| `server.port` | Backend port (default: `8080`) |
| `spring.datasource.url` | H2 embedded DB path |

---

## Quick Start

### macOS / Linux

```bash
chmod +x start.sh
./start.sh
```

### Windows

Double-click `start.bat` (auto-detects `mvn` on `PATH` or `C:\tools\apache-maven-3.9.6\bin\mvn.cmd`).

Both servers start automatically. Open your browser at:

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:8080

---

## Default Login

| Field | Value |
|-------|-------|
| Username | `admin` |
| Password | `admin123` |

> A new account can also be created via the **Sign Up** page.

---

## Manual Setup (step-by-step)

### Backend

```bash
cd backend
mvn spring-boot:run --no-transfer-progress
```

### Frontend

```bash
cd frontend
npm install      # first time only
npm run dev
```

---

## Project Structure

```
AI_startup_validation_platform/
├── backend/                  # Spring Boot (Java 17, H2, JWT, Spring AI)
│   ├── src/main/java/com/startup/validator/
│   │   ├── controller/       # AuthController, IdeaController, ChatController
│   │   ├── service/          # GeminiService, GeminiChatClient
│   │   ├── model/            # User, Idea, AnalysisResult, ChatMessage
│   │   ├── repository/       # Spring Data JPA repositories
│   │   ├── security/         # JWT + Spring Security config & filters
│   │   └── config/           # DataInitializer
│   ├── src/main/resources/
│   │   └── application.properties
│   └── pom.xml
│
├── frontend/                 # React 19 + Vite + Tailwind CSS v4
│   ├── public/logo.png       # Idealyze transparent icon & favicon
│   ├── src/
│   │   ├── pages/            # Home, Login, Register, Dashboard, SubmitIdea, AnalysisResult, HistoryPage, AIMentor
│   │   ├── components/       # Navbar, Sidebar
│   │   └── services/         # Axios API client + JWT interceptors
│   ├── package.json
│   └── vite.config.js
│
├── .env.example              # Template for GEMINI_API_KEY
├── start.sh                  # One-click start (macOS/Linux)
├── start.bat                 # One-click start (Windows)
├── AI_Startup_Validation_Platform_Documentation.docx
└── README.md
```

---

## Gemini API Model Fallback

The backend automatically falls back through verified Gemini models if one is rate-limited (`429`) or unavailable (`503`):

1. `gemini-flash-latest` -> 2. `gemini-flash-lite-latest` -> 3. `gemini-3.5-flash` -> 4. `gemini-3-flash-preview` -> 5. `gemini-3.1-flash-lite-preview`

---

## License

MIT — free to use and modify.
