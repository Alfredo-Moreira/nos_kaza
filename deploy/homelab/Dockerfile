# syntax=docker/dockerfile:1
# The Nôs Kaza site for the homelab NAS: the static build, served by unprivileged nginx.
# Built for linux/amd64 and linux/arm64 by deploy/homelab/build-and-push.sh, from the repo root:
#   docker buildx build -f deploy/homelab/Dockerfile --platform linux/amd64,linux/arm64 .
#
# - The site is built once, on the build machine's own platform (no emulation): the output is
#   plain HTML, JS and CSS, the same for every architecture. `npm run build` typechecks first.
# - The designs ship as exported in src/data/designs/ (build-and-push.sh re-exports them first).
# - No settings, secrets or volumes. The runtime runs as a non-root user on port 8080 and needs
#   only /tmp writable (a tmpfs in the compose file), so its filesystem can be read-only.

FROM --platform=$BUILDPLATFORM node:24-alpine AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.28-alpine
COPY deploy/homelab/nginx.conf /etc/nginx/conf.d/default.conf
COPY deploy/homelab/VERSION /usr/share/nginx/VERSION
COPY --from=build /src/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
