# Production image for apps/web (Next.js + Payload).
#
# Built in CI and pulled by the server; nothing is compiled on the server.
# The build has no database, so pages are not prerendered here (BRIOCHE_SKIP_PRERENDER):
# each page is rendered on its first request and cached from then on.
#
#   docker build -t brioche-web .

FROM node:24-slim AS base
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH NEXT_TELEMETRY_DISABLED=1
RUN corepack enable

# ---- dependencies (cached while the lockfile is unchanged) -----------------
FROM base AS deps
WORKDIR /repo
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/
COPY packages/brand/package.json packages/brand/
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

# ---- build -----------------------------------------------------------------
FROM deps AS build
COPY . .
# Placeholder values: the build only needs them to exist. Real ones come from the
# server's env file at runtime. NEXT_PUBLIC_SITE_URL is inlined into client code,
# so it is a build argument.
ARG NEXT_PUBLIC_SITE_URL=https://briochexanthi.com
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL BRIOCHE_SKIP_PRERENDER=1
RUN PAYLOAD_SECRET=build-time-placeholder \
    DATABASE_URL=postgres://build:build@127.0.0.1:5432/build \
    pnpm --filter @brioche/web build

# ---- runtime ---------------------------------------------------------------
FROM node:24-slim AS runner
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
WORKDIR /app

# The standalone output mirrors the workspace layout: /app/apps/web/server.js.
COPY --from=build /repo/apps/web/.next/standalone ./
COPY --from=build /repo/apps/web/.next/static ./apps/web/.next/static
COPY --from=build /repo/apps/web/public ./apps/web/public

# Mount points for the only writable paths (see deploy/docker-compose.yml): uploaded images
# (a volume) and Next's page cache (tmpfs, so it starts empty on every start). The app code
# above stays owned by root: the user the app runs as cannot modify it.
RUN mkdir -p apps/web/media apps/web/.next/cache apps/web/.next/server/route-cache \
    && chown node:node apps/web/media apps/web/.next/cache apps/web/.next/server/route-cache

USER node
WORKDIR /app/apps/web
EXPOSE 3000
CMD ["node", "server.js"]
