FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/shared-types/package.json packages/shared-types/
COPY packages/game-core/package.json packages/game-core/
COPY apps/game-server/package.json apps/game-server/

RUN npm ci --ignore-scripts

COPY packages/shared-types packages/shared-types
COPY packages/game-core packages/game-core
COPY apps/game-server apps/game-server

RUN npm run build --workspace=@moon-paati/shared-types \
 && npm run build --workspace=@moon-paati/game-core \
 && npm run build --workspace=@moon-paati/game-server

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=4001

COPY --from=builder /app/package.json /app/package-lock.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages/shared-types ./packages/shared-types
COPY --from=builder /app/packages/game-core ./packages/game-core
COPY --from=builder /app/apps/game-server ./apps/game-server

RUN mkdir -p /data
ENV CITY_STORE_PATH=/data/city_activities.json

EXPOSE 4001
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD wget -qO- http://127.0.0.1:${PORT}/health || exit 1

CMD ["node", "apps/game-server/dist/index.js"]
