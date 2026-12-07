# @openric/capture

A pure-browser data-entry tool for any server that implements the **[OpenRiC](https://openric.org)** Viewing + Write API (`/api/ric/v1/*`). You supply a server URL and an API key; the app POSTs captured entities straight to that server. No backend. No Heratio assumptions.

Live demo: **[capture.openric.org](https://capture.openric.org)**
Sibling project: **[@openric/viewer](https://github.com/openric/viewer)**

## What it does

- Create **Records**, **Agents**, **Repositories**, **Functions**, **Places**, **Rules**, **Activities**, **Instantiations**, and **Relations** (nine forms) against any OpenRiC-conformant server. It follows the write API of spec v0.61 as the reference service at ric.theahg.co.za serves it; the dual-read below keeps servers from spec v0.37 onwards working.
- Pull the taxonomy (type pickers) live from `/api/ric/v1/vocabulary/{taxonomy}`, so form options always match whatever taxonomy the server actually publishes.
- Remember the server URL in `localStorage`; keep the API key for the browser session only (`sessionStorage`). The key is sent nowhere except the server you configured, and only over HTTPS (plain `http://` is accepted for `localhost` while developing).

## Keeping your key safe

`sessionStorage` is not a vault: any script running on the page can read it. Capture loads only its own page and the shared OpenRiC style and script from openric.org. Even so, use a key only with a server you trust, ask for a key limited to the `write` scope with an expiry date, and press **Forget key** when you are done. The page shows the host your key goes to before anything is sent. If a two-step attach (upload, then link) stops halfway, the page tells you which Instantiation was created so you can link it by hand.
- Log the last 20 captures in `localStorage` so you can verify and navigate.

## Dual-read across spec versions

Capture is **namespace-agnostic by design**: forms POST native DB-column field names (`name`, `title`, `start_date`, etc.), not JSON-LD CURIEs. On *load-for-editing* the `loadForEditing` helper strips every `@*` and `xxx:yyy` key from server responses, reading only the native columns. This means Capture works unchanged against:

- **Pre-spec-v0.37 servers** that emit `rico:heldBy` / `rico:hasInstantiation` / `rico:Production`
- **Spec-v0.37+ servers** that emit `rico:hasOrHadHolder` / `rico:hasOrHadInstantiation` / `rico:Activity` + `rico:hasActivityType`
- **Servers using the `openricx:` extension namespace** for description / contact / DateRange / etc.

The tile help text reflects spec v0.37 framing (Mechanism is a canonical Agent subclass; Repository / Function are API surfaces with documented canonical mappings; Activity uses `hasActivityType` IRIs).

## Why standalone

OpenRiC is implementation-neutral. The viewer was extracted from Heratio to prove that any OpenRiC-conformant server can drive it; this tool is the mirror of that story on the capture side. Heratio, the GLAM platform from the same maintainers, has its own capture screens at `heratio.theahg.co.za/ric-capture`; this is *not* that.

## Run locally

Zero build step. Open `docs/index.html` in a browser, or:

```bash
python3 -m http.server -d docs 8000
# http://localhost:8000
```

Tests (no install needed): `node --test tests/`. They run on every push.

## Deploy

GitHub Pages serves `docs/` on the `main` branch. Custom domain via `docs/CNAME`.

## Licence

AGPL-3.0-or-later.
