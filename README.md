# nos_kaza
Nôs Kaza is an interactive architectural visualization platform that showcases house plans through detailed floor layouts and immersive 3D models, allowing users to explore the home’s design, structure, and living spaces.

## Where things live

- `docs/designs/<id>/`: each house design's spec (one design per folder). Conventions and stages: `docs/designs/README.md`.
- `docs/research/`: background research shared by every design.
- `src/data/designs/`: generated from the spec by `npm run spec` (one JSON per design plus `index.json`); never hand-edited.
- `src/`: the website (landing page, 3D viewer, 2D floor plans). `npm run dev` to work on it, `npm test` and `npm run build` to check it.
