#!/usr/bin/env bash
# Build the Nôs Kaza site image for linux/amd64 and linux/arm64, push it to the private registry,
# then point docker-compose.homelab.yml at the new tag. The same flow as the home-lab repo's
# scripts/build-and-push.sh.
#
#   deploy/homelab/build-and-push.sh [tag]     (tag defaults to deploy/homelab/VERSION)
#
# Then paste deploy/homelab/docker-compose.homelab.yml into the UGOS Docker UI.
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "${HERE}/../.." && pwd)"
ENV_FILE="${HERE}/.env"
COMPOSE_FILE="${HERE}/docker-compose.homelab.yml"
IMAGE_NAME="nos-kaza"
SCRIPTS="${ROOT}/.claude/skills/build-house/scripts"

# Read one KEY=value from .env without executing the file.
env_value() {
  grep -E "^${1}=" "${ENV_FILE}" 2>/dev/null | tail -n 1 | cut -d= -f2- || true
}

fail() {
  echo "error: $*" >&2
  exit 1
}

echo "==> Checking ${ENV_FILE}"
[ -f "${ENV_FILE}" ] || fail "${ENV_FILE} not found. Copy .env.example to .env and fill it in."
REGISTRY="$(env_value REGISTRY)"
[[ "${REGISTRY}" =~ ^[A-Za-z0-9.-]+:[0-9]+$ ]] \
  || fail "set REGISTRY=host:port in .env (e.g. REGISTRY=192.168.4.29:5000)"

# The image ships src/data/designs/ as it is now: make sure it matches the spec.
echo "==> Validating and exporting the designs"
python3 "${SCRIPTS}/validate_spec.py" "${ROOT}" >/dev/null \
  || fail "the spec has errors: run python3 ${SCRIPTS}/validate_spec.py . and fix them first"
python3 "${SCRIPTS}/export_spec.py" "${ROOT}" >/dev/null
if ! git -C "${ROOT}" diff --quiet -- src/data/designs; then
  echo "warning: the export changed src/data/designs/ (deploying it as exported; commit it)" >&2
fi

VERSION="$(tr -d '[:space:]' < "${HERE}/VERSION")"
TAG="${1:-${VERSION}}"
IMAGE="${REGISTRY}/${IMAGE_NAME}"

echo "==> Setting up a multi-platform builder"
# The registry speaks plain HTTP on the LAN: tell BuildKit, for this registry only.
BUILDKITD_CONFIG="$(mktemp)"
trap 'rm -f "${BUILDKITD_CONFIG}"' EXIT
printf '[registry."%s"]\n  http = true\n  insecure = true\n' "${REGISTRY}" > "${BUILDKITD_CONFIG}"
docker buildx inspect nos-kaza-homelab-builder &>/dev/null \
  && docker buildx rm nos-kaza-homelab-builder
docker buildx create --name nos-kaza-homelab-builder --config "${BUILDKITD_CONFIG}" --use >/dev/null

echo "==> Building ${IMAGE}:${TAG} (linux/amd64, linux/arm64)"
docker buildx build \
  --platform linux/amd64,linux/arm64 \
  --file "${HERE}/Dockerfile" \
  --push \
  -t "${IMAGE}:${TAG}" \
  -t "${IMAGE}:latest" \
  "${ROOT}"

echo "==> Pointing docker-compose.homelab.yml at ${TAG}"
# Matches any registry, so changing REGISTRY in .env also moves the compose file.
tmp="$(mktemp)"
sed -E "s|^( *image: *)[^ ]+/${IMAGE_NAME}:[^ ]+|\\1${IMAGE}:${TAG}|" "${COMPOSE_FILE}" > "${tmp}"
mv "${tmp}" "${COMPOSE_FILE}"

echo "==> Done. Paste deploy/homelab/docker-compose.homelab.yml into the UGOS Docker UI."
