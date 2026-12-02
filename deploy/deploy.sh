#!/usr/bin/env bash
# Pull-based deploy for brioche-web on ugi.
#
# Run from cron every few minutes. It asks the registry for the current image; if
# it differs from the one running, it restarts the stack on the new image and
# warms the page cache. When nothing changed it does nothing and prints nothing.
#
# The server is behind a home router, so GitHub cannot reach in to deploy. Pulling
# from here needs no inbound access and no credentials stored in GitHub.
set -euo pipefail

cd "$(dirname "$0")"
IMAGE="ghcr.io/patriarxic/brioche-web:${BRIOCHE_TAG:-latest}"

before="$(docker image inspect --format '{{.Id}}' "$IMAGE" 2>/dev/null || true)"
docker compose pull --quiet site
after="$(docker image inspect --format '{{.Id}}' "$IMAGE")"

running="$(docker inspect --format '{{.Image}}' brioche-site 2>/dev/null || true)"
if [ "$before" = "$after" ] && [ "$running" = "$after" ]; then
  exit 0
fi

echo "$(date -Is) deploying ${after}"
docker compose up -d --remove-orphans

# Wait for the app, then render each public page once so visitors never hit a cold one.
for _ in $(seq 1 30); do
  if curl -fsS -o /dev/null http://127.0.0.1:8130/robots.txt; then break; fi
  sleep 2
done
for path in / /en /menu /en/menu /contact /en/contact /privacy /en/privacy /terms /en/terms; do
  curl -fsS -o /dev/null "http://127.0.0.1:8130${path}" || echo "warm-up failed for ${path}"
done

docker image prune -f --filter "label=org.opencontainers.image.source=https://github.com/patriarxic/brioche-web" >/dev/null
echo "$(date -Is) done"
