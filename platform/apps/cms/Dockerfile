# CMS + admin portal. Build from the platform/ directory:
#   docker build -f apps/cms/Dockerfile -t lamaison-cms .
# The container applies committed migrations, then serves on :3000.
# It keeps the full workspace install because `payload migrate` needs the Payload CLI and TypeScript config at runtime.
FROM node:22-alpine
RUN apk add --no-cache libc6-compat && corepack enable
WORKDIR /repo
ENV NEXT_TELEMETRY_DISABLED=1

COPY . .
RUN pnpm install --frozen-lockfile --filter cms...

# Building only compiles; it needs no database. Lower the heap cap if the build host has less RAM.
ARG BUILD_MAX_OLD_SPACE=3072
RUN cd apps/cms && NODE_OPTIONS="--no-deprecation --max-old-space-size=${BUILD_MAX_OLD_SPACE}" pnpm exec next build

WORKDIR /repo/apps/cms
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0
EXPOSE 3000
# Coolify waits for this before it sends traffic to a new container, so a deploy has no downtime. Migrations run first, hence the long start period.
HEALTHCHECK --interval=30s --timeout=10s --start-period=180s --retries=3 CMD wget -q --spider http://127.0.0.1:3000/api/access || exit 1
# Uploads go to the S3 bucket when S3_BUCKET is set; without it they land in apps/cms/media (mount a volume there).
CMD ["sh", "-c", "pnpm migrate:clear-dev-push && pnpm migrate && exec pnpm start"]
