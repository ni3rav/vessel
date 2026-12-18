# Build from repository root context:
#   docker build -f apps/worker/Dockerfile -t vessel-worker:latest .

# ─── Stage 1: Builder ─────────────────────────────────────────────────────────
FROM node:22-alpine AS builder

WORKDIR /repo

RUN corepack enable

# Copy workspace manifests first for better layer caching
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/worker/package.json apps/worker/package.json
COPY packages/r2/package.json packages/r2/package.json

# Install only dependencies needed by worker and its workspace deps
RUN pnpm install --frozen-lockfile --filter @vessel/worker...

# Exact varlock version from the installed package. Its package.json is not a
# package export, so read the file directly instead of require().
RUN mkdir -p /prod \
  && node -e 'const fs=require("fs"); const version=JSON.parse(fs.readFileSync("/repo/apps/worker/node_modules/varlock/package.json","utf8")).version; fs.writeFileSync("/prod/varlock-version", version);'

# Copy sources and build worker (build script also builds @vessel/r2)
COPY apps/worker apps/worker
COPY packages/r2 packages/r2

# Typecheck and then bundle worker into a single runtime file
RUN pnpm --filter @vessel/r2 build
RUN pnpm --filter @vessel/worker exec tsc --noEmit
RUN pnpm dlx esbuild apps/worker/src/index.ts \
  --bundle \
  --platform=node \
  --target=node22 \
  --format=cjs \
  --minify \
  --outfile=/prod/dist/index.js


# ─── Stage 2: Runner ──────────────────────────────────────────────────────────
FROM node:22-alpine AS runner

# Install ffmpeg (includes ffprobe)
RUN apk add --no-cache ffmpeg

# Create a non-root user for Azure Container Apps security
RUN addgroup -S worker && adduser -S worker -G worker

# Create data directories and set ownership
RUN mkdir -p /data/output /data/temp && chown -R worker:worker /data

WORKDIR /app

# Bundled worker, schema, and the varlock CLI that validates injected env at boot.
# Azure Container Apps injects secrets into the environment; no .env file is copied.
COPY --from=builder /prod/dist ./dist
COPY --from=builder /repo/apps/worker/.env.schema ./.env.schema
COPY --from=builder /prod/varlock-version /tmp/varlock-version
RUN npm install -g "varlock@$(tr -d '\n' < /tmp/varlock-version)" \
  && rm /tmp/varlock-version \
  && chown worker:worker ./.env.schema

# Switch to non-root user
USER worker

# Environment variable defaults (override at runtime)
ENV OUTPUT_DIR=/data/output \
    TEMP_DIR=/data/temp \
    FFMPEG_PATH=ffmpeg \
    FFPROBE_PATH=ffprobe \
    HLS_SEGMENT_DURATION=6 \
    LOG_LEVEL=info \
    NODE_ENV=production

# Validate .env.schema, then run one Service Bus message. Child exit 0/1 is forwarded.
ENTRYPOINT ["varlock", "run", "--", "node", "dist/index.js"]
