# Image Docker de Galu CMS (administration)
# Construire :  docker build -t galu-cms .
FROM node:22-alpine AS base
RUN apk add --no-cache libc6-compat && corepack enable

FROM base AS builder
WORKDIR /repo
COPY . .
RUN pnpm install --frozen-lockfile
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm --filter @galu-cms/admin build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 galu \
  && mkdir -p /data /app/media /app/apps/admin/.next && chown -R galu:nodejs /data /app
COPY --from=builder --chown=galu:nodejs /repo/apps/admin/.next/standalone ./
COPY --from=builder --chown=galu:nodejs /repo/apps/admin/.next/static ./apps/admin/.next/static
COPY --from=builder --chown=galu:nodejs /repo/apps/admin/public ./apps/admin/public
USER galu
EXPOSE 3000
VOLUME ["/data"]
CMD ["sh", "-c", "HOSTNAME=0.0.0.0 node apps/admin/server.js"]
