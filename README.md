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

Use a sibling `uburoom` checkout with its dependencies installed, Playwright, Chrome, and FFmpeg on PATH. Pass browser-playable copies of the two public-domain Buster Keaton films (*The General* (1926) and *The High Sign* (1921)), their posters in the same order (e.g. Wikimedia Commons `File:The General (1926) - Movie Poster 2.png` and `File:The High Sign (1921) - Ad 1.jpg`), and optionally the time in seconds to capture from *The General* (default `680`).

```sh
node scripts/capture-room.cjs "/path/to/The General (1926).mp4" "/path/to/The High Sign (1921).mp4" "/path/to/general-poster.png" "/path/to/high-sign-poster.jpg" 680
```

The script creates a temporary local server and three accounts, then writes all six active captures to `public/assets/screenshots/`:

- `room-dark.webp` / `room-light.webp` (1360×900)
- `settings-dark.webp` / `settings-light.webp` (1360×900)
- `room-phone-dark.webp` / `room-phone-light.webp` (448×1070 phone previews cropped from the room captures)

To rebuild only the phone previews after replacing the room captures, run `node scripts/capture-room.cjs --phone-from-existing` with FFmpeg on PATH.

### Refresh the Open Graph preview card

After updating `public/assets/screenshots/room-dark.webp`, refresh the inset room preview in `public/assets/og-card.png` by fitting `room-dark.webp` to `554×518` (anchored top-left) with a `16px` rounded-rectangle mask and pasting it at `(593, 56)` using Pillow:

```python
from PIL import Image, ImageDraw, ImageOps
from pathlib import Path

assets = Path("public/assets")
card = Image.open(assets / "og-card.png").convert("RGB")
room = Image.open(assets / "screenshots/room-dark.webp")
size = (554, 518)
preview = ImageOps.fit(room, size, Image.Resampling.LANCZOS, centering=(0, 0))
mask = Image.new("L", size)
ImageDraw.Draw(mask).rounded_rectangle((0, 0, 553, 517), radius=16, fill=255)
card.paste(preview, (593, 56), mask)
card.save(assets / "og-card.png", optimize=True)
```

## Swap in existing captures

Drop any `1360x900` dark/light WebP pairs into `public/assets/screenshots/`:

- `room-dark.webp` / `room-light.webp`
- `settings-dark.webp` / `settings-light.webp`

Note: `public/_headers` scopes `immutable` caching to `/assets/fonts/*` and uses a shorter `max-age=3600, stale-while-revalidate=86400` policy for `/assets/screenshots/*` and `/assets/og-card.png`, so swapping screenshots in place updates cleanly.

## Release updates

The download tabs (`Windows installer`, `Portable ZIP`, `Docker`, and `Source`) automatically resolve asset links and version tags from the latest non-draft, non-prerelease GitHub Release on `radbot44/uburoom`. `/compose.yml` is served as a `302` redirect in `public/_redirects` to `https://github.com/radbot44/uburoom/releases/latest/download/compose.yml`, so `curl -fsSLO https://uburoom.com/compose.yml` always pulls the published release asset without updating a static copy in this repository.
