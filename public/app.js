'use strict';
(() => {
  const root = document.documentElement;
  const APPEARANCE_KEY = 'uburoom.appearance';
  const RELEASES_URL = 'https://github.com/radbot44/uburoom/releases/latest';
  const WORDMARK_SVG = "<?xml version='1.0' encoding='UTF-8'?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"944.16\" height=\"293.50610000000006\" viewBox=\"66.5 500.0 944.16 293.50610000000006\">\n  <title>uburoom wordmark \u2014 brand colors</title>\n  <desc>uburoom wordmark using the slate brand palette: ubu in orange #FF9954, room in off-white #F8F7F4, and the oo underline in pink #FF7197.</desc>\n\n  <path id=\"letter-u-first\" fill=\"#FF9954\" fill-rule=\"evenodd\" d=\"M 90.5 571.5 H 131.5 V 629.2 C 131.5 649.6 135.4 660.2 150.6 660.2 C 163.3 660.2 169.5 650.3 169.5 630.4 V 571.5 H 211.5 V 696.5 H 169.5 V 682.8 C 160.3 694.1 148.0 700.4 133.0 700.4 C 104.7 700.4 90.5 681.8 90.5 651.2 Z\"/>\n  <path id=\"letter-b\" fill=\"#FF9954\" fill-rule=\"evenodd\" d=\"M 220.5 524 H 261.5 V 584.9 C 270.5 574.0 283.7 568.4 299.1 568.4 C 333.5 568.4 359.4 597.0 359.4 634.9 C 359.4 673.4 334.0 700.5 299.1 700.5 C 283.3 700.5 270.2 694.6 261.5 683.7 V 696.5 H 220.5 Z M 317.8 633.45 A 28.05 27.85 0 1 0 261.7 633.45 A 28.05 27.85 0 1 0 317.8 633.45 Z\"/>\n  <path id=\"letter-u-second\" fill=\"#FF9954\" fill-rule=\"evenodd\" d=\"M 90.5 571.5 H 131.5 V 629.2 C 131.5 649.6 135.4 660.2 150.6 660.2 C 163.3 660.2 169.5 650.3 169.5 630.4 V 571.5 H 211.5 V 696.5 H 169.5 V 682.8 C 160.3 694.1 148.0 700.4 133.0 700.4 C 104.7 700.4 90.5 681.8 90.5 651.2 Z\" transform=\"translate(264.9600 0)\"/>\n  <path id=\"letter-r\" fill=\"#F8F7F4\" fill-rule=\"evenodd\" d=\"M 496.5 571.5 H 537.5 V 587.8 C 546.0 575.0 557.7 568.5 572.5 568.5 V 608.5 C 558.7 608.5 548.0 611.3 542.5 620.1 C 538.8 626.0 538.5 634.1 538.5 646.5 V 696.5 H 496.5 Z\" transform=\"translate(-9.5400 0)\"/>\n  <circle id=\"letter-o-first\" cx=\"618.4600\" cy=\"634.4500\" r=\"48.3813\" fill=\"none\" stroke=\"#F8F7F4\" stroke-width=\"35.3374\"/><circle id=\"letter-o-second\" cx=\"737.3500\" cy=\"634.4500\" r=\"48.3813\" fill=\"none\" stroke=\"#F8F7F4\" stroke-width=\"35.3374\"/><path id=\"letter-m\" fill=\"#F8F7F4\" fill-rule=\"evenodd\" d=\"M 823.5 696.5 V 571.5 H 862.5 V 584.9 C 870.5 573.2 881.5 567.6 894.6 567.6 C 910.9 567.6 922.9 574.5 930.4 587.9 C 938.7 575.0 951.9 567.6 967.3 567.6 C 995.1 567.6 1010.7 586.5 1010.7 619.1 V 696.5 H 968.5 V 634.3 C 968.5 615.0 963.3 606.1 953.1 606.1 C 942.8 606.1 937.5 615.0 937.5 634.3 V 696.5 H 896.5 V 635.0 C 896.5 615.6 891.9 606.4 880.2 606.4 C 868.6 606.4 864.5 616.6 864.5 635.0 V 696.5 Z\" transform=\"translate(-24.0400 0)\"/>\n\n  <line x1=\"601.9475\" x2=\"753.8625\" y1=\"743.0031\" y2=\"743.0031\" stroke=\"#FF7197\" stroke-width=\"53.0061\" stroke-linecap=\"butt\"/>\n</svg>";
  const SCREENSHOTS = {
    'room-dark': '/assets/screenshots/room-dark.webp',
    'room-light': '/assets/screenshots/room-light.webp',
    'settings-dark': '/assets/screenshots/settings-dark.webp',
    'settings-light': '/assets/screenshots/settings-light.webp',
  };
  const SCREENSHOT_ALT = {
    room: 'Igor, Pluto, and Verne watch The General in the Friday night room, with The High Sign next in the queue',
    settings: 'Player settings for The General, with HDR, audio, sync correction, and local file playback controls',
  };
  const SOURCE_COMMANDS = {
    windows: [
      'git clone --branch {tag} https://github.com/radbot44/uburoom.git',
      'cd uburoom',
      '.\\install-uburoom.bat',
      '.\\run-uburoom.bat',
    ].join('\n'),
    unix: [
      'git clone --branch {tag} https://github.com/radbot44/uburoom.git',
      'cd uburoom',
      'npm ci',
      'npm start',
    ].join('\n'),
  };
  const DEFAULT_DOCKER_VERSION = '0.11.0';
  const DEFAULT_COMPOSE_URL =
    (window.location.protocol === 'https:' ? window.location.origin : 'https://uburoom.com') + '/compose.yml';

  function buildDockerComposeYaml(version) {
    return [
      'services:',
      '  uburoom:',
      '    image: ghcr.io/radbot44/uburoom:' + version,
      '    restart: unless-stopped',
      '    stop_grace_period: 45s',
      '    ports:',
      '      - "5756:5756"',
      '    volumes:',
      '      - uburoom_config:/config',
      '      - uburoom_secrets:/var/lib/uburoom',
      '    # To reach Plex or Jellyfin on the Linux Docker host, enable this mapping.',
      '    # extra_hosts:',
      '    #   - "host.docker.internal:host-gateway"',
      '',
      'volumes:',
      '  uburoom_config:',
      '  uburoom_secrets:',
    ].join('\n');
  }

  function buildDockerTerminalCommands(composeUrl) {
    return [
      'mkdir uburoom && cd uburoom',
      'curl -fsSLO ' + composeUrl,
      'docker compose up -d',
      'docker compose logs uburoom',
    ].join('\n');
  }

  function buildDockerGpuCommands(mode) {
    const intel = mode === 'intel';
    const url = dockerGpuUrls[mode];
    return [
      'mkdir uburoom && cd uburoom &&',
      'curl -fsSLO ' + dockerComposeUrl + ' &&',
      ...(intel
        ? [
            "render_gid=$(stat -c '%g' /dev/dri/renderD128) &&",
            'curl -fsSLO ' + url + ' &&',
            'sed "s/UBUROOM_RENDER_GID/$render_gid/" compose.intel.yml > compose.override.yml &&',
          ]
        : ['curl -fsSL -o compose.override.yml ' + url + ' &&']),
      'docker compose run --rm --no-deps uburoom node server/encoder-check.js ' + (intel ? 'qsv' : 'nvenc') + ' &&',
      'docker compose up -d && docker compose logs uburoom',
    ].join('\n');
  }

  const forcedColors = window.matchMedia('(forced-colors: active)');
  const brandCache = new Map();
  let currentSurface = 'room';
  let userPickedInstallTab = false;
  let dockerMode = 'commands';
  let dockerVersion = DEFAULT_DOCKER_VERSION;
  let dockerComposeUrl = DEFAULT_COMPOSE_URL;
  const dockerGpuUrls = {};

  function renderDockerSnippet() {
    const dockerCode = document.getElementById('docker-commands');
    const dockerCopy = document.getElementById('copy-docker-btn');
    const gpuHint = document.getElementById('docker-gpu-hint');
    const text =
      dockerMode === 'compose'
        ? buildDockerComposeYaml(dockerVersion)
        : dockerGpuUrls[dockerMode]
          ? buildDockerGpuCommands(dockerMode)
          : buildDockerTerminalCommands(dockerComposeUrl);
    if (gpuHint) {
      gpuHint.hidden = !dockerGpuUrls[dockerMode];
      gpuHint.textContent = dockerMode === 'nvidia'
        ? 'Needs the NVIDIA driver and NVIDIA Container Toolkit on the Docker host. The commands test AV1 encoding before starting setup.'
        : 'Needs Intel graphics with AV1 encoding on Linux. The commands test the GPU before starting setup.';
    }
    if (dockerCode) dockerCode.textContent = text;
    if (dockerCopy) dockerCopy.dataset.copyText = text;
  }

  function readAppearance() {
    try {
      return JSON.parse(localStorage.getItem(APPEARANCE_KEY)) || {};
    } catch {
      return {};
    }
  }

  function forcedLightCanvas() {
    if (!forcedColors.matches) return false;
    const probe = document.body || root;
    const style = getComputedStyle(probe);
    const luma = value => {
      if (!value || /rgba\([^)]+,\s*0(?:\.0+)?\s*\)/.test(value)) return null;
      const match = /\d+\s*,\s*\d+\s*,\s*\d+/.exec(value);
      if (!match) return null;
      const [r, g, b] = match[0].split(',').map(Number);
      return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    };
    const bgLuma = luma(style.backgroundColor);
    if (bgLuma !== null) return bgLuma > 0.5;
    const fgLuma = luma(style.color);
    return fgLuma !== null && fgLuma < 0.5;
  }

  function spriteIcon(name) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    const use = document.createElementNS(ns, 'use');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    use.setAttribute('href', '#icon-' + name);
    svg.append(use);
    return svg;
  }

  function brandDataUrl() {
    const light = root.dataset.theme === 'light' || forcedLightCanvas();
    const key = light ? 'light' : 'dark';
    if (!brandCache.has(key)) {
      const svg = light ? WORDMARK_SVG.replace(/#F8F7F4/g, '#242329') : WORDMARK_SVG;
      brandCache.set(key, 'data:image/svg+xml,' + encodeURIComponent(svg));
    }
    return brandCache.get(key);
  }

  function renderScreenshot() {
    const img = document.getElementById('preview-shot');
    const lightboxImg = document.getElementById('lightbox-img');
    const ubuplayerImg = document.getElementById('ubuplayer-shot');
    const themeKey = root.dataset.theme === 'light' ? 'light' : 'dark';
    const src = SCREENSHOTS[currentSurface + '-' + themeKey];
    const alt = SCREENSHOT_ALT[currentSurface] || SCREENSHOT_ALT.room;
    const settingsSrc = SCREENSHOTS['settings-' + themeKey];

    const roomSrc = SCREENSHOTS['room-' + themeKey];
    if (img && img.getAttribute('src') !== roomSrc) img.setAttribute('src', roomSrc);

    if (lightboxImg && src && lightboxImg.getAttribute('src') !== src) lightboxImg.setAttribute('src', src);
    if (lightboxImg) lightboxImg.setAttribute('alt', alt);

    if (ubuplayerImg && settingsSrc && ubuplayerImg.getAttribute('src') !== settingsSrc) {
      ubuplayerImg.setAttribute('src', settingsSrc);
    }
  }

  function renderAppearance() {
    const light = root.dataset.theme === 'light';
    const toggle = document.getElementById('theme-toggle');
    if (toggle) {
      toggle.setAttribute('aria-checked', String(light));
      const thumb = toggle.querySelector('.appearance-thumb');
      if (thumb) thumb.replaceChildren(spriteIcon(light ? 'sun' : 'moon'));
      const label = 'Theme: ' + (light ? 'Light' : 'Dark') + '. Switch to ' + (light ? 'dark' : 'light') + '.';
      toggle.setAttribute('aria-label', label);
      toggle.title = label;
    }
    const nextUrl = brandDataUrl();
    for (const img of document.querySelectorAll('img.brand')) {
      if (img.src !== nextUrl) img.src = nextUrl;
    }
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute('content', light ? '#F8F6F2' : '#101217');
    renderScreenshot();
  }

  function applyAppearance(value, persist) {
    root.dataset.theme = value.theme === 'light' ? 'light' : 'dark';
    if (persist) {
      try {
        localStorage.setItem(APPEARANCE_KEY, JSON.stringify({ theme: root.dataset.theme }));
      } catch {}
    }
    renderAppearance();
  }

  applyAppearance(readAppearance(), false);

  function bindTabs(tablist, onSelect) {
    if (!tablist) return;
    const items = () => [...tablist.querySelectorAll('button[role="tab"]')].filter(b => !b.disabled && !b.hidden);
    const refresh = () => {
      const choices = items();
      const active = choices.includes(document.activeElement)
        ? document.activeElement
        : choices.find(b => b.getAttribute('aria-selected') === 'true') || choices[0];
      for (const b of choices) b.tabIndex = b === active ? 0 : -1;
    };
    tablist.addEventListener('focusin', refresh);
    tablist.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
      const choices = items();
      const index = choices.indexOf(event.target);
      if (index < 0 || !choices.length) return;
      event.preventDefault();
      const nextIndex =
        event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? choices.length - 1
            : (index + (['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1) + choices.length) % choices.length;
      const target = choices[nextIndex];
      target.focus();
      onSelect(target, true);
      refresh();
    });
    for (const b of items()) {
      b.addEventListener('click', () => {
        onSelect(b, true);
        refresh();
      });
    }
    refresh();
  }

  function bindSegmented(group, onSelect) {
    if (!group) return;
    const items = () => [...group.querySelectorAll('button.group-button')].filter(b => !b.disabled && !b.hidden);
    const refresh = () => {
      const choices = items();
      const active = choices.includes(document.activeElement)
        ? document.activeElement
        : choices.find(b => b.getAttribute('aria-pressed') === 'true') || choices[0];
      for (const b of choices) b.tabIndex = b === active ? 0 : -1;
    };
    group.addEventListener('focusin', refresh);
    group.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      const choices = items();
      const index = choices.indexOf(event.target);
      if (index < 0 || !choices.length) return;
      event.preventDefault();
      const nextIndex =
        event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? choices.length - 1
            : (index + (event.key === 'ArrowRight' ? 1 : -1) + choices.length) % choices.length;
      const target = choices[nextIndex];
      target.focus();
      onSelect(target);
      refresh();
    });
    group.addEventListener('click', event => {
      const button = event.target.closest('button.group-button');
      if (!items().includes(button)) return;
      onSelect(button);
      refresh();
    });
    refresh();
  }

  let currentPopover = null;
  let activeTimer = null;
  let activeDismiss = null;

  function dismissPopover() {
    if (activeTimer) {
      clearTimeout(activeTimer);
      activeTimer = null;
    }
    if (activeDismiss) {
      window.removeEventListener('scroll', activeDismiss, true);
      document.removeEventListener('pointerdown', activeDismiss, true);
      window.removeEventListener('keydown', activeDismiss, true);
      activeDismiss = null;
    }
    if (!currentPopover) return;
    const el = currentPopover;
    currentPopover = null;
    el.classList.remove('visible');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.remove();
    } else {
      setTimeout(() => el.remove(), 160);
    }
  }

  function showPopover(trigger, text, ok = true) {
    if (!trigger || !trigger.isConnected) return;
    dismissPopover();

    const popover = document.createElement('div');
    popover.className = 'watch-popover ' + (ok ? 'state-success' : 'state-error');
    popover.setAttribute('role', ok ? 'status' : 'alert');
    popover.setAttribute('aria-live', ok ? 'polite' : 'assertive');

    const iconSpan = document.createElement('span');
    iconSpan.className = 'popover-icon';
    iconSpan.setAttribute('aria-hidden', 'true');
    iconSpan.append(spriteIcon(ok ? 'check' : 'alert'));
    popover.append(iconSpan);

    const textSpan = document.createElement('span');
    textSpan.textContent = text;
    popover.append(textSpan);

    document.body.append(popover);
    currentPopover = popover;

    const triggerRect = trigger.getBoundingClientRect();
    const popoverRect = popover.getBoundingClientRect();
    const placement = triggerRect.top >= popoverRect.height + 10 ? 'top' : 'bottom';
    popover.dataset.placement = placement;

    const margin = 8;
    const triggerCenter = triggerRect.left + triggerRect.width / 2;
    const maxLeft = Math.max(margin, window.innerWidth - popoverRect.width - margin);
    const left = Math.max(margin, Math.min(triggerCenter - popoverRect.width / 2, maxLeft));
    const arrowX = Math.round(Math.max(12, Math.min(popoverRect.width - 12, triggerCenter - left)));
    const top = placement === 'top' ? triggerRect.top - popoverRect.height - 8 : triggerRect.bottom + 8;

    popover.style.setProperty('--arrow-x', arrowX + 'px');
    popover.style.setProperty('--x', Math.round(left) + 'px');
    popover.style.setProperty('--y', Math.round(top) + 'px');

    requestAnimationFrame(() => {
      if (currentPopover === popover) popover.classList.add('visible');
    });

    activeTimer = setTimeout(() => {
      if (currentPopover === popover) dismissPopover();
    }, 2200);

    activeDismiss = event => {
      if (event.type === 'pointerdown' && (popover.contains(event.target) || trigger.contains(event.target))) return;
      if (event.type === 'keydown' && event.key !== 'Escape') return;
      dismissPopover();
    };
    window.addEventListener('scroll', activeDismiss, { capture: true, passive: true });
    document.addEventListener('pointerdown', activeDismiss, { capture: true, passive: true });
    window.addEventListener('keydown', activeDismiss, { capture: true });
  }

  async function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {}
    }
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {}
    area.remove();
    return ok;
  }

  function detectVisitorPlatform() {
    const raw = String(
      (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || navigator.userAgent || '',
    ).toLowerCase();
    if (/android|iphone|ipad|ipod/.test(raw)) return 'windows';
    if (/mac|darwin/.test(raw)) return 'mac';
    if (/linux/.test(raw)) return 'linux';
    return 'windows';
  }

  function findReleaseAsset(assets, matcher) {
    return assets.find(
      a => a && typeof a.name === 'string' && typeof a.browser_download_url === 'string' && matcher.test(a.name),
    );
  }

  function showInstallerUnavailable(installSteps, zipAsset, selectInstallTabByKey) {
    if (!installSteps) return;
    const notice = document.createElement('div');
    notice.className = 'install-notice';
    const message = document.createElement('p');
    message.textContent = 'The latest release has no Windows installer.';
    if (zipAsset) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'inline-action-link';
      button.textContent = 'Portable ZIP';
      button.addEventListener('click', () => selectInstallTabByKey('portable-zip', true)?.focus());
      message.append(' Use the ', button, ' instead.');
    } else {
      message.append(' Check GitHub Releases for other install options.');
    }
    notice.append(message);
    installSteps.before(notice);
  }

  function hydrateLatestRelease(selectInstallTabByKey, visitorPlatform, showSourceRelease) {
    try {
      fetch('https://api.github.com/repos/radbot44/uburoom/releases/latest')
        .then(res => (res.ok ? res.json() : null))
        .then(release => {
          if (release?.draft !== false || release.prerelease !== false) return;
          const tag = typeof release.tag_name === 'string' ? release.tag_name.trim() : '';
          const stableVersionMatch = /^v(\d+\.\d+\.\d+)$/.exec(tag);
          if (!stableVersionMatch) return;
          const releaseUrl = typeof release.html_url === 'string' ? release.html_url : RELEASES_URL;
          showSourceRelease(tag);

          const releasePill = document.getElementById('install-release-pill');
          if (releasePill && tag) {
            releasePill.textContent = 'Latest release ' + tag;
            releasePill.href = releaseUrl;
          }

          const assets = release.assets;
          if (
            !Array.isArray(assets) ||
            !assets.every(a => typeof a?.name === 'string' && a.name &&
              typeof a.browser_download_url === 'string' && a.browser_download_url)
          ) return;
          const setupAsset = findReleaseAsset(assets, /-setup\.exe$/i);
          const zipAsset = findReleaseAsset(assets, /win-x64.*\.zip$/i);

          const setupLink = document.getElementById('download-setup-link');
          const installerPanel = document.getElementById('panel-win');

          if (setupAsset) {
            if (setupLink) {
              setupLink.href = setupAsset.browser_download_url;
              setupLink.title = setupAsset.name;
              setupLink.textContent = tag ? 'Download installer (' + tag + ')' : 'Download installer';
              setupLink.classList.add('primary');
              setupLink.classList.remove('quiet');
            }
          } else {
            if (setupLink) {
              setupLink.href = releaseUrl;
              setupLink.removeAttribute('title');
              setupLink.textContent = 'View GitHub Releases';
              setupLink.classList.remove('primary');
              setupLink.classList.add('quiet');
            }
            showInstallerUnavailable(installerPanel?.querySelector('.install-steps'), zipAsset, selectInstallTabByKey);
            const installerHasFocus = installerPanel?.contains(document.activeElement) ||
              document.getElementById('tab-win') === document.activeElement;
            if (!userPickedInstallTab && !installerHasFocus && visitorPlatform === 'windows' && zipAsset) {
              selectInstallTabByKey('portable-zip', false);
            }
          }

          const zipLink = document.getElementById('download-zip-link');
          if (zipAsset && zipLink) {
            zipLink.href = zipAsset.browser_download_url;
            zipLink.title = zipAsset.name;
            zipLink.textContent = tag ? 'Download portable ZIP (' + tag + ')' : 'Download portable ZIP';
          }

          const composeAsset = findReleaseAsset(assets, /^compose\.ya?ml$/i);
          if (composeAsset) {
            dockerVersion = stableVersionMatch[1];
            const downloads = 'https://github.com/radbot44/uburoom/releases/download/' + tag + '/';
            dockerComposeUrl = downloads + 'compose.yml';
            for (const mode of ['intel', 'nvidia']) {
              const file = 'compose.' + mode + '.yml';
              if (!assets.some(asset => asset.name === file && asset.browser_download_url === downloads + file)) continue;
              dockerGpuUrls[mode] = downloads + file;
              const button = document.querySelector('[data-docker-mode="' + mode + '"]');
              if (button) {
                button.tabIndex = -1;
                button.hidden = false;
              }
            }
            renderDockerSnippet();

            const composeLink = document.getElementById('download-compose-link');
            if (composeLink) {
              composeLink.textContent = 'Download compose.yml (' + tag + ')';
              composeLink.title = 'compose.yml (' + tag + ')';
              composeLink.href = composeAsset.browser_download_url;
            }
          }
        })
        .catch(() => null);
    } catch {}
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderAppearance();

    const toggle = document.getElementById('theme-toggle');
    if (toggle) {
      toggle.addEventListener('click', () => {
        applyAppearance({ theme: root.dataset.theme === 'dark' ? 'light' : 'dark' }, true);
      });
    }

    const lightbox = document.getElementById('lightbox');
    const previewTrigger = document.getElementById('preview-trigger');
    const ubuplayerShotTrigger = document.getElementById('ubuplayer-shot-trigger');
    const lightboxClose = document.getElementById('lightbox-close');
    let lastLightboxTrigger = null;

    const openLightbox = (trigger, surface = 'room') => {
      if (!lightbox || typeof lightbox.showModal !== 'function') return;
      currentSurface = surface;
      lastLightboxTrigger = trigger || previewTrigger;
      renderScreenshot();
      if (!lightbox.open) lightbox.showModal();
    };

    if (previewTrigger) previewTrigger.addEventListener('click', () => openLightbox(previewTrigger));
    if (ubuplayerShotTrigger) {
      ubuplayerShotTrigger.addEventListener('click', () => openLightbox(ubuplayerShotTrigger, 'settings'));
    }
    if (lightboxClose && lightbox) lightboxClose.addEventListener('click', () => lightbox.close());
    if (lightbox) {
      lightbox.addEventListener('click', event => {
        if (event.target === lightbox) lightbox.close();
      });
      lightbox.addEventListener('close', () => {
        if (lastLightboxTrigger && lastLightboxTrigger.isConnected) lastLightboxTrigger.focus();
      });
    }

    const tablist = document.getElementById('install-tablist');
    const panels = [...document.querySelectorAll('[data-install-panel]')];
    const selectInstallTab = (selected, byUser = false) => {
      if (!selected || !tablist) return;
      if (byUser) userPickedInstallTab = true;
      const targetKey = selected.dataset.installTab;
      for (const tab of tablist.querySelectorAll('button[role="tab"]')) {
        const isCurrent = tab === selected;
        tab.setAttribute('aria-selected', String(isCurrent));
        tab.tabIndex = isCurrent ? 0 : -1;
      }
      for (const panel of panels) {
        panel.hidden = panel.dataset.installPanel !== targetKey;
      }
    };
    const selectInstallTabByKey = (key, byUser = false) => {
      if (!tablist) return;
      const tab = tablist.querySelector('[data-install-tab="' + key + '"]');
      if (tab) selectInstallTab(tab, byUser);
      return tab;
    };
    bindTabs(tablist, selectInstallTab);

    const dockerGroup = document.getElementById('docker-mode-group');
    const selectDockerMode = selected => {
      if (!selected || !dockerGroup) return;
      dockerMode = selected.dataset.dockerMode;
      for (const btn of dockerGroup.querySelectorAll('button.group-button')) {
        btn.setAttribute('aria-pressed', String(btn === selected));
      }
      renderDockerSnippet();
    };
    bindSegmented(dockerGroup, selectDockerMode);
    renderDockerSnippet();

    const osGroup = document.getElementById('source-os-group');
    const sourceCode = document.getElementById('source-commands');
    const sourceCopy = document.getElementById('copy-source-btn');
    let sourceTag = 'v' + DEFAULT_DOCKER_VERSION;
    const selectSourceOs = selected => {
      if (!selected || !osGroup) return;
      const os = selected.dataset.sourceOs === 'unix' ? 'unix' : 'windows';
      for (const btn of osGroup.querySelectorAll('button.group-button')) {
        btn.setAttribute('aria-pressed', String(btn === selected));
      }
      const commands = SOURCE_COMMANDS[os].replace('{tag}', sourceTag);
      if (sourceCode) sourceCode.textContent = commands;
      if (sourceCopy) sourceCopy.dataset.copyText = commands;
    };
    bindSegmented(osGroup, selectSourceOs);

    const platform = detectVisitorPlatform();
    if (platform === 'mac' || platform === 'linux') {
      const unixBtn = document.querySelector('#source-os-group [data-source-os="unix"]');
      if (unixBtn) selectSourceOs(unixBtn);
      selectInstallTabByKey(platform === 'linux' ? 'docker' : 'source', false);
    }

    for (const btn of document.querySelectorAll('[data-copy-text]')) {
      btn.addEventListener('click', async () => {
        const text = btn.dataset.copyText || '';
        const copied = await copyText(text);
        showPopover(btn, copied ? 'Copied' : 'Copy failed', copied);
      });
    }

    hydrateLatestRelease(selectInstallTabByKey, platform, tag => {
      sourceTag = tag;
      const sourceLink = document.getElementById('download-source-link');
      if (sourceLink) sourceLink.href = 'https://github.com/radbot44/uburoom/archive/refs/tags/' + tag + '.zip';
      selectSourceOs(osGroup?.querySelector('[aria-pressed="true"]'));
    });
  });

  window.addEventListener('storage', event => {
    if (event.key === APPEARANCE_KEY || event.key === null) applyAppearance(readAppearance(), false);
  });
  if (forcedColors.addEventListener) forcedColors.addEventListener('change', renderAppearance);
})();
