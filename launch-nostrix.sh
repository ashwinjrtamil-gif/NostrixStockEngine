#!/bin/zsh
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
PORT="${PORT:-4173}"
HOST="${HOST:-127.0.0.1}"
LOG_FILE="${HOME}/Library/Logs/NostrixStockEngine.log"

mkdir -p "$(dirname "$LOG_FILE")"

if ! lsof -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
  nohup /usr/bin/env node "$ROOT_DIR/server.js" >"$LOG_FILE" 2>&1 &
  sleep 2
fi

open "http://${HOST}:${PORT}/"
