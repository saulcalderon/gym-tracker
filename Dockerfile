# syntax=docker/dockerfile:1
# Multi-stage build: install → compile Next.js → ship a slim runtime image.

# -----------------------------------------------------------------------------
# Stage 1: base — shared Node + pnpm for every later stage
# -----------------------------------------------------------------------------
FROM node:24-alpine AS base
# Corepack pins the same pnpm version the repo uses locally (see packageManager / lockfile).
RUN corepack enable && corepack prepare pnpm@11.3.0 --activate
WORKDIR /app

# -----------------------------------------------------------------------------
# Stage 2: deps — install dependencies only (cached unless lockfiles change)
# -----------------------------------------------------------------------------
FROM base AS deps
# Avoid pnpm interactive prompts in non-TTY Docker builds.
ENV CI=true
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# -----------------------------------------------------------------------------
# Stage 3: builder — compile the Next.js app (needs output: "standalone")
# -----------------------------------------------------------------------------
FROM base AS builder
ENV CI=true
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm build

# -----------------------------------------------------------------------------
# Stage 4: runner — production image with only the standalone server + assets
# -----------------------------------------------------------------------------
FROM base AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
# Bind all interfaces so the container is reachable from the host.
ENV HOSTNAME=0.0.0.0

# Run as a non-root user (Next.js standalone convention).
RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
# Minimal Node server + traced production deps from `next build`.
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
# Static assets are not inside standalone; copy them beside the server.
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

CMD ["node", "server.js"]
