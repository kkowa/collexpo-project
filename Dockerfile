# Builds the website image. See "Deploy to a VPS with Docker" in README.md.
# The database runs in its own container, set up by compose.production.yaml.

FROM node:24-slim AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Next.js writes this key into the browser code, so it's needed at build time.
# It's public. Never pass CLERK_SECRET_KEY as a build argument.
ARG NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
RUN test -n "$NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY" \
  || (echo "Pass --build-arg NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=..." && exit 1)

# src/db/index.ts needs a DATABASE_URL to load, but the build never connects.
RUN DATABASE_URL=postgresql://build:build@127.0.0.1:5432/build \
  BUILD_STANDALONE=1 NEXT_TELEMETRY_DISABLED=1 npm run build

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000

COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public

USER node
EXPOSE 3000
CMD ["node", "server.js"]
