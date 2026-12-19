#!/usr/bin/env bash
# ============================================================
#  Startup Idea Validation Platform – Setup & Run Script
#  Works on macOS and Linux
# ============================================================
set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

log()  { echo -e "${GREEN}[✔] $1${NC}"; }
warn() { echo -e "${YELLOW}[!] $1${NC}"; }
err()  { echo -e "${RED}[✘] $1${NC}"; exit 1; }

echo ""
echo "╔════════════════════════════════════════════════╗"
echo "║   🚀  AI Startup Idea Validation Platform      ║"
echo "╚════════════════════════════════════════════════╝"
echo ""

# ── 1. Check prerequisites ────────────────────────────────
command -v java  >/dev/null 2>&1 || err "Java 17+ is required. Install from https://adoptium.net/"
command -v mvn   >/dev/null 2>&1 || err "Maven is required. Install: brew install maven (mac) or apt install maven (linux)"
command -v node  >/dev/null 2>&1 || err "Node.js 18+ is required. Install from https://nodejs.org/"
command -v npm   >/dev/null 2>&1 || err "npm is required (comes with Node.js)."
log "All prerequisites found"

# ── 2. Kill anything already on port 8080 ────────────────
PID_8080=$(lsof -ti :8080 2>/dev/null || true)
if [ -n "$PID_8080" ]; then
  warn "Port 8080 in use (PID $PID_8080) – killing it..."
  kill -9 $PID_8080 2>/dev/null || true
  sleep 1
fi

# ── 3. Install frontend dependencies ─────────────────────
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
FRONTEND_DIR="$SCRIPT_DIR/frontend"
BACKEND_DIR="$SCRIPT_DIR/backend"

if [ ! -d "$FRONTEND_DIR/node_modules" ]; then
  warn "node_modules not found – running npm install..."
  npm install --prefix "$FRONTEND_DIR"
fi
log "Frontend dependencies ready"

# ── 4. Start backend ──────────────────────────────────────
log "Starting Spring Boot backend on :8080 ..."
cd "$BACKEND_DIR"
mvn spring-boot:run --no-transfer-progress &
BACKEND_PID=$!
cd "$SCRIPT_DIR"

# Wait until backend is up (max 60 s)
echo -n "   Waiting for backend"
for i in $(seq 1 60); do
  if curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/api/auth/signin 2>/dev/null | grep -qE "^[24]"; then
    echo ""
    log "Backend is UP  ➜  http://localhost:8080"
    break
  fi
  echo -n "."
  sleep 1
  if [ "$i" -eq 60 ]; then
    echo ""
    warn "Backend took longer than expected – check logs above."
  fi
done

# ── 5. Start frontend ─────────────────────────────────────
log "Starting Vite frontend on :5173 ..."
npm run dev --prefix "$FRONTEND_DIR" &
FRONTEND_PID=$!

sleep 2
echo ""
echo "╔════════════════════════════════════════════════╗"
echo "║  🌐  Frontend  ➜  http://localhost:5173        ║"
echo "║  🔧  Backend   ➜  http://localhost:8080        ║"
echo "║  👤  Login     ➜  admin / admin123             ║"
echo "╚════════════════════════════════════════════════╝"
echo ""
warn "Press Ctrl+C to stop both servers"

# ── 6. Trap Ctrl+C to cleanly stop both ──────────────────
cleanup() {
  echo ""
  warn "Shutting down..."
  kill $BACKEND_PID  2>/dev/null || true
  kill $FRONTEND_PID 2>/dev/null || true
  exit 0
}
trap cleanup SIGINT SIGTERM
wait
