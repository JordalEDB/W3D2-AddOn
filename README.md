# W3D2 Add-On

Web add-on for the Web3D viewer (TreDeSpace). It runs as an External app inside the viewer (panel / dialog) or in a tab the viewer opens, and drives the viewer through `src/utils/tredespace-client.ts` (postMessage API, protocol 1).

## Develop

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # output in dist/
```

Register the dev URL (`http://localhost:5173/`) as an External app in a local web-3d-tds (`http://localhost:2080`).

## Deploy

Every push to `main` builds and publishes to GitHub Pages (`.github/workflows/deploy.yml`).
One-time setup: repo Settings → Pages → Source: **GitHub Actions**.

In Web3D, add the Pages URL as an External app (Settings → External) so the viewer accepts messages from `https://jordaledb.github.io`.

## Files

- `src/utils/tredespace-client.ts` — viewer client, copied unchanged from the viewer repo
- `src/utils/viewer.ts` — finds the viewer (parent or opener) and creates the shared client
- `src/version.ts` — Build Stamp (bump on every change)
