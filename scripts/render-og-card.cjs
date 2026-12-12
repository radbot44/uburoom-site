'use strict';
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const publicDir = path.resolve(__dirname, '../public');
const outputPath = path.join(publicDir, 'assets/og-card.png');

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

const cardHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <link rel="stylesheet" href="/styles.css" />
    <style>
      html,
      body {
        margin: 0;
        width: 1200px;
        height: 630px;
        overflow: hidden;
        background:
          radial-gradient(760px 440px at 18% 12%, rgba(255, 153, 84, 0.08), transparent 65%),
          radial-gradient(640px 420px at 85% 88%, rgba(255, 113, 151, 0.06), transparent 65%),
          var(--background);
      }
      .og-card {
        position: relative;
        width: 1200px;
        height: 630px;
        display: flex;
        align-items: center;
        padding: 56px 53px 56px 52px;
        gap: 44px;
        box-sizing: border-box;
      }
      .og-copy {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
      }
      .og-brand {
        height: 36px;
        width: auto;
        display: block;
      }
      .og-title {
        margin: 26px 0 0;
        font-family: var(--font-heading);
        font-size: 46px;
        font-weight: 800;
        line-height: 1.08;
        letter-spacing: -0.025em;
        color: var(--text);
      }
      .og-subtitle {
        margin: 20px 0 0;
        font-family: var(--font-body);
        font-size: 19px;
        line-height: 1.48;
        color: var(--muted);
      }
      .og-chips {
        margin-top: 24px;
        display: flex;
        flex-wrap: wrap;
        gap: 9px;
      }
      .og-chips .source-chip {
        min-height: 34px;
        padding: 5px 13px;
        font-size: 14px;
        gap: 7px;
      }
      .og-footer {
        margin-top: 28px;
        font-family: var(--font-body);
        font-size: 15px;
        display: flex;
        align-items: center;
        gap: 10px;
        color: var(--muted);
      }
      .og-domain {
        color: var(--orange);
        font-weight: 600;
      }
      .og-preview {
        flex: none;
        width: 554px;
        height: 518px;
        border-radius: 16px;
        border: 1px solid var(--border);
        overflow: hidden;
        background: var(--card);
        box-shadow: 0 20px 48px rgba(0, 0, 0, 0.45);
      }
      .og-preview img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: left top;
        display: block;
      }
    </style>
  </head>
  <body>
    <svg xmlns="http://www.w3.org/2000/svg" hidden aria-hidden="true">
      <symbol id="icon-folder" viewBox="0 0 24 24" fill="currentColor" stroke="none" fill-rule="evenodd">
        <path d="M2.3 6.3 A2 2 0 0 1 4.3 4.3 H8.89 A1.3 1.3 0 0 1 9.89 4.77 L11.2 6.34 A1 1 0 0 0 11.97 6.7 H19.7 A2 2 0 0 1 21.69 8.47 A2 2 0 0 0 21 8.35 H3 A2 2 0 0 0 2.3 8.48 Z M4.2 9.8 H19.8 A1.9 1.9 0 0 1 21.7 11.7 V17.4 A2.6 2.6 0 0 1 19.1 20 H4.9 A2.6 2.6 0 0 1 2.3 17.4 V11.7 A1.9 1.9 0 0 1 4.2 9.8 Z" />
      </symbol>
    </svg>
    <main class="og-card">
      <section class="og-copy">
        <img class="og-brand" src="/assets/uburoom-wordmark-brand.svg" alt="uburoom" />
        <h1 class="og-title">Watch together from your own library</h1>
        <p class="og-subtitle">
          Self-hosted rooms for Plex, Jellyfin, local folders, and YouTube. Join in a browser or inside Discord.
        </p>
        <div class="og-chips">
          <span class="source-chip">
            <img src="/assets/plex-icon.png" width="16" height="16" alt="" />
            <span>Plex</span>
          </span>
          <span class="source-chip">
            <img src="/assets/jellyfin-icon.svg" width="16" height="16" alt="" />
            <span>Jellyfin</span>
          </span>
          <span class="source-chip">
            <svg viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-folder"></use></svg>
            <span>Local folders</span>
          </span>
          <span class="source-chip">
            <img src="/assets/youtube-icon.svg" width="16" height="16" alt="" />
            <span>YouTube</span>
          </span>
          <span class="source-chip">
            <span class="discord-badge" aria-hidden="true">
              <img src="/assets/discord-symbol-white.svg" width="12" height="9" alt="" />
            </span>
            <span>Discord</span>
          </span>
        </div>
        <div class="og-footer">
          <span class="og-domain">uburoom.com</span>
          <span aria-hidden="true">&middot;</span>
          <span>Free &amp; open source</span>
        </div>
      </section>
      <div class="og-preview">
        <img src="/assets/screenshots/room-dark.webp" alt="" />
      </div>
    </main>
  </body>
</html>`;

async function renderOgCard() {
  const { chromium } = require('playwright');
  const server = http.createServer((req, res) => {
    const reqPath = (req.url || '/').split('?')[0];
    if (reqPath === '/og-card.html') {
      res.writeHead(200, { 'Content-Type': MIME_TYPES['.html'] });
      res.end(cardHtml);
      return;
    }
    const filePath = path.resolve(publicDir, '.' + reqPath);
    if (!filePath.startsWith(publicDir + path.sep) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });

  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome' });
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
    await page.goto(`http://127.0.0.1:${port}/og-card.html`, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        Array.from(document.images).map(img =>
          img.complete ? img.decode().catch(() => {}) : new Promise(r => { img.onload = r; img.onerror = r; }),
        ),
      );
    });
    await page.screenshot({ path: outputPath, type: 'png' });
  } finally {
    await browser?.close();
    server.close();
  }
}

if (require.main === module) {
  renderOgCard().catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}

module.exports = { renderOgCard };
