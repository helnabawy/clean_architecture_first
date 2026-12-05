# La Maison public site. Build from the platform/ directory:
#   docker build -f apps/landing/Dockerfile --build-arg CMS_URL=... --build-arg CMS_API_KEY=... -t lamaison-landing .
# The build bakes APP_ENV and the CMS host into the image; the CMS does not have to be running.
FROM node:22-alpine AS build
RUN apk add --no-cache libc6-compat && corepack enable
WORKDIR /repo
ENV NEXT_TELEMETRY_DISABLED=1 NEXT_OUTPUT=standalone

COPY . .
# The landing type-checks against apps/cms/src/payload-types.ts, so the CMS packages must be installed too.
RUN pnpm install --frozen-lockfile --filter landing... --filter cms

ARG CMS_URL
ARG CMS_API_KEY
ARG APP_ENV=production
ENV CMS_URL=$CMS_URL CMS_API_KEY=$CMS_API_KEY APP_ENV=$APP_ENV
RUN pnpm --filter landing build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3001 HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /repo/apps/landing/.next/standalone ./
COPY --from=build --chown=node:node /repo/apps/landing/.next/static ./apps/landing/.next/static
COPY --from=build --chown=node:node /repo/apps/landing/public ./apps/landing/public
USER node
EXPOSE 3001
# Coolify waits for this before it sends traffic to a new container, so a deploy has no downtime.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 CMD wget -q --spider http://127.0.0.1:3001/api/health || exit 1
CMD ["node", "apps/landing/server.js"]
