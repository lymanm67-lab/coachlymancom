#!/usr/bin/env bash
# PodcastOS render worker: one-shot updater.
#
# Usage on the server (as root):
#   curl -fsSL https://www.coachlyman.com/worker/update.sh | bash
#
# It keeps any existing /opt/podcastos-worker/.env. If none exists it will
# prompt you for the worker token (POS_RENDER_WORKER_TOKEN).

set -euo pipefail

BASE_URL="${BASE_URL:-https://www.coachlyman.com/worker}"
DIR="${DIR:-/opt/podcastos-worker}"
SUPABASE_URL_DEFAULT="https://vbslhjddwpnditniodwh.supabase.co"
NAME="podcastos-worker"

echo "==> Preparing $DIR"
mkdir -p "$DIR"
cd "$DIR"

echo "==> Downloading latest worker files"
for f in render.mjs package.json Dockerfile; do
  curl -fsSL -o "$f.new" "$BASE_URL/$f"
  mv "$f.new" "$f"
  echo "    ok: $f"
done

echo "==> Verifying build contains cold-open support"
if ! grep -q cold_open render.mjs; then
  echo "ERROR: render.mjs looks stale (no cold_open found). Aborting." >&2
  exit 1
fi

echo "==> Checking environment file"
if [ ! -s .env ]; then
  # Try to recover settings from the currently running container.
  if docker inspect "$NAME" >/dev/null 2>&1; then
    docker inspect -f '{{range .Config.Env}}{{println .}}{{end}}' "$NAME" \
      | grep -E '^(SUPABASE_URL|POS_RENDER_WORKER_TOKEN|WORKER_ID|WORK_DIR|POLL_SECONDS|MAX_IDLE_SECONDS)=' > .env || true
  fi
fi

if ! grep -q '^POS_RENDER_WORKER_TOKEN=.\+' .env 2>/dev/null; then
  echo
  echo "No worker token found. Paste the POS_RENDER_WORKER_TOKEN value from"
  echo "Lovable (Cloud -> Secrets) and press Enter:"
  read -r TOKEN
  if [ -z "$TOKEN" ]; then
    echo "ERROR: no token entered. Aborting." >&2
    exit 1
  fi
  printf 'SUPABASE_URL=%s\nPOS_RENDER_WORKER_TOKEN=%s\n' "$SUPABASE_URL_DEFAULT" "$TOKEN" > .env
fi

if ! grep -q '^SUPABASE_URL=.\+' .env; then
  printf 'SUPABASE_URL=%s\n' "$SUPABASE_URL_DEFAULT" >> .env
fi
chmod 600 .env

echo "==> Building image (no cache)"
docker build --no-cache -t "$NAME" .

echo "==> Restarting container"
docker rm -f "$NAME" >/dev/null 2>&1 || true
docker run -d --name "$NAME" --restart unless-stopped --env-file .env "$NAME" >/dev/null

echo "==> Waiting for startup"
sleep 6
docker logs --tail=25 "$NAME" || true

echo
echo "==> Done. Worker updated and running."
echo "    If the logs show auth errors, the token in .env does not match the"
echo "    POS_RENDER_WORKER_TOKEN secret in Lovable. Re-run this script to fix."
