# 🚀 AI Startup Idea Validation Platform

An AI-powered platform that validates startup ideas using Google Gemini AI. Get market analysis, competitor insights, financial projections, and actionable feedback — all in one place.

---

## ✨ Features

- 🤖 AI-powered startup idea analysis (Gemini 2.0 Flash)
- 📊 Market size, competition & feasibility scoring
- 💰 Revenue model & financial projection suggestions
- 📄 Downloadable PDF reports
- 🔐 JWT-based authentication
- 🗃️ Embedded H2 database (zero setup — no MySQL needed!)

---

## ⚙️ Prerequisites

Make sure the following are installed on your machine:

| Tool | Version | Download |
|------|---------|----------|
| Java (JDK) | 17 or higher | https://adoptium.net/ |
| Maven | 3.8+ | https://maven.apache.org/ or `brew install maven` |
| Node.js | 18+ | https://nodejs.org/ |

> **Note:** No database installation needed — the app uses an embedded H2 database that is created automatically.

---

## 🏃 Quick Start

### macOS / Linux

```bash
# 1. Clone or copy the project folder
# 2. Open terminal in the project root
chmod +x start.sh
./start.sh
```

### Windows

```
Double-click  start.bat
```

Both servers start automatically. Open your browser at:

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:8080

---

## 🔑 Default Login

| Field | Value |
|-------|-------|
| Username | `admin` |
| Password | `admin123` |

> A new account can also be created via the **Sign Up** page.

---

## 🛠️ Manual Setup (step-by-step)

### Backend

```bash
cd backend
mvn spring-boot:run
```

### Frontend

```bash
cd frontend
npm install      # first time only
npm run dev
```

---

## 📁 Project Structure

```
startup idea validation platform/
├── backend/                  # Spring Boot (Java 17, H2, JWT, Spring AI)
│   ├── src/
│   │   └── main/
│   │       ├── java/com/startup/validator/
│   │       │   ├── controller/     # REST endpoints
│   │       │   ├── service/        # Business logic + Gemini client
│   │       │   ├── model/          # JPA entities
│   │       │   ├── repository/     # Spring Data repos
│   │       │   ├── security/       # JWT + Spring Security
│   │       │   └── config/         # DataInitializer, SecurityConfig
│   │       └── resources/
│   │           └── application.properties
│   └── pom.xml
│
├── frontend/                 # React 19 + Vite + Tailwind CSS
│   ├── src/
│   │   ├── pages/            # Login, Register, Dashboard, etc.
│   │   ├── components/       # Reusable UI components
│   │   └── services/         # Axios API calls
│   ├── package.json
│   └── vite.config.js
│
├── start.sh                  # 🍎 One-click start (macOS/Linux)
├── start.bat                 # 🪟 One-click start (Windows)
└── README.md
```

---

## 🔧 Configuration

All configuration lives in `backend/src/main/resources/application.properties`.

| Property | Purpose |
|----------|---------|
| `spring.ai.google.genai.api-key` | Your Gemini API key |
| `jwt.secret` | JWT signing secret |
| `server.port` | Backend port (default: 8080) |
| `spring.datasource.url` | H2 embedded DB path |

---

## 🔄 Gemini API Model Fallback

The backend automatically falls back through multiple Gemini models if one is rate-limited:

1. `gemini-2.0-flash` → 2. `gemini-1.5-flash` → 3. `gemini-2.5-flash` → 4. `gemini-flash-latest`

---

## 📝 License

MIT — free to use and modify.
