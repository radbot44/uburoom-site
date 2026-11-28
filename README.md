# uburoom.com static site

Zero-framework static site for `uburoom.com` built for Cloudflare Workers Static Assets using uburoom's shared tokens, bundled variable fonts (`Uburoom Sans` + `Inter`), `.appearance-toggle` switch, `.watch-panel-symbol` badges, theme-synced live captures (`public/assets/screenshots/*.webp`), and GitHub Releases asset wiring.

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

## Swap in captures from your own Plex library (optional)

Drop any `1360x900` dark/light WebP pairs into `public/assets/screenshots/`:

- `room-dark.webp` / `room-light.webp`
- `settings-dark.webp` / `settings-light.webp`
- `permissions-dark.webp` / `permissions-light.webp`

Note: `public/_headers` currently sets `Cache-Control: public, max-age=31536000, immutable` on `/assets/*`. If you swap screenshots in place under the same filenames after going live, scope `immutable` to `/assets/fonts/*` or use versioned filenames so browsers pick up the new images.
