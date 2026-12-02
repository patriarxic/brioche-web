#!/usr/bin/env bash
# Pull-based deploy for brioche-web on ugi.
#
# Run from cron every few minutes (/etc/cron.d/ugi-brioche-deploy). It asks the
# registry for the current image; if it differs from the one running, it recreates
# the site container on the new image, waits for it to be healthy and warms the
# page cache. If the new image does not come up healthy it puts the previous one
# back and remembers the bad image so it is not retried every few minutes.
#
# Silent when nothing changed. A registry that is unreachable or denies the pull
# is logged once (and again when it recovers), and the running site is left alone.
#
# The server is behind a home router, so GitHub cannot reach in to deploy. Pulling
# from here needs no inbound access and no credentials stored in GitHub.
#
# Rollback story
#   * Before every deploy of a new image the database is dumped to
#     backups/pre-deploy-<timestamp>.dump (the 5 newest are kept). If the dump fails
#     the deploy is aborted and the running site is not touched.
#   * The app applies its migrations on startup, each in a transaction. A migration
#     that fails rolls itself back and the process exits, so the container never
#     becomes healthy and this script returns to the previous image automatically.
#     That is safe because the database is unchanged.
#   * If a migration succeeded but the new app turns out to be broken, restore the
#     pre-deploy dump and pin the previous image:
#       docker exec -i brioche-db pg_restore -U brioche --clean --if-exists -d brioche < backups/<file>
#       BRIOCHE_TAG=sha-<previous commit>   (in .env next to this script)
set -euo pipefail

cd "$(dirname "$0")"

# BRIOCHE_TAG comes from the environment or, failing that, from the .env file that
# docker compose reads as well, so the two cannot disagree.
if [ -z "${BRIOCHE_TAG:-}" ] && [ -f .env ]; then
  BRIOCHE_TAG="$(sed -n 's/^[[:space:]]*BRIOCHE_TAG=//p' .env | tail -n 1 | tr -d "\"'\r")"
fi
export BRIOCHE_TAG

REPO="ghcr.io/patriarxic/brioche-web"
IMAGE="${REPO}:${BRIOCHE_TAG:-latest}"
BACKUPS=backups
SOURCE_LABEL="https://github.com/patriarxic/brioche-web"
PULL_STATE=.deploy-pull-state   # last pull result: "ok" or "failed"
BAD_IMAGE=.deploy-bad-image     # id of an image that failed its health check

log() { echo "$(date -Is) $*"; }

# One run at a time; an overlapping cron run just leaves.
exec 9>.deploy.lock
flock -n 9 || exit 0

# --- pull -------------------------------------------------------------------
if ! out="$(timeout 600 docker compose pull --quiet site 2>&1)"; then
  if [ "$(cat "$PULL_STATE" 2>/dev/null || true)" != "failed" ]; then
    log "pull of ${IMAGE} failed, keeping the running site (later failures are not logged until it recovers): $(echo "$out" | tail -n 1)"
    echo failed > "$PULL_STATE"
  fi
  exit 0
fi
if [ "$(cat "$PULL_STATE" 2>/dev/null || true)" = "failed" ]; then
  log "pull of ${IMAGE} works again"
fi
echo ok > "$PULL_STATE"

# --- decide -----------------------------------------------------------------
new="$(docker image inspect --format '{{.Id}}' "$IMAGE")"
running="$(docker inspect --format '{{.Image}}' brioche-site 2>/dev/null || true)"

if [ "$running" = "$new" ]; then
  exit 0
fi
if [ "$(cat "$BAD_IMAGE" 2>/dev/null || true)" = "$new" ]; then
  exit 0   # already tried this one and rolled back; wait for a newer image
fi

# --- deploy -----------------------------------------------------------------
wait_healthy() {
  for _ in $(seq 1 45); do
    [ "$(docker inspect --format '{{.State.Health.Status}}' brioche-site 2>/dev/null || true)" = "healthy" ] && return 0
    sleep 2
  done
  return 1
}

log "deploying ${new} (was ${running:-nothing})"

# Dump the database first, so a bad migration can be undone. Skipped only on a first
# install, when there is no database container yet.
if docker inspect brioche-db >/dev/null 2>&1; then
  mkdir -p "$BACKUPS"
  chmod 700 "$BACKUPS"
  dump="${BACKUPS}/pre-deploy-$(date +%Y%m%d-%H%M%S).dump"
  if ! docker exec brioche-db pg_dump -U brioche -Fc brioche > "$dump"; then
    rm -f "$dump"
    log "ERROR: pre-deploy database dump failed, aborting the deploy (the running site is untouched)"
    exit 1
  fi
  log "database dumped to ${dump}"
  # Keep the 5 newest dumps.
  ls -1t "$BACKUPS"/pre-deploy-*.dump 2>/dev/null | tail -n +6 | xargs -r rm -f --
else
  log "no database container yet, skipping the pre-deploy dump"
fi

docker compose up -d --remove-orphans site

if ! wait_healthy; then
  log "ERROR: ${new} did not become healthy"
  docker logs --tail 20 brioche-site 2>&1 | sed 's/^/  | /' || true
  echo "$new" > "$BAD_IMAGE"
  if [ -n "$running" ] && docker image inspect "$running" >/dev/null 2>&1; then
    docker tag "$running" "$IMAGE"
    docker compose up -d --no-deps site
    if wait_healthy; then log "rolled back to ${running}"; else log "ERROR: rollback to ${running} is not healthy either"; fi
  fi
  exit 1
fi
rm -f "$BAD_IMAGE"

# Render each public page once so visitors never hit a cold one.
for path in / /en /menu /en/menu /contact /en/contact /privacy /en/privacy /terms /en/terms; do
  curl -fsS -o /dev/null --max-time 60 "http://127.0.0.1:8130${path}" || log "warm-up failed for ${path}"
done

# Drop superseded images of this project only (dangling and carrying our label).
docker image prune -f --filter "label=org.opencontainers.image.source=${SOURCE_LABEL}" >/dev/null
log "done"
