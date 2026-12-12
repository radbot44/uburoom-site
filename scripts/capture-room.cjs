// Run with a sibling uburoom checkout, Playwright Chromium, FFmpeg and two local film files.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { tmpdir } = require('node:os');
const { randomUUID } = require('node:crypto');

const films = [
  { title: 'The General', year: 1926, file: process.argv[2], poster: process.argv[4] },
  { title: 'The High Sign', year: 1921, file: process.argv[3], poster: process.argv[5] },
];
const captureTime = Number(process.argv[6] || 680);
const output = path.resolve(__dirname, '../public/assets/screenshots');

async function capture() {
  const { chromium } = require('playwright');
  const { createApp } = require('../../uburoom/server/app');
  const { createCertificate } = require('../../uburoom/server/local-tls');
  const { validateSources } = require('../../uburoom/server/sources');
  const { findOnPath } = require('../../uburoom/server/media-tools');
  for (const { file, poster } of films) {
    fs.accessSync(file);
    fs.accessSync(poster);
  }
  const scratch = fs.mkdtempSync(path.join(tmpdir(), 'uburoom-room-capture-'));
  const folder = path.join(scratch, 'films');
  fs.mkdirSync(folder);
  let app;
  let browser;
  let host;
  try {
    for (const film of films) {
      const base = path.join(folder, film.title + ' (' + film.year + ')');
      const dest = base + path.extname(film.file);
      try {
        fs.linkSync(film.file, dest);
      } catch (error) {
        if (error.code !== 'EXDEV') throw error;
        fs.copyFileSync(film.file, dest);
      }
      execFileSync('ffmpeg', ['-loglevel', 'error', '-i', film.poster,
        '-frames:v', '1', '-vf', 'scale=500:-2', base + '-poster.png']);
    }
    const { certPem, keyPem } = createCertificate();
    const config = {
      publicUrl: 'https://localhost',
      accessPolicy: { accounts: true, publicWeb: true, discordServer: false, sourceMembers: [], password: false },
      ffmpegPath: findOnPath('ffmpeg'), ffprobePath: findOnPath('ffprobe'),
      sources: validateSources([{ id: 'local', type: 'folders', libraries: [
        { id: 'film', name: 'Movies', paths: [folder], parse_names: true, type: 'movies' }
      ] }], { dataDirectory: scratch }),
    };
    app = createApp(config, { tls: { cert: certPem, key: keyPem } });
    await new Promise(resolve => app.server.listen(0, '127.0.0.1', resolve));
    config.publicUrl += ':' + app.server.address().port;
    browser = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
    const pages = [];
    let owner;
    for (const name of ['igor', 'pluto', 'verne']) {
      const password = randomUUID();
      if (!owner) owner = await app.localAccounts.createFirst({ username: name, name, password });
      else {
        const account = app.localAccounts.create({ username: name, name, actor: owner.userId });
        await app.localAccounts.setPassword(account.link.token, password);
      }
      const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1360, height: 900 } });
      page.on('pageerror', error => console.error(name, error.message));
      page.setDefaultTimeout(18000);
      if (!host) host = page;
      pages.push(page);
      const login = await page.request.post(config.publicUrl + '/api/local-accounts/sign-in', {
        headers: { Origin: config.publicUrl }, data: { username: name, password },
      });
      if (!login.ok()) throw new Error('Fixture sign-in failed: ' + login.status());
      await page.goto(config.publicUrl);
      await page.locator('#identity-name').filter({ hasText: name }).waitFor();
    }
    [host] = pages;
    await host.locator('#lobby-create:visible, #create:visible').first().click();
    await host.locator('#room-name').fill('Friday night');
    await host.locator('#room-create').click();
    for (const page of pages.slice(1)) {
      await page.locator('#lobby-join').click();
    }
    await host.locator('#room-participants').getByText('verne', { exact: true }).waitFor();
    await host.locator('.library-home-card[data-section="film"]').click();
    for (const film of films) {
      console.log('Queueing ' + film.title);
      await host.locator('.library-tile .library-title').filter({ hasText: film.title }).click();
      await host.locator('.library-detail-actions .library-queue-add').click();
      const item = host.locator('#queue-panel').getByText(film.title, { exact: true }).first();
      const join = host.locator('#lobby-join:visible').first();
      await item.or(join).first().waitFor();
      if (await join.isVisible()) {
        await join.click();
        await item.waitFor();
        await host.locator('.library-home-card[data-section="film"]').click();
        continue;
      }
      await host.locator('#library-back').click();
    }
    await host.bringToFront();
    const play = host.locator('#player-play');
    if (await play.getAttribute('aria-label') === 'Pause') {
      await host.evaluate(() => execute({ action: 'media.pause' }));
    }
    await host.evaluate(seconds => execute({ action: 'media.seek.absolute', args: { seconds } }), captureTime);
    await host.waitForFunction(seconds => {
      const video = document.querySelector('#video');
      return video.paused && !video.seeking && video.readyState >= 2 && Math.abs(video.currentTime - seconds) < 0.1;
    }, captureTime);
    await host.getByText('Playing The General', { exact: true }).waitFor({ state: 'hidden' });
    await host.mouse.move(2, 2);
    const session = await host.context().newCDPSession(host);
    const shots = [];
    for (const theme of ['dark', 'light']) {
      if (await host.locator('html').getAttribute('data-theme') !== theme) {
        if (!await host.locator('#theme-toggle').isVisible()) {
          await host.locator('#identity').click();
          await host.locator('#theme-toggle').click();
          await host.locator('#account-close').click();
        } else {
          await host.locator('#theme-toggle').click();
        }
        await host.mouse.move(2, 2);
      }
      await host.evaluate(() => document.fonts.ready);
      await host.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await host.waitForFunction(() => getComputedStyle(document.querySelector('.player-chrome')).opacity === '1');
      console.log(theme + ' at ' + await host.locator('#time').innerText());
      const { data } = await session.send('Page.captureScreenshot', { format: 'webp', quality: 94 });
      shots.push(['room-' + theme, Buffer.from(data, 'base64')]);
      await host.locator('#tracks-open').click();
      await host.getByText('More settings', { exact: true }).click();
      await host.locator('#tracks-dialog').waitFor();
      await host.mouse.move(2, 2);
      const settings = await session.send('Page.captureScreenshot', { format: 'webp', quality: 94 });
      shots.push(['settings-' + theme, Buffer.from(settings.data, 'base64')]);
      await host.locator('#tracks-close').click();
    }
    for (const [name, bytes] of shots) fs.writeFileSync(path.join(output, name + '.webp'), bytes);
  } catch (error) {
    if (host) console.error((await host.locator('body').innerText()).slice(0, 2500));
    throw error;
  } finally {
    await browser?.close();
    await app?.close();
    fs.rmSync(scratch, { recursive: true, force: true });
  }
}
// Stack the player above the room and queue from the same 1360 x 900 capture.
function cropPhonePreviews() {
  const layout = '[0:v]crop=876:504:12:84,scale=448:258[player];' +
    '[0:v]crop=448:812:904:84[room];[player][room]vstack';
  for (const theme of ['dark', 'light']) {
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', path.join(output, 'room-' + theme + '.webp'),
      '-filter_complex', layout, '-frames:v', '1', '-quality', '94', path.join(output, 'room-phone-' + theme + '.webp')]);
  }
}

const { renderOgCard } = require('./render-og-card.cjs');

if (process.argv[2] === '--phone-from-existing') cropPhonePreviews();
else capture().then(cropPhonePreviews).then(renderOgCard).catch(error => { console.error(error); process.exitCode = 1; });
