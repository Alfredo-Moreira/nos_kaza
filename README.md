# nos_kaza
Nôs Kaza is an interactive architectural visualization platform that showcases house plans through detailed floor layouts and immersive 3D models, allowing users to explore the home’s design, structure, and living spaces.

## Where things live

- `docs/designs/<id>/`: each house design's spec (one design per folder). Conventions and stages: `docs/designs/README.md`.
- `docs/research/`: background research shared by every design.
- `src/data/designs/`: generated from the spec by `npm run spec` (one JSON per design plus `index.json`); never hand-edited.
- `src/`: the website (landing page, 3D viewer, 2D floor plans). `npm run dev` to work on it, `npm test` and `npm run build` to check it.

## Deploying to the homelab NAS

The site runs on the homelab NAS (UGREEN DH4300 Plus, arm64) as a static site behind Zoraxy and the Cloudflare Tunnel, the same way as the `home-lab` repo. Everything is in `deploy/homelab/`.

1. Once: `cp deploy/homelab/.env.example deploy/homelab/.env` (it only names the private registry).
2. On a machine on the home network: `deploy/homelab/build-and-push.sh`. It validates and exports the designs, builds the image for amd64 and arm64, pushes it, and updates the compose file's image tag. Bump `deploy/homelab/VERSION` for a new release.
3. Paste `deploy/homelab/docker-compose.homelab.yml` into the UGOS Docker UI.
4. Once: in Zoraxy, route the site's hostname to `http://nos-kaza:8080` (upstream health check `/healthz`), and add that public hostname to the Cloudflare Tunnel, pointing at Zoraxy.

The container is read-only, has no capabilities, joins only `internal_public_apps`, and publishes no ports. The site sends `noindex` so search engines skip the house plans.

