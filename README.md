# uburoom.com static site

Zero-framework static site for `uburoom.com` built for Cloudflare Workers Static Assets using uburoom's shared tokens, bundled variable fonts (`Uburoom Sans` + `DM Sans`), `.appearance-toggle` switch, `.watch-panel-symbol` badges, theme-synced live captures (`public/assets/screenshots/*.webp`), and GitHub Releases asset wiring.

## Local development

```sh
npm install
npm run dev
```

This runs Wrangler locally at `http://127.0.0.1:8787`, serving `public/` with `public/404.html` and `public/_headers`.

## Validate and deploy

Dry-run the Cloudflare Workers bundle locally (no upload):

```sh
npm run deploy:dry-run
```

Deploy directly with Wrangler:

```sh
npx wrangler login
npm run deploy
```

Alternatively, connect the GitHub repository to **Cloudflare Workers & Pages -> Create -> Workers -> Import a repository** with:

- **Build command:** *(leave empty)*
- **Deploy command:** `npx wrangler deploy`
- **Root directory:** `/`

## Custom domain

Attach `uburoom.com` (and optionally `www.uburoom.com`) either in **Cloudflare Dashboard -> Workers & Pages -> `uburoom-site` -> Settings -> Domains & Routes -> Add -> Custom domain**, or by uncommenting the `routes` block in `wrangler.jsonc`.

## Refresh the room screenshot

Use a sibling `uburoom` checkout with its dependencies installed, Playwright, Chrome, and FFmpeg on PATH. Pass browser-playable copies of the two films, their posters in the same order, and optionally the time in seconds to capture from *The General* (default 680).

```sh
node scripts/capture-room.cjs "/path/to/The General.mp4" "/path/to/The High Sign.mp4" "/path/to/general-poster.png" "/path/to/high-sign-poster.png" 680
```

The script creates a temporary local server and three accounts. It writes dark and light 1360×900 room and Player settings captures and phone previews to `public/assets/screenshots/`. To rebuild the phone previews after replacing the room captures, run `node scripts/capture-room.cjs --phone-from-existing` with FFmpeg on PATH.

## Swap in existing captures

Drop any `1360x900` dark/light WebP pairs into `public/assets/screenshots/`:

- `room-dark.webp` / `room-light.webp`
- `settings-dark.webp` / `settings-light.webp`

Note: `public/_headers` scopes `immutable` caching to `/assets/fonts/*` and uses a shorter `max-age=3600, stale-while-revalidate=86400` policy for `/assets/screenshots/*` and `/assets/og-card.png`, so swapping screenshots in place updates cleanly.
