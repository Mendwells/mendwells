# syntax=docker/dockerfile:1
# One Dockerfile for every service. Build context = repository root:
#   docker build -f docker/service.Dockerfile --build-arg SERVICE=repair -t mendwell-repair .

FROM node:24-alpine AS base
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
RUN corepack enable
WORKDIR /repo

# ---- build: install + compile the service and the packages it depends on ----
FROM base AS build
ARG SERVICE
COPY . .
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile --filter "@mendwell/${SERVICE}..."
# "..." builds dependencies (contracts, service-kit) first, then the service
RUN pnpm --filter "@mendwell/${SERVICE}..." build
# Self-contained production bundle: package.json + prod node_modules + dist
RUN pnpm --filter "@mendwell/${SERVICE}" deploy --prod --legacy /out

# ---- runtime ----
FROM node:24-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /out ./
USER node
EXPOSE 3000
CMD ["node", "dist/index.js"]
