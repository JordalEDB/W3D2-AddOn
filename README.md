# W3D2 Add-On

Web add-on for the Web3D viewer (TreDeSpace). It runs as an External app inside the viewer (panel / dialog) or in a tab the viewer opens, and drives the viewer through `src/utils/tredespace-client.ts` (postMessage API, protocol 1).

UI: React 19 + `@tredespace/ui` (the Web3D widget library, `libs/tredespace-ui-*.tgz`) + Tailwind CSS v4. The add-on uses the Web3D theme and follows it live: it asks the viewer for its theme on every `app.ready` and listens for `theme.changed`.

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

## Structure

- `src/utils/tredespace-client.ts` — viewer client, copied unchanged from the viewer repo
- `src/utils/viewer.ts` — finds the viewer (parent or opener) and creates the shared client
- `src/state/<domain>/*.state.ts` + `*.actions.ts` — the library's state pattern (components never call `set()`)
- `src/hotkeys/bindings.ts` — every shortcut, in one table
- `src/components/` — UI built only from `@tredespace/ui` widgets and palette tokens (no hex, no `dark:`)
- `src/version.ts` — Build Stamp (bump on every change)

Updating the widget library: put the new `.tgz` in `libs/` and `npm i ./libs/tredespace-ui-<version>.tgz`.
