#!/usr/bin/env bash
# Build the Vue frontend into frontend/dist and start the Flask backend, which serves it.
#
#   ./run.sh            build + run on http://127.0.0.1:5000
#   ./run.sh --seed     also reset the database with demo data
#   PORT=8080 ./run.sh  use another port
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
PORT="${PORT:-5000}"

command -v python3 >/dev/null || { echo "python3 not found"; exit 1; }

# Use system Node if present, otherwise download a project-local copy into .tools/node (no sudo, no brew).
NODE_VERSION="${NODE_VERSION:-v26.13.1}"
NODE_DIR="$ROOT/.tools/node"
if ! command -v npm >/dev/null; then
  if [ ! -x "$NODE_DIR/bin/npm" ]; then
    case "$(uname -s)-$(uname -m)" in
      Darwin-arm64)  PLATFORM=darwin-arm64 ;;
      Darwin-x86_64) PLATFORM=darwin-x64 ;;
      Linux-x86_64)  PLATFORM=linux-x64 ;;
      Linux-aarch64) PLATFORM=linux-arm64 ;;
      *) echo "Unsupported platform – please install Node.js 18+ manually"; exit 1 ;;
    esac
    echo "==> npm not found – downloading Node $NODE_VERSION ($PLATFORM) into .tools/node"
    mkdir -p "$NODE_DIR"
    curl -fsSL "https://nodejs.org/dist/$NODE_VERSION/node-$NODE_VERSION-$PLATFORM.tar.gz" \
      | tar -xz -C "$NODE_DIR" --strip-components=1
  fi
  export PATH="$NODE_DIR/bin:$PATH"
fi
echo "==> Using Node $(node --version)"

echo "==> Building frontend"
cd "$ROOT/frontend"
[ -d node_modules ] || npm install
npm run build   # -> frontend/dist

echo "==> Preparing backend"
cd "$ROOT/backend"
[ -d .venv ] || python3 -m venv .venv
.venv/bin/pip install -q -r requirements.txt

if [ "${1:-}" = "--seed" ] || [ ! -f instance/carpool.db ]; then
  echo "==> Seeding demo data"
  .venv/bin/python seed.py
fi

echo "==> Running on http://127.0.0.1:$PORT"
exec .venv/bin/flask --app app run --port "$PORT"
