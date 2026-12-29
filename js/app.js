/* ABIDE Worship — Pure JavaScript Single-Page Application (Zero Frameworks) */
(function () {
  'use strict';

  var Storage = window.SanctuaryStorage;
  var Data = window.SanctuaryData;
  var Transposer = window.SanctuaryTransposer;
  var Slides = window.SanctuarySlides;
  var Exporter = window.SanctuaryExport;
  var QR = window.SanctuaryQR;

  var LIVE_PROJ_STORAGE_KEY = 'abide_live_projection_v1';

  function getWebsiteShareUrl() {
    return window.location.origin + window.location.pathname;
  }

  function getAudienceScreenHref(deviceIdOverride) {
    var did = deviceIdOverride || (typeof state !== 'undefined' && state.deviceId ? state.deviceId : '');
    var room = did ? '&live=' + encodeURIComponent(did) : '';
    return './?projector=1' + room;
  }

  function getAudienceScreenShareUrl(deviceIdOverride) {
    try {
      return new URL(getAudienceScreenHref(deviceIdOverride), window.location.href).href;
    } catch (e) {
      return getWebsiteShareUrl() + '?projector=1';
    }
  }

  /* --------------------------------------------------------------------------
     Utilities: Safe HTML Escaping, IDs, Formatting
     -------------------------------------------------------------------------- */
  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function makeId(prefix) {
    return prefix + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
  }

  function formatTimeAgo(timestamp) {
    if (!timestamp) return 'Never';
    var diffSec = Math.floor((Date.now() - timestamp) / 1000);
    if (diffSec < 60) return 'Just now';
    var diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return diffMin + ' min ago';
    var diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return diffHr + ' hr ago';
    return new Date(timestamp).toLocaleDateString();
  }

  /* --------------------------------------------------------------------------
     Church Emblem SVG & Crisp Inline UI Icons
     -------------------------------------------------------------------------- */
  function churchLogoSvg(size) {
    var s = size || 32;
    var maskId = 'flame-cut-' + s;
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 420" width="' + s + '" height="' + s + '" aria-label="ABIDE Worship Logo" style="flex-shrink:0;display:block">' +
      '<defs>' +
      '<mask id="' + maskId + '">' +
      '<rect x="0" y="0" width="400" height="420" fill="white" />' +
      '<path d="M 120 310 C 120 380, 280 380, 280 310 C 280 270, 270 240, 260 220 L 230 275 L 200 195 L 170 275 L 140 220 C 130 240, 120 270, 120 310 Z" fill="black" stroke="black" stroke-width="18" stroke-linejoin="round" />' +
      '</mask>' +
      '</defs>' +
      '<g fill="#834232" mask="url(#' + maskId + ')">' +
      '<rect x="174" y="22" width="16" height="300" rx="1" />' +
      '<rect x="210" y="22" width="16" height="300" rx="1" />' +
      '<rect x="55" y="80" width="290" height="12" rx="1" />' +
      '<rect x="55" y="106" width="290" height="12" rx="1" />' +
      '<path d="M 200 65 A 145 145 0 1 0 200 355 A 145 145 0 1 0 200 65 M 200 79 A 131 131 0 1 1 200 341 A 131 131 0 1 1 200 79" fill-rule="evenodd" />' +
      '<path d="M 200 95 A 115 115 0 1 0 200 325 A 115 115 0 1 0 200 95 M 200 109 A 101 101 0 1 1 200 311 A 101 101 0 1 1 200 109" fill-rule="evenodd" />' +
      '</g>' +
      '<path d="M 120 310 C 120 382, 280 382, 280 310 C 280 268, 268 238, 258 220 L 230 275 L 200 200 L 170 275 L 142 220 C 132 238, 120 268, 120 310 Z" fill="white" stroke="white" stroke-width="14" stroke-linejoin="round" />' +
      '<path d="M 120 310 C 120 380, 280 380, 280 310 C 280 270, 266 240, 256 224 L 230 275 L 200 204 L 170 275 L 144 224 C 134 240, 120 270, 120 310 Z" fill="#F37920" />' +
      '</svg>'
    );
  }

  var ICONS = {
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    list: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="3" cy="6" r="1"/><circle cx="3" cy="12" r="1"/><circle cx="3" cy="18" r="1"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    cloudOff: '<path d="M2 2l20 20"/><path d="M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193"/><path d="M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    minus: '<path d="M5 12h14"/>',
    play: '<polygon points="6 3 20 12 6 21 6 3"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    chevronUp: '<path d="m18 15-6-6-6 6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    sliders: '<line x1="4" x2="20" y1="21" y2="21"/><line x1="4" x2="20" y1="14" y2="14"/><line x1="4" x2="20" y1="7" y2="7"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="14" r="2"/><circle cx="11" cy="21" r="2"/>',
    eyeOff: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>',
    fileText: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    wifi: '<path d="M12 20h.01"/><path d="M2 8.82a15 15 0 0 1 20 0"/><path d="M5 12.859a10 10 0 0 1 14 0"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/>',
    wifiOff: '<path d="M2 2l20 20"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/><path d="M5 12.859a10 10 0 0 1 5.17-2.69"/><path d="M19 12.859a10 10 0 0 0-2.007-1.523"/><path d="M2 8.82a15 15 0 0 1 4.177-2.643"/><path d="M22 8.82a15 15 0 0 0-11.288-3.764"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    bookOpen: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    swap: '<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>',
    maximize: '<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" x2="14" y1="3" y2="10"/><line x1="3" x2="10" y1="21" y2="14"/>',
    minimize: '<polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" x2="21" y1="10" y2="3"/><line x1="3" x2="10" y1="21" y2="14"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    smartphone: '<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>',
    qrCode: '<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>',
    grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    trash2: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
  };

  function icon(name, cls) {
    return (
      '<svg class="icon ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICONS[name] || '') +
      '</svg>'
    );
  }

  /* --------------------------------------------------------------------------
     Theme (Dark / Light UI Mode)
     -------------------------------------------------------------------------- */
  function getCurrentUiTheme() {
    return document.documentElement.classList.contains('light') ? 'light' : 'dark';
  }

  function applyUiTheme(theme) {
    var root = document.documentElement;
    if (theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
    }
    try {
      localStorage.setItem('sanctuary_ui_theme', theme);
    } catch (e) {}
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'light' ? '#ffffff' : '#0f172a');
    }
  }

  /* --------------------------------------------------------------------------
     Color Swatches for Presenter
     -------------------------------------------------------------------------- */
  var SOLID_SWATCHES = ['#000000', '#0f172a', '#1e3a8a', '#312e81', '#581c87', '#064e3b', '#134e4a', '#7c2d12', '#7f1d1d', '#f8fafc'];
  var TEXT_SWATCHES = ['#ffffff', '#fef3c7', '#e0f2fe', '#0f172a', '#1e293b'];

  /* --------------------------------------------------------------------------
     Check Dedicated Audience / Projector Window Mode (?projector=1 or ?projector=true)
     -------------------------------------------------------------------------- */
  var params = new URLSearchParams(window.location.search);
  var isProjectorWindow = params.get('projector') === 'true' || params.get('projector') === '1';

  if (isProjectorWindow) {
    bootProjectorWindow();
    return;
  }

  function bootProjectorWindow() {
    var liveRoomId = params.get('live') || '';
    var projState = {
      isCasting: true,
      currentSlide: null,
      settings: Storage.getPresentationSettings(),
      isBlank: false,
      isWhite: false,
      isCleared: false,
      slideDir: 'fade',
      bgFetchedKey: '',
      cachedBgDataUrl: null,
    };
    var projIdleTimer = null;

    function pokeProjectorHud() {
      var root = document.getElementById('projectorFullscreen');
      if (!root) return;
      root.classList.remove('is-idle');
      if (projIdleTimer) clearTimeout(projIdleTimer);
      projIdleTimer = setTimeout(function () {
        var r = document.getElementById('projectorFullscreen');
        if (r) r.classList.add('is-idle');
      }, 2200);
    }

    function toggleAudienceBrowserFullscreen() {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(function () {});
      } else {
        document.exitFullscreen && document.exitFullscreen().catch(function () {});
      }
    }

    function buildProjectorSlideInnerHtml(bg) {
      var s = projState.settings || Storage.DEFAULT_PRESENTATION_SETTINGS;
      var fontFamily = s.fontFamily === 'serif' ? 'var(--font-serif)' : 'var(--font-sans)';
      var fontWeight = s.fontFamily === 'display' ? 800 : 600;
      var lineHeight = s.lineSpacing === 'tight' ? 1.15 : s.lineSpacing === 'relaxed' ? 1.55 : 1.32;
      var alignCls =
        s.textAlign === 'left'
          ? 'proj-align-left'
          : s.textAlign === 'right'
          ? 'proj-align-right'
          : 'proj-align-center';
      var shadowCls = s.textShadow ? 'text-shadow-projector' : '';
      var animCls =
        projState.slideDir === 'next'
          ? 'ppt-anim-next'
          : projState.slideDir === 'prev'
          ? 'ppt-anim-prev'
          : 'ppt-anim-fade';

      if (projState.isBlank || projState.isWhite || projState.isCleared) {
        return '';
      }

      if (projState.isCasting && projState.currentSlide) {
        var slide = projState.currentSlide;
        var projFontSize = slide.isTitleSlide
          ? Math.round(Number(s.fontSize || 48) * 1.25)
          : Number(s.fontSize || 48);
        var projFontWeight = slide.isTitleSlide ? 800 : fontWeight;
        return (
          '<div class="proj-content ' + alignCls + ' ' + animCls + '" style="max-width:1160px;margin:0 auto;color:' + escapeHtml(bg.textColor) + ';">' +
          '<div class="' + shadowCls + '" style="font-family:' + fontFamily + ';font-size:clamp(16px, ' + (projFontSize / 12.8).toFixed(2) + 'cqw, ' + Math.round(projFontSize * 1.45) + 'px);' +
          'font-weight:' + projFontWeight + ';line-height:' + lineHeight + ';' +
          (s.uppercase ? 'text-transform:uppercase;letter-spacing:0.04em;' : '') +
          '">' +
          (slide.lines || []).map(function (line) {
            return '<div>' + escapeHtml(line) + '</div>';
          }).join('') +
          '</div></div>'
        );
      }

      return (
        '<div class="proj-content proj-align-center" style="opacity:0.75;color:' + escapeHtml(bg.textColor) + ';">' +
        churchLogoSvg(76) +
        '<div style="margin-top:16px;font-size:24px;font-weight:700;">ABIDE Worship</div>' +
        '<div style="margin-top:6px;font-size:14px;opacity:0.82;">Audience Screen Ready • Waiting for Presenter...</div>' +
        '</div>'
      );
    }

    function renderProjectorFull() {
      var app = document.getElementById('app');
      if (!app) return;
      var s = projState.settings || Storage.DEFAULT_PRESENTATION_SETTINGS;
      var bg = Slides.getPresentationBackgroundStyles(s);
      var isBlack = Boolean(projState.isBlank);
      var isWhite = Boolean(!isBlack && projState.isWhite);

      var html =
        '<div class="projector-fullscreen ' + (isBlack ? 'is-blank ' : '') + (isWhite ? 'is-white ' : '') + '" id="projectorFullscreen" style="' + bg.background + '">';

      if (bg.imageStyle) {
        html += '<div class="proj-layer-image" id="projLayerImage" style="' + bg.imageStyle + '"></div>';
      }
      if (bg.overlayStyle) {
        html += '<div class="proj-layer-overlay" id="projLayerOverlay" style="' + bg.overlayStyle + '"></div>';
      }

      html +=
        '<button type="button" class="projector-fs-btn" id="projFsBtn" title="Toggle Fullscreen (or double-click)">' +
        icon('maximize', 'icon-lg') +
        '</button>' +
        '<div id="projSlideMount">' + buildProjectorSlideInnerHtml(bg) + '</div>' +
        '</div>';

      app.innerHTML = html;

      var fsBtn = document.getElementById('projFsBtn');
      if (fsBtn) {
        fsBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          toggleAudienceBrowserFullscreen();
        });
      }
      var root = document.getElementById('projectorFullscreen');
      if (root) {
        root.addEventListener('mousemove', pokeProjectorHud);
        root.addEventListener('touchstart', pokeProjectorHud, { passive: true });
        root.addEventListener('dblclick', toggleAudienceBrowserFullscreen);
      }
      pokeProjectorHud();
    }

    var lastRenderedBgSignature = '';
    function renderProjector() {
      var s = projState.settings || Storage.DEFAULT_PRESENTATION_SETTINGS;
      var bg = Slides.getPresentationBackgroundStyles(s);
      var bgSignature = [bg.background, bg.imageStyle, bg.overlayStyle].join('|');
      var root = document.getElementById('projectorFullscreen');
      var mount = document.getElementById('projSlideMount');
      if (!root || !mount || bgSignature !== lastRenderedBgSignature) {
        lastRenderedBgSignature = bgSignature;
        renderProjectorFull();
        return;
      }
      var isBlack = Boolean(projState.isBlank);
      var isWhite = Boolean(!isBlack && projState.isWhite);
      root.classList.toggle('is-blank', isBlack);
      root.classList.toggle('is-white', isWhite);
      mount.innerHTML = buildProjectorSlideInnerHtml(bg);
    }

    function applyProjectionPayload(data) {
      if (!data || data.type !== 'projection_update') return;
      projState.isCasting = data.isCasting !== false;
      projState.currentSlide = data.slide || null;
      projState.isBlank = Boolean(data.isBlank);
      projState.isWhite = Boolean(data.isWhite);
      projState.isCleared = Boolean(data.isCleared);
      projState.slideDir = typeof data.slideDir === 'string' ? data.slideDir : 'fade';

      if (data.settings) {
        var merged = Object.assign({}, Storage.DEFAULT_PRESENTATION_SETTINGS, data.settings);
        if (!merged.backgroundImage && projState.cachedBgDataUrl && data.hasBackgroundImage !== false) {
          merged.backgroundImage = projState.cachedBgDataUrl;
        }
        projState.settings = merged;
      }

      if (data.hasBackgroundImage && liveRoomId) {
        var bgKey = liveRoomId + ':' + (data.bgUpdatedAt || 0);
        if (projState.bgFetchedKey !== bgKey) {
          projState.bgFetchedKey = bgKey;
          fetch('./api/background-image?deviceId=' + encodeURIComponent(liveRoomId))
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (res) {
              if (res && res.dataUrl) {
                projState.cachedBgDataUrl = res.dataUrl;
                projState.settings = Object.assign({}, projState.settings, { backgroundImage: res.dataUrl });
                renderProjector();
              }
            })
            .catch(function () {});
        }
      }
      renderProjector();
    }

    // 1. Load cached snapshot immediately if available
    try {
      var savedLive = localStorage.getItem(LIVE_PROJ_STORAGE_KEY);
      if (savedLive) {
        var parsedLive = JSON.parse(savedLive);
        if (parsedLive && parsedLive.type === 'projection_update') {
          applyProjectionPayload(parsedLive);
        }
      }
    } catch (e) {}

    // 2. Listen to BroadcastChannel (same-browser instant sync)
    if (Storage.projectionChannel) {
      Storage.projectionChannel.onmessage = function (ev) {
        applyProjectionPayload(ev.data);
      };
      try {
        Storage.projectionChannel.postMessage({ type: 'projector_ready' });
      } catch (e) {}
    }

    // 3. Listen to localStorage cross-tab events (same-origin fallback)
    window.addEventListener('storage', function (ev) {
      if (ev.key === LIVE_PROJ_STORAGE_KEY && ev.newValue) {
        try {
          applyProjectionPayload(JSON.parse(ev.newValue));
        } catch (e) {}
      }
    });

    // 4. Listen to worship settings channel
    if (Storage.worshipChannel) {
      Storage.worshipChannel.onmessage = function (ev) {
        if (ev.data && ev.data.type === 'settings') {
          var nextSettings = Storage.getPresentationSettings();
          Storage.getBackgroundImage().then(function (imgData) {
            if (imgData) {
              projState.cachedBgDataUrl = imgData;
              nextSettings.backgroundImage = imgData;
            }
            projState.settings = nextSettings;
            renderProjector();
          });
        }
      };
    }

    // 5. Connect to live server SSE stream when ?live=<deviceId> is specified (cross-device / remote TV)
    if (liveRoomId && typeof window.EventSource === 'function') {
      try {
        var sseUrl = './api/live-projection/stream?deviceId=' + encodeURIComponent(liveRoomId);
        var es = new window.EventSource(sseUrl);
        es.onmessage = function (ev) {
          if (!ev.data) return;
          try {
            applyProjectionPayload(JSON.parse(ev.data));
          } catch (e) {}
        };
      } catch (e) {}
    }

    Storage.getBackgroundImage().then(function (imgData) {
      if (imgData) {
        projState.cachedBgDataUrl = imgData;
        if (!projState.settings.backgroundImage) {
          projState.settings.backgroundImage = imgData;
        }
      }
      renderProjector();
    });
    renderProjector();
  }

  /* --------------------------------------------------------------------------
     Main App State
     -------------------------------------------------------------------------- */
  var state = {
    activeTab: 'songs', // 'songs' | 'setlists' | 'sync'
    uiTheme: getCurrentUiTheme(),
    songs: [],
    setlists: [],
    selectedSetlistId: null,
    setlistServiceFilter: 'All',
    searchQuery: '',
    keyFilter: 'All',
    presentationSettings: Storage.getPresentationSettings(),

    // Connectivity & Sync (Per-Device Separate Saver)
    deviceId: Storage.getDeviceIdSync(),
    deviceName: Storage.getDeviceName(),
    deviceNameDraft: Storage.getDeviceName(),
    serverDevices: [],
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    isSyncing: false,
    hasPending: Storage.hasPendingChanges(),
    lastSyncTime: Storage.getLastSyncTime(),
    syncMessage: null,
    syncMessageType: 'success',
    offlineReady: false,

    // PWA Install & Website QR
    deferredPrompt: null,
    showIosGuide: false,
    showQrModal: false,
    qrMode: 'app', // 'app' | 'audience'
    qrUrlInput: null,

    // Song Detail / Transposer modal
    detailSongId: null,
    detailKey: null,
    detailShowChords: true,
    detailShowCapo: false,
    detailInstrument: 'guitar', // 'guitar' | 'piano'
    showAddToSetModal: false,

    // Song Edit / Create modal
    editingSong: null,
    editingSlide: null,

    // Setlist Modals
    showSetlistFormModal: false,
    editingSetlistId: null,
    setlistForm: { name: '', date: '', serviceType: 'Morning Worship', theme: '' },
    confirmDeleteSetlistId: null,
    confirmDeleteSongId: null,
    showSongPickerModal: false,
    pickerSearch: '',
    showLiturgyModal: false,
    liturgyForm: { type: 'liturgy', title: '', content: '', durationMinutes: 3 },

    // Presenter Console (PowerPoint Slide Show)
    presentingSongId: null,
    presentingSetlistId: null,
    presentingSlideIndex: 0,
    presenterIsBlank: false,
    presenterIsWhite: false,
    presenterIsCleared: false,
    showPresenterSettings: true,
    isCasting: false,
    audienceConnected: false,
    audienceViewerCount: 0,
    isStageDisplay: false,
    stageFullScreenOnly: false,
    stageShowGrid: false,
    stageSlideDir: 'fade',

    // Toast
    toastText: '',
    toastTimer: null,
  };

  function showToast(msg) {
    state.toastText = msg;
    if (state.toastTimer) clearTimeout(state.toastTimer);
    renderToast();
    state.toastTimer = setTimeout(function () {
      state.toastText = '';
      renderToast();
    }, 3200);
  }

  function renderToast() {
    var existing = document.getElementById('sanctuaryToast');
    if (!state.toastText) {
      if (existing) existing.remove();
      return;
    }
    if (!existing) {
      existing = document.createElement('div');
      existing.id = 'sanctuaryToast';
      existing.className = 'toast';
      document.body.appendChild(existing);
    }
    existing.textContent = state.toastText;
  }

  function getActivePresentationDeck() {
    var s = state.presentationSettings;
    if (state.presentingSetlistId) {
      var sl = findSetlistById(state.presentingSetlistId);
      if (sl) {
        var deckSlides = [];
        (sl.items || []).forEach(function (item) {
          if (item.type === 'song' && item.songId) {
            var linked = findSongById(item.songId);
            if (linked) {
              var songSlides = Slides.buildSlidesForSong(linked, s);
              songSlides.forEach(function (slide) {
                deckSlides.push(Object.assign({}, slide, {
                  songTitle: linked.title,
                  setlistItemId: item.id,
                  globalSlideIndex: deckSlides.length,
                }));
              });
            }
          } else if (item && (item.title || item.content)) {
            var titleText = String(item.title || item.type || 'Service Item').trim();
            var contentLines = String(item.content || '')
              .split('\n')
              .map(function (l) { return l.trim(); })
              .filter(Boolean);
            var isInterludeItem = item.type === 'interlude';
            var lines = contentLines.length > 0
              ? (isInterludeItem ? contentLines.slice(0, 5) : [titleText].concat(contentLines).slice(0, 5))
              : (isInterludeItem ? [] : [titleText]);
            deckSlides.push({
              songId: item.id,
              setlistItemId: item.id,
              songTitle: titleText,
              itemTitle: titleText,
              itemContent: String(item.content || ''),
              sectionName: (item.type || 'Note').charAt(0).toUpperCase() + (item.type || 'Note').slice(1),
              sectionType: item.type || 'liturgy',
              isTitleSlide: !isInterludeItem && contentLines.length === 0,
              isInstrumental: isInterludeItem && contentLines.length === 0,
              cueText: isInterludeItem && contentLines.length === 0 ? (titleText || 'Instrumental Interlude') : '',
              slideIndex: 0,
              totalSlidesInSection: 1,
              globalSlideIndex: deckSlides.length,
              text: lines.join('\n'),
              lines: lines,
            });
          }
        });
        if (deckSlides.length > 0) {
          var cur = deckSlides[state.presentingSlideIndex] || deckSlides[0];
          return {
            title: sl.name || 'Service Deck',
            subtitle: (cur && cur.songTitle ? cur.songTitle + ' • ' : '') + (sl.serviceType || 'Setlist'),
            slides: deckSlides,
          };
        }
      }
    }

    var song = findSongById(state.presentingSongId);
    if (!song) return { title: '', subtitle: '', slides: [] };
    return {
      title: song.title,
      subtitle: 'Key ' + (song.defaultKey || 'C') + (song.tempo ? ' • ' + song.tempo + ' BPM' : ''),
      slides: Slides.buildSlidesForSong(song, s),
    };
  }

  function getCastingSubLabel() {
    if (state.presenterIsBlank) return 'Blackout active on TV';
    if (state.presenterIsWhite) return 'White screen active on TV';
    if (state.presenterIsCleared) return 'Lyrics cleared on TV';
    if (state.audienceViewerCount > 0 || state.audienceConnected) return 'Live on TV Screen';
    return 'Broadcasting to TV Screen';
  }

  function broadcastProjection() {
    if (!state.presentingSongId && !state.presentingSetlistId) return;
    var deck = getActivePresentationDeck();
    var currentSlide = deck.slides[state.presentingSlideIndex] || deck.slides[0] || null;
    var hasBgImg = Boolean(state.presentationSettings && state.presentationSettings.backgroundImage);

    var payload = {
      type: 'projection_update',
      isCasting: Boolean(state.isCasting),
      slide: currentSlide,
      settings: state.presentationSettings,
      isBlank: state.presenterIsBlank,
      isWhite: state.presenterIsWhite,
      isCleared: state.presenterIsCleared,
      slideDir: state.stageSlideDir || 'fade',
      hasBackgroundImage: hasBgImg,
    };

    if (Storage.projectionChannel) {
      try {
        Storage.projectionChannel.postMessage(payload);
      } catch (e) {}
    }

    var compactSettings = Object.assign({}, state.presentationSettings);
    delete compactSettings.backgroundImage;

    try {
      localStorage.setItem(
        LIVE_PROJ_STORAGE_KEY,
        JSON.stringify({
          type: 'projection_update',
          isCasting: Boolean(state.isCasting),
          slide: currentSlide,
          settings: compactSettings,
          isBlank: state.presenterIsBlank,
          isWhite: state.presenterIsWhite,
          isCleared: state.presenterIsCleared,
          slideDir: state.stageSlideDir || 'fade',
          hasBackgroundImage: hasBgImg,
          ts: Date.now(),
        })
      );
    } catch (e) {}

    if (state.isOnline && state.deviceId) {
      try {
        fetch('./api/live-projection', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Device-Id': state.deviceId,
          },
          body: JSON.stringify({
            deviceId: state.deviceId,
            isCasting: Boolean(state.isCasting),
            slide: currentSlide,
            settings: compactSettings,
            isBlank: state.presenterIsBlank,
            isWhite: state.presenterIsWhite,
            isCleared: state.presenterIsCleared,
            slideDir: state.stageSlideDir || 'fade',
            hasBackgroundImage: hasBgImg,
          }),
        })
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (res) {
            if (res && typeof res.viewerCount === 'number' && res.viewerCount !== state.audienceViewerCount) {
              state.audienceViewerCount = res.viewerCount;
              var lbl = document.getElementById('castingViewerLabel');
              if (lbl) lbl.textContent = getCastingSubLabel();
            }
          })
          .catch(function () {});
      } catch (e) {}
    }
  }

  function findSongById(id) {
    for (var i = 0; i < state.songs.length; i++) {
      if (state.songs[i].id === id) return state.songs[i];
    }
    return null;
  }

  function findSetlistById(id) {
    for (var i = 0; i < state.setlists.length; i++) {
      if (state.setlists[i].id === id) return state.setlists[i];
    }
    return null;
  }

  function getFilteredSongs() {
    var q = state.searchQuery.trim().toLowerCase();
    return state.songs.filter(function (song) {
      if (state.keyFilter !== 'All' && song.defaultKey !== state.keyFilter) return false;
      if (!q) return true;
      if ((song.title || '').toLowerCase().indexOf(q) !== -1) return true;
      if ((song.artist || '').toLowerCase().indexOf(q) !== -1) return true;
      if ((song.defaultKey || '').toLowerCase().indexOf(q) !== -1) return true;
      return (song.sections || []).some(function (sec) {
        return (sec.rawText || '').toLowerCase().indexOf(q) !== -1;
      });
    });
  }

  function getFirstLyricSnippet(song) {
    if (!song.sections || song.sections.length === 0) return '';
    var text = Transposer.stripChordsFromText(song.sections[0].rawText || '');
    return text.split('\n').slice(0, 2).join(' / ');
  }

  function updatePresentationSettings(patch) {
    state.presentationSettings = Object.assign({}, state.presentationSettings, patch);
    Storage.savePresentationSettings(state.presentationSettings);
    if (state.presentingSongId || state.presentingSetlistId) {
      var deck = getActivePresentationDeck();
      if (state.presentingSlideIndex >= deck.slides.length) {
        state.presentingSlideIndex = Math.max(0, deck.slides.length - 1);
      }
      broadcastProjection();
    }
    render();
    scheduleAutoSync(700);
  }

  var autoSyncTimer = null;
  function scheduleAutoSync(delayMs) {
    if (!state.isOnline) return;
    if (autoSyncTimer) clearTimeout(autoSyncTimer);
    autoSyncTimer = setTimeout(function () {
      autoSyncTimer = null;
      runSync(true);
    }, typeof delayMs === 'number' ? delayMs : 400);
  }

  function refreshSavedDevices() {
    Storage.fetchSavedDevices().then(function (devices) {
      state.serverDevices = devices;
      render();
    });
  }

  function runSync(silent) {
    if (state.isSyncing) return;
    if (!state.isOnline) {
      if (!silent) {
        state.syncMessage = 'Currently offline. Changes are saved safely on this device.';
        state.syncMessageType = 'error';
        render();
      }
      return;
    }
    state.isSyncing = true;
    if (!silent) state.syncMessage = null;
    render();

    Storage.syncWithServer().then(function (result) {
      state.isSyncing = false;
      state.hasPending = Storage.hasPendingChanges();
      state.lastSyncTime = Storage.getLastSyncTime();
      if (result.success) {
        if (Array.isArray(result.songs)) state.songs = result.songs;
        if (Array.isArray(result.setlists)) {
          state.setlists = result.setlists;
          if (!state.selectedSetlistId || !findSetlistById(state.selectedSetlistId)) {
            state.selectedSetlistId = state.setlists.length > 0 ? state.setlists[0].id : null;
          }
        }
        if (result.presentationSettings && typeof result.presentationSettings === 'object') {
          var currentBg = state.presentationSettings.backgroundImage;
          state.presentationSettings = Object.assign(
            {},
            Storage.DEFAULT_PRESENTATION_SETTINGS,
            result.presentationSettings,
            { backgroundImage: result.syncedBackgroundImage !== undefined ? result.syncedBackgroundImage : currentBg }
          );
        } else if (result.syncedBackgroundImage !== undefined) {
          state.presentationSettings = Object.assign({}, state.presentationSettings, {
            backgroundImage: result.syncedBackgroundImage,
          });
        }
        state.syncMessage = result.message;
        state.syncMessageType = 'success';
        if (!silent) showToast('Saved to "' + state.deviceName + '" file');
        Storage.fetchSavedDevices().then(function (devices) {
          state.serverDevices = devices;
          render();
        });
      } else {
        state.syncMessage = result.message;
        state.syncMessageType = 'error';
      }
      render();
    });
  }

  /* --------------------------------------------------------------------------
     HTML Renderers
     -------------------------------------------------------------------------- */
  function renderHeader() {
    var statusCls = state.isSyncing
      ? 'syncing'
      : !state.isOnline
      ? 'offline'
      : state.hasPending
      ? 'pending'
      : 'online';
    var statusIcon = state.isSyncing
      ? icon('refresh', 'icon-sm spin')
      : !state.isOnline
      ? icon('cloudOff', 'icon-sm')
      : icon('cloud', 'icon-sm');
    var statusText = state.isSyncing
      ? 'Syncing'
      : !state.isOnline
      ? 'Offline'
      : state.hasPending
      ? 'Unsynced'
      : 'Synced';

    var showInstallBtn = Boolean(state.deferredPrompt) || !window.matchMedia('(display-mode: standalone)').matches;
    var isLight = state.uiTheme === 'light';

    return (
      '<header class="site-header no-print">' +
      '<div class="header-row">' +
      '<a href="#songs" class="brand-link" data-nav="songs">' +
      churchLogoSvg(32) +
      '<span class="brand-name">ABIDE Worship</span>' +
      '</a>' +
      '<nav class="main-nav" aria-label="Main navigation">' +
      '<button type="button" class="nav-btn ' + (state.activeTab === 'songs' ? 'active' : '') + '" data-nav="songs">' + icon('music', 'icon-sm') + ' Song Library</button>' +
      '<button type="button" class="nav-btn ' + (state.activeTab === 'setlists' ? 'active' : '') + '" data-nav="setlists">' + icon('list', 'icon-sm') + ' Service Setlists</button>' +
      '<button type="button" class="nav-btn ' + (state.activeTab === 'sync' ? 'active' : '') + '" data-nav="sync">' + icon('cloud', 'icon-sm') + ' Sync &amp; Share</button>' +
      '</nav>' +
      '<div class="header-actions">' +
      '<button type="button" class="status-chip ' + statusCls + '" id="headerSyncBtn" title="Sync status">' +
      statusIcon +
      '<span class="desktop-label">' + statusText + '</span>' +
      '</button>' +
      '<button type="button" class="btn btn-secondary" id="headerQrBtn" title="Website QR Code" aria-label="Website QR Code">' +
      icon('qrCode', 'icon-sm') +
      '<span class="desktop-label">QR</span>' +
      '</button>' +
      (showInstallBtn
        ? '<button type="button" class="btn btn-secondary" id="installAppBtn" title="Install offline app">' + icon('download', 'icon-sm') + '<span class="desktop-label">Install</span></button>'
        : '') +
      '<button type="button" class="btn btn-secondary theme-toggle-btn" id="themeToggleBtn" title="Switch to ' + (isLight ? 'dark' : 'light') + ' mode" aria-label="Toggle color theme">' +
      icon(isLight ? 'moon' : 'sun', 'icon') +
      '</button>' +
      '</div>' +
      '</div>' +
      '</header>'
    );
  }

  function renderMobileNav() {
    return (
      '<nav class="mobile-nav no-print" aria-label="Mobile navigation">' +
      '<button type="button" class="mobile-nav-btn ' + (state.activeTab === 'songs' ? 'active' : '') + '" data-nav="songs">' + icon('music', 'icon-sm') + '<span>Songs</span></button>' +
      '<button type="button" class="mobile-nav-btn ' + (state.activeTab === 'setlists' ? 'active' : '') + '" data-nav="setlists">' + icon('list', 'icon-sm') + '<span>Setlists</span></button>' +
      '<button type="button" class="mobile-nav-btn ' + (state.activeTab === 'sync' ? 'active' : '') + '" data-nav="sync">' + icon('cloud', 'icon-sm') + '<span>Sync</span></button>' +
      '</nav>'
    );
  }

  function renderSongsView() {
    var filtered = getFilteredSongs();

    var html = '<main class="page-container">';
    // Hero banner
    html +=
      '<section class="hero-banner">' +
      '<div class="hero-left">' +
      '<div class="hero-logo-box">' + churchLogoSvg(56) + '</div>' +
      '<div>' +
      '<h1 class="hero-title">ABIDE Worship</h1>' +
      '<p class="hero-subtitle">Offline-first song library with instant key transposition, projection slides with custom backgrounds, and service setlist exports.</p>' +
      '</div>' +
      '</div>' +
      '<div class="hero-actions">' +
      '<button type="button" class="btn btn-primary btn-lg" id="newSongBtn">' + icon('plus', 'icon-sm') + ' Add Song</button>' +
      '<button type="button" class="btn btn-secondary btn-lg" data-nav="setlists">' + icon('list', 'icon-sm') + ' Open Setlists</button>' +
      '</div>' +
      '</section>';

    // Search & filter bar
    html +=
      '<section class="toolbar">' +
      '<div class="search-wrap">' +
      '<span class="search-icon">' + icon('search', 'icon') + '</span>' +
      '<input type="text" id="songSearchInput" class="search-input" placeholder="Search title, lyrics, or artist..." value="' + escapeHtml(state.searchQuery) + '" />' +
      (state.searchQuery
        ? '<button type="button" class="search-clear" id="clearSearchBtn">Clear</button>'
        : '') +
      '</div>' +
      '<div class="filter-group">' +
      '<div class="filter-pill key-pill">' +
      '<label for="keyFilterSelect">Key:</label>' +
      '<select id="keyFilterSelect">' +
      '<option value="All">All Keys</option>' +
      Transposer.COMMON_KEYS.map(function (k) {
        return '<option value="' + escapeHtml(k) + '"' + (state.keyFilter === k ? ' selected' : '') + '>' + escapeHtml(k) + '</option>';
      }).join('') +
      '</select>' +
      '</div>' +
      '</div>' +
      '</section>';

    html +=
      '<div class="count-bar">' +
      '<span>Showing <strong style="color:var(--text-primary)">' + filtered.length + '</strong> of ' + state.songs.length + ' songs</span>' +
      (state.keyFilter !== 'All' || state.searchQuery
        ? '<button type="button" class="btn btn-ghost" id="resetFiltersBtn">Reset filters</button>'
        : '<span>Available offline anytime</span>') +
      '</div>';

    if (filtered.length === 0) {
      var noSongsYet = state.songs.length === 0;
      html +=
        '<div class="empty-state">' +
        icon('music', 'icon-lg') +
        '<h3>' + (noSongsYet ? 'Your song library is empty' : 'No worship songs match your search') + '</h3>' +
        '<p>' + (noSongsYet ? 'Add your own songs with lyrics and chords to start building your library and presentation slides.' : 'Try a different lyric phrase, clear your filters, or add a new song to your church library.') + '</p>' +
        '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">' +
        (noSongsYet ? '' : '<button type="button" class="btn btn-secondary" id="emptyResetBtn">Clear Filters</button>') +
        '<button type="button" class="btn btn-primary" id="emptyAddSongBtn">' + icon('plus', 'icon-sm') + ' Add Song</button>' +
        '</div>' +
        '</div>';
    } else {
      html += '<section class="songs-grid">';
      filtered.forEach(function (song) {
        var snippet = getFirstLyricSnippet(song);
        var themesLabel = (song.themes || []).slice(0, 3).join(' • ') || 'Worship';
        html +=
          '<article class="song-card" data-open-song="' + escapeHtml(song.id) + '">' +
          '<div>' +
          '<div class="song-card-top">' +
          '<span class="key-badge">Key ' + escapeHtml(song.defaultKey) + '</span>' +
          '<span style="color:var(--text-faint);font-size:11px">' + (song.tempo ? escapeHtml(song.tempo) + ' BPM' : escapeHtml(song.timeSignature || '4/4')) + '</span>' +
          '</div>' +
          '<h3 class="song-title">' + escapeHtml(song.title) + '</h3>' +
          '<p class="song-artist">' + escapeHtml(song.artist || 'Unknown Artist') + '</p>' +
          (snippet ? '<p class="song-snippet">&ldquo;' + escapeHtml(snippet) + '&rdquo;</p>' : '') +
          '</div>' +
          '<div class="song-card-bottom">' +
          '<span class="song-themes">' + escapeHtml(themesLabel) + '</span>' +
          '<div class="card-actions">' +
          '<button type="button" class="btn btn-secondary" data-open-song="' + escapeHtml(song.id) + '">Chords</button>' +
          '<button type="button" class="btn btn-primary" data-present-song="' + escapeHtml(song.id) + '">' + icon('play', 'icon-sm') + ' Present</button>' +
          '</div>' +
          '</div>' +
          '</article>';
      });
      html += '</section>';
    }

    html += '</main>';
    return html;
  }

  function renderSetlistsView() {
    var filteredSetlists = state.setlists.filter(function (sl) {
      if (state.setlistServiceFilter === 'All') return true;
      return sl.serviceType === state.setlistServiceFilter;
    });

    var activeSetlist = findSetlistById(state.selectedSetlistId) || filteredSetlists[0] || state.setlists[0] || null;
    if (activeSetlist && state.selectedSetlistId !== activeSetlist.id) {
      state.selectedSetlistId = activeSetlist.id;
    }

    var totalMinutes = 0;
    if (activeSetlist && activeSetlist.items) {
      activeSetlist.items.forEach(function (it) {
        totalMinutes += Number(it.durationMinutes) || 0;
      });
    }

    var html = '<div class="setlists-layout">';

    // Sidebar
    html +=
      '<aside class="setlists-sidebar">' +
      '<div class="sidebar-header">' +
      '<h2 class="sidebar-title">' + icon('list', 'icon-sm') + ' Service Setlists</h2>' +
      '<button type="button" class="btn btn-primary" id="newSetlistBtn">' + icon('plus', 'icon-sm') + ' New</button>' +
      '</div>' +
      '<div class="sidebar-filter">' +
      '<select class="select" id="serviceFilterSelect">' +
      '<option value="All"' + (state.setlistServiceFilter === 'All' ? ' selected' : '') + '>All Service Types</option>' +
      Data.SERVICE_TYPES.map(function (st) {
        return '<option value="' + escapeHtml(st) + '"' + (state.setlistServiceFilter === st ? ' selected' : '') + '>' + escapeHtml(st) + '</option>';
      }).join('') +
      '</select>' +
      '</div>' +
      '<div class="sidebar-list">';

    if (filteredSetlists.length === 0) {
      html += '<div style="padding:18px;text-align:center;font-size:12px;color:var(--text-faint)">No setlists for this service type yet.</div>';
    } else {
      filteredSetlists.forEach(function (sl) {
        var isActive = activeSetlist && sl.id === activeSetlist.id;
        html +=
          '<button type="button" class="setlist-item-card ' + (isActive ? 'active' : '') + '" data-select-setlist="' + escapeHtml(sl.id) + '">' +
          '<div class="setlist-card-row">' +
          '<span class="setlist-card-name">' + escapeHtml(sl.name) + '</span>' +
          '<span style="font-size:11px;color:var(--text-faint)">' + (sl.items ? sl.items.length : 0) + ' items</span>' +
          '</div>' +
          '<div class="setlist-card-meta">' + escapeHtml(sl.date || '') + ' • ' + escapeHtml(sl.serviceType || '') + '</div>' +
          '</button>';
      });
    }

    html += '</div></aside>';

    // Main setlist detail
    html += '<section class="setlists-main">';
    if (!activeSetlist) {
      html +=
        '<div style="padding:40px">' +
        '<div class="empty-state">' +
        icon('list', 'icon-lg') +
        '<h3>No service setlist selected</h3>' +
        '<p>Create a setlist for Morning Worship, Afternoon Service, or midweek prayer to build your order of service and export PDFs.</p>' +
        '<button type="button" class="btn btn-primary" id="emptyNewSetlistBtn">' + icon('plus', 'icon-sm') + ' Create Setlist</button>' +
        '</div></div>';
    } else {
      var confirmDel = state.confirmDeleteSetlistId === activeSetlist.id;
      html +=
        '<div class="setlist-banner">' +
        '<div>' +
        '<h1>' + escapeHtml(activeSetlist.name) + '</h1>' +
        '<div class="setlist-banner-meta">' +
        '<span>' + escapeHtml(activeSetlist.date || '') + '</span>' +
        '<span>•</span>' +
        '<span style="color:var(--text-indigo);font-weight:700">' + escapeHtml(activeSetlist.serviceType || '') + '</span>' +
        (activeSetlist.theme ? '<span>•</span><span>Theme: ' + escapeHtml(activeSetlist.theme) + '</span>' : '') +
        '<span>•</span><span>' + totalMinutes + ' min est.</span>' +
        '</div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
        '<button type="button" class="btn btn-primary" id="presentSetlistBtn">' + icon('play', 'icon-sm') + ' Present Service</button>' +
        '<button type="button" class="btn btn-secondary" id="exportChordPdfBtn">' + icon('fileText', 'icon-sm') + ' Chord PDF</button>' +
        '<button type="button" class="btn btn-secondary" id="exportLyricPdfBtn">' + icon('download', 'icon-sm') + ' Lyrics PDF</button>' +
        '<button type="button" class="btn btn-secondary" id="exportTxtBtn">' + icon('download', 'icon-sm') + ' .TXT</button>' +
        '<button type="button" class="btn btn-ghost" id="editSetlistBtn" title="Edit setlist details">' + icon('edit', 'icon-sm') + '</button>' +
        (confirmDel
          ? '<button type="button" class="btn btn-danger" id="confirmDeleteSetlistBtn">Delete?</button><button type="button" class="btn btn-ghost" id="cancelDeleteSetlistBtn">Cancel</button>'
          : '<button type="button" class="btn btn-ghost" id="deleteSetlistBtn" title="Delete setlist" style="color:var(--text-red)">' + icon('trash', 'icon-sm') + '</button>') +
        '</div>' +
        '</div>';

      html +=
        '<div class="setlist-order-wrap">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">' +
        '<h3 style="margin:0;font-size:13px;font-weight:800;letter-spacing:0.05em;text-transform:uppercase;color:var(--text-muted)">Order of Service</h3>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<button type="button" class="btn btn-primary" id="addSongToSetlistBtn">' + icon('plus', 'icon-sm') + ' Add Song</button>' +
        '<button type="button" class="btn btn-secondary" id="addInterludeBtn">' + icon('music', 'icon-sm') + ' Add Interlude</button>' +
        '<button type="button" class="btn btn-secondary" id="addLiturgyBtn">' + icon('bookOpen', 'icon-sm') + ' Add Prayer / Reading</button>' +
        '</div>' +
        '</div>';

      var items = activeSetlist.items || [];
      if (items.length === 0) {
        html +=
          '<div class="empty-state">' +
          '<p>This setlist is empty. Add songs, scriptures, or prayers to build the service order.</p>' +
          '</div>';
      } else {
        items.forEach(function (item, idx) {
          var isSong = item.type === 'song' && item.songId;
          var linkedSong = isSong ? findSongById(item.songId) : null;
          var currentKey = item.targetKey || (linkedSong ? linkedSong.defaultKey : '');

          html +=
            '<div class="order-row">' +
            '<div class="order-controls">' +
            '<button type="button" data-move-item="' + idx + '" data-dir="-1"' + (idx === 0 ? ' disabled' : '') + ' title="Move up">' + icon('chevronUp', 'icon-sm') + '</button>' +
            '<button type="button" data-move-item="' + idx + '" data-dir="1"' + (idx === items.length - 1 ? ' disabled' : '') + ' title="Move down">' + icon('chevronDown', 'icon-sm') + '</button>' +
            '</div>' +
            '<span class="order-num">' + (idx + 1) + '.</span>' +
            '<div class="order-body">' +
            '<div class="order-title-line">' +
            '<span class="type-badge ' + (isSong ? '' : 'non-song') + '">' + escapeHtml(item.type) + '</span>' +
            '<span class="order-title">' + escapeHtml(item.title) + '</span>' +
            '</div>' +
            '<div class="order-sub">' +
            (isSong && linkedSong
              ? escapeHtml(linkedSong.artist || '') + ' • ' + (item.durationMinutes || 5) + ' min' + (item.notes ? ' • ' + escapeHtml(item.notes) : '')
              : (item.content
                  ? escapeHtml(item.content) + (item.durationMinutes ? ' • ' + item.durationMinutes + ' min' : '')
                  : (item.type === 'interlude' ? 'Instrumental break' + (item.durationMinutes ? ' • ' : '') : '') +
                    (item.durationMinutes ? item.durationMinutes + ' min' : ''))) +
            '</div>' +
            '</div>' +
            (isSong && linkedSong
              ? '<div class="key-override"><span>Key:</span>' +
                '<select data-item-key="' + escapeHtml(item.id) + '">' +
                Transposer.ALL_KEYS.map(function (k) {
                  return '<option value="' + escapeHtml(k) + '"' + (currentKey === k ? ' selected' : '') + '>' + escapeHtml(k) + (k === linkedSong.defaultKey ? ' (orig)' : '') + '</option>';
                }).join('') +
                '</select></div>' +
                '<button type="button" class="btn btn-ghost" data-present-setlist-song="' + escapeHtml(linkedSong.id) + '" title="Present from this song in setlist">' + icon('play', 'icon-sm') + '</button>'
              : '') +
            '<button type="button" class="btn btn-ghost" data-remove-item="' + escapeHtml(item.id) + '" title="Remove item" style="color:var(--text-red)">' + icon('trash2', 'icon-sm') + '</button>' +
            '</div>';
        });
      }
      html += '</div>';
    }
    html += '</section></div>';
    return html;
  }

  function renderSyncView() {
    var shareUrl = window.location.origin + window.location.pathname;
    var q = Storage.getPendingQueue();
    var pendingTotal =
      q.modifiedSongIds.length +
      q.deletedSongIds.length +
      q.modifiedSetlistIds.length +
      q.deletedSetlistIds.length;

    return (
      '<main class="page-container page-narrow">' +
      '<section class="card">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap">' +
      '<div style="display:flex;align-items:center;gap:14px">' +
      '<div class="status-icon-box ' + (state.isOnline ? 'online' : 'offline') + '">' +
      icon(state.isOnline ? 'wifi' : 'wifiOff', 'icon-lg') +
      '</div>' +
      '<div>' +
      '<h2 class="card-title">' + (state.isOnline ? 'Auto-Saving to Device File' : 'Offline Mode Active') + '</h2>' +
      '<p class="card-desc">' +
      (state.isOnline
        ? 'Songs, setlists, and uploaded photos added on this device are saved in this device\'s own separate file.'
        : 'Everything you add stays stored safely on this device and will save to its own server file when back online.') +
      '</p>' +
      '</div>' +
      '</div>' +
      '<button type="button" class="btn btn-primary btn-lg" id="syncNowBtn"' + (state.isSyncing ? ' disabled' : '') + '>' +
      icon('refresh', state.isSyncing ? 'icon-sm spin' : 'icon-sm') +
      (state.isSyncing ? ' Saving...' : ' Save Now') +
      '</button>' +
      '</div>' +
      (state.syncMessage
        ? '<div class="feedback-box ' + (state.syncMessageType === 'error' ? 'error' : 'success') + '">' + escapeHtml(state.syncMessage) + '</div>'
        : '') +
      '<div class="metrics-grid">' +
      '<div><span class="metric-label">Device Songs</span><span class="metric-value tabular">' + state.songs.length + '</span></div>' +
      '<div><span class="metric-label">Device Setlists</span><span class="metric-value tabular">' + state.setlists.length + '</span></div>' +
      '<div><span class="metric-label">Pending Saves</span><span class="metric-value tabular" style="color:' + (pendingTotal > 0 ? 'var(--text-amber)' : 'var(--text-emerald)') + '">' + (pendingTotal > 0 ? pendingTotal + ' pending' : 'Up to date') + '</span></div>' +
      '<div><span class="metric-label">Last Saved</span><span class="metric-value" style="font-size:14px">' + escapeHtml(formatTimeAgo(state.lastSyncTime)) + '</span></div>' +
      '</div>' +
      '</section>' +

      '<section class="card">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">' +
      '<h2 class="card-title">' + icon('smartphone', 'icon-sm') + ' Separate Device File Saver</h2>' +
      '<span class="mono" style="font-size:11px;color:var(--text-muted)">ID: ' + escapeHtml(state.deviceId) + '</span>' +
      '</div>' +
      '<p class="card-desc">Each device keeps its own separate save file so changes on one phone or laptop never overwrite another device.</p>' +
      '<form id="deviceNameForm" style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<input type="text" class="input" id="deviceNameInput" style="flex:1;min-width:180px" value="' + escapeHtml(state.deviceNameDraft) + '" placeholder="e.g. Sound Booth Laptop, Worship iPhone" />' +
      '<button type="submit" class="btn btn-secondary" id="saveDeviceNameBtn">' + icon('check', 'icon-sm') + ' Save Device Name</button>' +
      '</form>' +
      (state.serverDevices.length > 0
        ? '<div style="display:flex;flex-direction:column;gap:8px;margin-top:4px">' +
          '<div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted)">Saved Device Files (' + state.serverDevices.length + ')</div>' +
          state.serverDevices.map(function (dev) {
            var isMe = dev.deviceId === state.deviceId;
            return (
              '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 12px;border-radius:var(--radius-md);border:1px solid ' + (isMe ? 'var(--indigo-500)' : 'var(--border)') + ';background:var(--bg-surface-alt)">' +
              '<div style="min-width:0">' +
              '<div style="font-size:13px;font-weight:700;color:var(--text-primary)">' +
              escapeHtml(dev.deviceName || dev.deviceId) +
              (isMe ? ' <span style="font-size:11px;font-weight:600;color:var(--text-indigo)">(This Device)</span>' : '') +
              '</div>' +
              '<div style="font-size:11px;color:var(--text-muted);margin-top:2px">' +
              dev.songCount + ' songs · ' + dev.setlistCount + ' setlists' +
              (dev.hasBackgroundImage ? ' · Custom Photo' : '') +
              ' · Saved ' + escapeHtml(formatTimeAgo(dev.lastUpdated)) +
              '</div>' +
              '</div>' +
              '<a class="btn btn-secondary" href="' + escapeHtml(Storage.getDeviceExportUrl(dev.deviceId)) + '" download>' + icon('download', 'icon-sm') + ' Download File</a>' +
              '</div>'
            );
          }).join('') +
          '</div>'
        : '') +
      '</section>' +

      '<section class="card">' +
      '<h2 class="card-title">' + icon('qrCode', 'icon-sm') + ' Share Website &amp; QR Code</h2>' +
      '<p class="card-desc">Scan this QR code with any phone camera or share the link so musicians, vocalists, and media volunteers can open the website instantly.</p>' +
      '<div class="share-qr-layout">' +
      '<button type="button" class="qr-preview-btn" id="syncQrPreviewBtn" title="Enlarge Website QR Code">' +
      (QR ? QR.renderSvgString(shareUrl, { margin: 2 }) : '') +
      '</button>' +
      '<div class="share-qr-details">' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<input type="text" readonly class="input mono" style="flex:1;min-width:200px" value="' + escapeHtml(shareUrl) + '" />' +
      '<button type="button" class="btn btn-secondary" id="copyShareUrlBtn">' + icon('copy', 'icon-sm') + ' Copy Link</button>' +
      '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button type="button" class="btn btn-primary" id="openQrModalBtn">' + icon('qrCode', 'icon-sm') + ' Enlarge QR</button>' +
      '<button type="button" class="btn btn-secondary" id="downloadSyncQrPngBtn">' + icon('download', 'icon-sm') + ' Download QR PNG</button>' +
      (navigator.share
        ? '<button type="button" class="btn btn-secondary" id="nativeShareBtn">' + icon('share', 'icon-sm') + ' Share</button>'
        : '') +
      '</div>' +
      '</div>' +
      '</div>' +
      '</section>' +

      '<section class="card">' +
      '<h2 class="card-title">' + icon('download', 'icon-sm') + ' Offline Backup &amp; Restore</h2>' +
      '<p class="card-desc">Export this device\'s saved songs, setlists, and background photo as a JSON file, or import a backup onto this device anytime.</p>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
      '<button type="button" class="btn btn-secondary" id="exportBackupBtn">' + icon('download', 'icon-sm') + ' Export This Device JSON</button>' +
      '<label class="btn btn-secondary" style="cursor:pointer">' + icon('upload', 'icon-sm') + ' Import Backup JSON<input type="file" id="importBackupInput" accept="application/json" style="display:none" /></label>' +
      '</div>' +
      '</section>' +

      '<div class="trust-notice">' +
      icon('shield', 'icon-lg') +
      '<div><strong style="color:var(--text-primary)">Separate Device File Guarantee:</strong> Every device gets its own isolated save folder and offline IndexedDB cache, so files added on one device stay safely separated from other devices.</div>' +
      '</div>' +
      '</main>'
    );
  }

  /* --------------------------------------------------------------------------
     Modals: Song Detail / Transposer, Song Edit, Setlist Form, Picker, Liturgy, iOS Guide
     -------------------------------------------------------------------------- */
  function renderSongDetailModal() {
    if (!state.detailSongId) return '';
    var song = findSongById(state.detailSongId);
    if (!song) return '';
    var key = state.detailKey || song.defaultKey;
    var capoOptions = Transposer.getCapoOptions(key);
    var confirmDel = state.confirmDeleteSongId === song.id;

    var html =
      '<div class="modal-backdrop" id="songDetailBackdrop">' +
      '<div class="modal-card">' +
      '<div class="modal-header">' +
      '<div style="min-width:0">' +
      '<h2 class="truncate">' + escapeHtml(song.title) + '</h2>' +
      '<div style="font-size:12px;color:var(--text-muted);margin-top:2px">' +
      escapeHtml(song.artist || 'Unknown Artist') +
      (song.tempo ? ' • ' + escapeHtml(song.tempo) + ' BPM' : '') +
      (song.ccli ? ' • CCLI ' + escapeHtml(song.ccli) : '') +
      '</div>' +
      '</div>' +
      '<div class="modal-header-actions">' +
      '<button type="button" class="btn btn-primary" data-present-song="' + escapeHtml(song.id) + '">' + icon('play', 'icon-sm') + ' Present</button>' +
      '<button type="button" class="btn btn-secondary" id="editDetailSongBtn">' + icon('edit', 'icon-sm') + ' Edit</button>' +
      (confirmDel
        ? '<button type="button" class="btn btn-danger" id="confirmDeleteSongBtn">Delete?</button><button type="button" class="btn btn-ghost" id="cancelDeleteSongBtn">Cancel</button>'
        : '<button type="button" class="btn btn-ghost" id="deleteDetailSongBtn" title="Delete song" style="color:var(--text-red)">' + icon('trash', 'icon-sm') + '</button>') +
      '<button type="button" class="btn btn-ghost" id="closeDetailModalBtn" aria-label="Close">' + icon('x', 'icon') + '</button>' +
      '</div>' +
      '</div>';

    // Transposer bar
    html +=
      '<div class="transposer-bar">' +
      '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
      '<div class="key-stepper">' +
      '<button type="button" id="transposeDownBtn" title="Transpose down 1 semitone">' + icon('minus', 'icon-sm') + '</button>' +
      '<select id="transposeKeySelect">' +
      Transposer.ALL_KEYS.map(function (k) {
        return '<option value="' + escapeHtml(k) + '"' + (key === k ? ' selected' : '') + '>' + escapeHtml(k) + '</option>';
      }).join('') +
      '</select>' +
      '<button type="button" id="transposeUpBtn" title="Transpose up 1 semitone">' + icon('plus', 'icon-sm') + '</button>' +
      '</div>' +
      (key !== song.defaultKey
        ? '<button type="button" class="btn btn-ghost" id="resetKeyBtn">Reset (' + escapeHtml(song.defaultKey) + ')</button>'
        : '') +
      '<button type="button" class="btn ' + (state.detailShowCapo ? 'btn-primary' : 'btn-secondary') + '" id="toggleCapoBtn">Capo Helper</button>' +
      '</div>' +
      '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
      '<div class="segmented">' +
      '<button type="button" id="modeChordsBtn" class="' + (state.detailShowChords ? 'active' : '') + '">Chords &amp; Lyrics</button>' +
      '<button type="button" id="modeLyricsBtn" class="' + (!state.detailShowChords ? 'active' : '') + '">Lyrics Only</button>' +
      '</div>' +
      '<div class="segmented">' +
      '<button type="button" id="modeGuitarBtn" class="' + (state.detailInstrument !== 'piano' ? 'active' : '') + '">Guitar</button>' +
      '<button type="button" id="modePianoBtn" class="' + (state.detailInstrument === 'piano' ? 'active' : '') + '">Piano</button>' +
      '</div>' +
      '<button type="button" class="btn btn-secondary" id="openAddToSetBtn">' + icon('plus', 'icon-sm') + ' Add to Set</button>' +
      '<button type="button" class="btn btn-secondary" id="exportSingleTxtBtn">' + icon('download', 'icon-sm') + ' .TXT</button>' +
      '</div>' +
      '</div>';

    if (state.detailShowCapo) {
      html +=
        '<div class="capo-panel">' +
        '<strong style="color:var(--text-indigo)">Capo Shapes for Key of ' + escapeHtml(key) + ':</strong>' +
        (capoOptions.length > 0
          ? capoOptions.map(function (opt) {
              return (
                '<span class="capo-chip"><strong>' +
                escapeHtml(opt.notes) +
                '</strong> → play <strong>' +
                escapeHtml(opt.openChordShape) +
                '</strong> shapes</span>'
              );
            }).join('')
          : '<span>No standard capo shapes available.</span>') +
        '</div>';
    }

    html += '<div class="modal-body">';
    if (song.notes) {
      html += '<div class="song-notes-box">Band Note: ' + escapeHtml(song.notes) + '</div>';
    }

    if (state.detailShowChords && typeof Transposer.getGuitarAndPianoChordsForText === 'function') {
      var chordCards = Transposer.getGuitarAndPianoChordsForText(song.sections || [], song.defaultKey, key);
      var isPiano = state.detailInstrument === 'piano';
      if (chordCards.length > 0) {
        html +=
          '<div class="instrument-chords-panel">' +
          '<div class="instrument-chords-head">' +
          '<strong>' + (isPiano ? '🎹 Piano Chord Voicings' : '🎸 Guitar Chord Shapes') + ' (Key of ' + escapeHtml(key) + ')</strong>' +
          '<span>Auto-matched to your active key</span>' +
          '</div>' +
          '<div class="instrument-chords-grid">' +
          chordCards.map(function (c) {
            var val = isPiano ? c.piano : c.guitar;
            return (
              '<div class="instrument-chord-card">' +
              '<div class="chord-card-name">' + escapeHtml(c.chord) + '</div>' +
              (val ? '<div class="chord-card-meta"><span class="mono" style="font-size:12px;font-weight:700;color:var(--text-primary)">' + escapeHtml(val) + '</span></div>' : '<div class="chord-card-meta" style="color:var(--text-faint)">Standard shape</div>') +
              '</div>'
            );
          }).join('') +
          '</div>' +
          '</div>';
      }
    }

    (song.sections || []).forEach(function (sec, idx) {
      html += '<div class="song-section-block"><div class="section-heading">' + escapeHtml(sec.name) + '</div>';
      var text = sec.rawText || '';
      if (text.trim() && text.indexOf('[') === -1) {
        text = Transposer.autoAddChordsToRawText(text, song.defaultKey || 'G', sec.type, idx);
      }
      if (key !== song.defaultKey) {
        text = Transposer.transposeRawText(text, song.defaultKey, key);
      }
      text.split('\n').forEach(function (line) {
        if (state.detailShowChords) {
          html += renderChordsUnderLyricsHtml(line);
        } else {
          var clean = Transposer.stripChordsFromText(line);
          html += '<div class="lyric-line">' + escapeHtml(clean) + '</div>';
        }
      });
      html += '</div>';
    });

    html += '</div></div></div>';
    return html;
  }

  function renderChordsUnderLyricsHtml(rawLine) {
    if (!rawLine || !rawLine.trim()) {
      return '<div class="lyric-spacer"></div>';
    }
    if (rawLine.indexOf('[') === -1) {
      return '<div class="lyric-line">' + escapeHtml(rawLine) + '</div>';
    }

    // Parse raw line into ordered segments: each has optional chord and trailing lyric text
    var regex = /\[([^\]]+)\]/g;
    var lastIndex = 0;
    var segments = [];
    var match;

    while ((match = regex.exec(rawLine)) !== null) {
      var before = rawLine.slice(lastIndex, match.index);
      if (before.length > 0) {
        if (segments.length === 0) {
          segments.push({ chord: '', lyric: before });
        } else {
          segments[segments.length - 1].lyric += before;
        }
      }
      segments.push({ chord: match[1].trim(), lyric: '' });
      lastIndex = regex.lastIndex;
    }
    var tail = rawLine.slice(lastIndex);
    if (tail.length > 0) {
      if (segments.length === 0) {
        segments.push({ chord: '', lyric: tail });
      } else {
        segments[segments.length - 1].lyric += tail;
      }
    }

    // Split multi-word lyrics inside segments so lines wrap cleanly while keeping chords under exact syllables
    var tokens = [];
    segments.forEach(function (seg) {
      var parts = seg.lyric.match(/\S+|\s+/g);
      if (!parts || parts.length === 0) {
        tokens.push({ chord: seg.chord, lyric: '' });
        return;
      }
      var chordPlaced = false;
      for (var i = 0; i < parts.length; i++) {
        var part = parts[i];
        var isSpace = /^\s+$/.test(part);
        if (!chordPlaced && !isSpace && seg.chord) {
          tokens.push({ chord: seg.chord, lyric: part });
          chordPlaced = true;
        } else if (!chordPlaced && i === parts.length - 1 && seg.chord) {
          tokens.push({ chord: seg.chord, lyric: part });
          chordPlaced = true;
        } else {
          tokens.push({ chord: '', lyric: part });
        }
      }
    });

    var out = '<div class="chord-lyric-row">';
    tokens.forEach(function (tok) {
      if (!tok.chord && /^\s+$/.test(tok.lyric)) {
        out += '<span class="chord-lyric-space">&nbsp;</span>';
      } else {
        var lyricText = tok.lyric ? escapeHtml(tok.lyric) : '&nbsp;';
        var chordHtml = tok.chord
          ? '<span class="chord-under-pill">' + escapeHtml(tok.chord) + '</span>'
          : '<span class="chord-under-empty">&nbsp;</span>';
        out +=
          '<span class="chord-lyric-col">' +
          '<span class="lyric-above-text">' + lyricText + '</span>' +
          chordHtml +
          '</span>';
      }
    });
    out += '</div>';
    return out;
  }

  function renderAddToSetModal() {
    if (!state.showAddToSetModal || !state.detailSongId) return '';
    var song = findSongById(state.detailSongId);
    if (!song) return '';
    var key = state.detailKey || song.defaultKey;

    return (
      '<div class="modal-backdrop" id="addToSetBackdrop" style="z-index:55">' +
      '<div class="modal-card modal-sm">' +
      '<div class="modal-header">' +
      '<h3>Add to Service Setlist</h3>' +
      '<button type="button" class="btn btn-ghost" id="closeAddToSetBtn">' + icon('x', 'icon') + '</button>' +
      '</div>' +
      '<div class="modal-body">' +
      '<p style="margin:0;font-size:12px;color:var(--text-muted)">Add <strong>' + escapeHtml(song.title) + '</strong> in key <strong>' + escapeHtml(key) + '</strong> to:</p>' +
      state.setlists.map(function (sl) {
        return (
          '<button type="button" class="btn btn-secondary" style="justify-content:space-between;width:100%" data-confirm-add-to-set="' + escapeHtml(sl.id) + '">' +
          '<span>' + escapeHtml(sl.name) + '</span>' +
          '<span style="font-size:11px;color:var(--text-faint)">' + escapeHtml(sl.serviceType) + '</span>' +
          '</button>'
        );
      }).join('') +
      '</div></div></div>'
    );
  }

  function renderSongEditModal() {
    var draft = state.editingSong;
    if (!draft) return '';
    var isNew = !findSongById(draft.id);

    var isPresentingNow = Boolean(state.presentingSongId || state.presentingSetlistId);
    var html =
      '<div class="modal-backdrop' + (isPresentingNow ? ' is-top' : '') + '" id="songEditBackdrop">' +
      '<div class="modal-card">' +
      '<div class="modal-header">' +
      '<h2>' + (isNew ? 'Add New Worship Song' : 'Edit Song') + '</h2>' +
      '<button type="button" class="btn btn-ghost" id="closeSongEditBtn">' + icon('x', 'icon') + '</button>' +
      '</div>' +
      '<form id="songEditForm" class="modal-body">' +
      '<div class="form-grid">' +
      '<div class="form-field"><label>Song Title *</label><input type="text" required class="input" id="editTitle" value="' + escapeHtml(draft.title) + '" placeholder="e.g. Great Is Thy Faithfulness" /></div>' +
      '<div class="form-field"><label>Artist / Composer</label><input type="text" class="input" id="editArtist" value="' + escapeHtml(draft.artist) + '" placeholder="e.g. Chris Tomlin" /></div>' +
      '<div class="form-field"><label>Original Key</label><select class="select" id="editKey">' +
      Transposer.ALL_KEYS.map(function (k) {
        return '<option value="' + escapeHtml(k) + '"' + (draft.defaultKey === k ? ' selected' : '') + '>' + escapeHtml(k) + '</option>';
      }).join('') +
      '</select></div>' +
      '<div class="form-field"><label>Tempo (BPM)</label><input type="number" class="input" id="editTempo" value="' + escapeHtml(draft.tempo || '') + '" placeholder="72" /></div>' +
      '<div class="form-field"><label>CCLI Number</label><input type="text" class="input" id="editCcli" value="' + escapeHtml(draft.ccli || '') + '" placeholder="Optional" /></div>' +
      '<div class="form-field"><label>Themes (comma separated)</label><input type="text" class="input" id="editThemes" value="' + escapeHtml((draft.themes || []).join(', ')) + '" placeholder="Praise, Grace, Hymn" /></div>' +
      '</div>' +
      '<div class="form-field"><label>Band / Arrangement Notes</label><input type="text" class="input" id="editNotes" value="' + escapeHtml(draft.notes || '') + '" placeholder="Optional guidance for musicians" /></div>' +
      '<label class="toggle-row" style="padding:10px 12px;border-radius:10px;border:1px solid var(--border);background:var(--bg-subtle)">' +
      '<span style="font-size:12px;font-weight:600">Automatically add Guitar &amp; Piano chords for lyrics without chords</span>' +
      '<input type="checkbox" id="editAutoChords"' + (draft.autoChords !== false ? ' checked' : '') + ' />' +
      '</label>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">' +
      '<strong style="font-size:13px">Sections (paste lyrics or chords — auto-adds Guitar &amp; Piano chords)</strong>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button type="button" class="btn btn-secondary" id="autoGenerateChordsBtn">' + icon('sliders', 'icon-sm') + ' Add Chords Now</button>' +
      '<button type="button" class="btn btn-secondary" id="addInterludeSectionBtn">' + icon('music', 'icon-sm') + ' + Interlude</button>' +
      '<button type="button" class="btn btn-secondary" id="addSectionBtn">' + icon('plus', 'icon-sm') + ' Add Section</button>' +
      '</div>' +
      '</div>';

    (draft.sections || []).forEach(function (sec, idx) {
      html +=
        '<div class="section-editor-card">' +
        '<div class="section-editor-row">' +
        '<input type="text" class="input" data-sec-name="' + idx + '" value="' + escapeHtml(sec.name) + '" placeholder="Verse 1" style="flex:1;min-width:140px" />' +
        '<select class="select" data-sec-type="' + idx + '" style="width:136px">' +
        ['verse', 'chorus', 'pre-chorus', 'bridge', 'interlude', 'intro', 'tag', 'outro'].map(function (t) {
          return '<option value="' + t + '"' + (sec.type === t ? ' selected' : '') + '>' + t + '</option>';
        }).join('') +
        '</select>' +
        (draft.sections.length > 1
          ? '<button type="button" class="btn btn-ghost" data-remove-sec="' + idx + '" style="color:var(--text-red)">' + icon('trash', 'icon-sm') + '</button>'
          : '') +
        '</div>' +
        '<textarea class="textarea mono" rows="4" data-sec-text="' + idx + '" placeholder="' + (sec.type === 'interlude' || sec.type === 'intro' ? '[G]   [D]   [Em]   [C] (optional chords or cues)' : '[G] Amazing grace how [C] sweet the [G] sound') + '">' + escapeHtml(sec.rawText) + '</textarea>' +
        '</div>';
    });

    html +=
      '<div class="modal-footer" style="padding:14px 0 0;border-top:1px solid var(--border)">' +
      '<button type="button" class="btn btn-secondary" id="cancelSongEditBtn">Cancel</button>' +
      '<button type="submit" class="btn btn-primary">' + icon('check', 'icon-sm') + ' Save Song</button>' +
      '</div>' +
      '</form></div></div>';

    return html;
  }

  function renderSetlistFormModal() {
    if (!state.showSetlistFormModal) return '';
    var isEdit = Boolean(state.editingSetlistId);
    var f = state.setlistForm;

    return (
      '<div class="modal-backdrop" id="setlistFormBackdrop">' +
      '<div class="modal-card modal-sm">' +
      '<div class="modal-header">' +
      '<h3>' + (isEdit ? 'Edit Service Setlist' : 'New Service Setlist') + '</h3>' +
      '<button type="button" class="btn btn-ghost" id="closeSetlistFormBtn">' + icon('x', 'icon') + '</button>' +
      '</div>' +
      '<form id="setlistForm" class="modal-body">' +
      '<div class="form-field"><label>Setlist Name *</label><input type="text" required class="input" id="slName" value="' + escapeHtml(f.name) + '" placeholder="e.g. Sunday Afternoon Service" /></div>' +
      '<div class="form-field"><label>Service Date *</label><input type="date" required class="input" id="slDate" value="' + escapeHtml(f.date) + '" /></div>' +
      '<div class="form-field"><label>Service Type</label><select class="select" id="slServiceType">' +
      Data.SERVICE_TYPES.map(function (st) {
        return '<option value="' + escapeHtml(st) + '"' + (f.serviceType === st ? ' selected' : '') + '>' + escapeHtml(st) + '</option>';
      }).join('') +
      '</select></div>' +
      '<div class="form-field"><label>Service Theme (Optional)</label><input type="text" class="input" id="slTheme" value="' + escapeHtml(f.theme) + '" placeholder="e.g. Grace & Gratitude" /></div>' +
      '<div class="modal-footer" style="padding:12px 0 0">' +
      '<button type="button" class="btn btn-secondary" id="cancelSetlistFormBtn">Cancel</button>' +
      '<button type="submit" class="btn btn-primary">' + (isEdit ? 'Save Changes' : 'Create Setlist') + '</button>' +
      '</div>' +
      '</form></div></div>'
    );
  }

  function renderSongPickerModal() {
    if (!state.showSongPickerModal) return '';
    var q = state.pickerSearch.trim().toLowerCase();
    var matches = state.songs.filter(function (s) {
      if (!q) return true;
      return (
        (s.title || '').toLowerCase().indexOf(q) !== -1 ||
        (s.artist || '').toLowerCase().indexOf(q) !== -1
      );
    });

    return (
      '<div class="modal-backdrop" id="pickerBackdrop">' +
      '<div class="modal-card modal-md">' +
      '<div class="modal-header">' +
      '<h3>Add Song to Setlist</h3>' +
      '<button type="button" class="btn btn-ghost" id="closePickerBtn">' + icon('x', 'icon') + '</button>' +
      '</div>' +
      '<div class="modal-body">' +
      '<input type="text" class="input" id="pickerSearchInput" placeholder="Search songs..." value="' + escapeHtml(state.pickerSearch) + '" />' +
      '<div style="display:flex;flex-direction:column;gap:6px;max-height:360px;overflow-y:auto">' +
      matches.map(function (song) {
        return (
          '<button type="button" class="btn btn-secondary" style="justify-content:space-between;width:100%;padding:10px 12px" data-pick-song="' + escapeHtml(song.id) + '">' +
          '<span style="text-align:left"><strong style="display:block">' + escapeHtml(song.title) + '</strong><span style="font-size:11px;color:var(--text-muted)">' + escapeHtml(song.artist || '') + '</span></span>' +
          '<span class="key-badge">' + escapeHtml(song.defaultKey) + '</span>' +
          '</button>'
        );
      }).join('') +
      '</div></div></div></div>'
    );
  }

  function renderLiturgyModal() {
    if (!state.showLiturgyModal) return '';
    var f = state.liturgyForm;
    return (
      '<div class="modal-backdrop" id="liturgyBackdrop">' +
      '<div class="modal-card modal-sm">' +
      '<div class="modal-header">' +
      '<h3>' + (f.type === 'interlude' ? 'Add Musical Interlude' : 'Add Interlude / Prayer / Scripture') + '</h3>' +
      '<button type="button" class="btn btn-ghost" id="closeLiturgyBtn">' + icon('x', 'icon') + '</button>' +
      '</div>' +
      '<form id="liturgyForm" class="modal-body">' +
      '<div class="form-field"><label>Item Type</label><select class="select" id="litType">' +
      ['liturgy', 'scripture', 'prayer', 'interlude', 'announcement'].map(function (t) {
        return '<option value="' + t + '"' + (f.type === t ? ' selected' : '') + '>' + t.charAt(0).toUpperCase() + t.slice(1) + '</option>';
      }).join('') +
      '</select></div>' +
      '<div class="form-field"><label>Title *</label><input type="text" required class="input" id="litTitle" value="' + escapeHtml(f.title) + '" placeholder="e.g. Interlude, Opening Prayer, or Psalm 23" /></div>' +
      '<div class="form-field"><label>Text / Notes</label><textarea rows="3" class="textarea" id="litContent" placeholder="Optional slide text or leave blank for instrumental background">' + escapeHtml(f.content) + '</textarea></div>' +
      '<div class="form-field"><label>Estimated Duration (min)</label><input type="number" class="input" id="litDur" value="' + escapeHtml(f.durationMinutes) + '" min="1" max="60" /></div>' +
      '<div class="modal-footer" style="padding:12px 0 0">' +
      '<button type="button" class="btn btn-secondary" id="cancelLiturgyBtn">Cancel</button>' +
      '<button type="submit" class="btn btn-primary">Add to Service</button>' +
      '</div>' +
      '</form></div></div>'
    );
  }

  function renderIosGuideModal() {
    if (!state.showIosGuide) return '';
    return (
      '<div class="modal-backdrop" id="iosBackdrop">' +
      '<div class="modal-card modal-sm">' +
      '<div class="modal-header">' +
      '<h3 style="display:flex;align-items:center;gap:8px">' + icon('smartphone', 'icon-sm') + ' Install ABIDE Worship Offline</h3>' +
      '<button type="button" class="btn btn-ghost" id="closeIosBtn">' + icon('x', 'icon') + '</button>' +
      '</div>' +
      '<div class="modal-body" style="font-size:13px;line-height:1.6;color:var(--text-secondary)">' +
      '<p style="margin:0"><strong>On iPhone / iPad (Safari):</strong><br/>Tap the <strong>Share</strong> button, then select <strong>Add to Home Screen</strong>.</p>' +
      '<p style="margin:0"><strong>On Android / Desktop (Chrome or Edge):</strong><br/>Open the browser menu and select <strong>Install app</strong> or <strong>Add to Home screen</strong>.</p>' +
      '<p style="margin:0;font-size:12px;color:var(--text-muted)">Once installed, all lyrics, setlists, PDF exports, and projection slides work completely offline.</p>' +
      '<div style="display:flex;justify-content:flex-end"><button type="button" class="btn btn-primary" id="okIosBtn">Got it</button></div>' +
      '</div></div></div>'
    );
  }

  function renderQrModal() {
    if (!state.showQrModal) return '';
    var defaultUrl = state.qrMode === 'audience' ? getAudienceScreenShareUrl() : getWebsiteShareUrl();
    var rawInput = state.qrUrlInput !== null ? state.qrUrlInput : defaultUrl;
    var activeUrl = rawInput.trim() || defaultUrl;
    var isCustom = activeUrl !== defaultUrl;
    var qrSvg = QR ? QR.renderSvgString(activeUrl, { margin: 2 }) : '';

    return (
      '<div class="modal-backdrop" id="qrBackdrop">' +
      '<div class="modal-card modal-sm">' +
      '<div class="modal-header">' +
      '<h3 style="display:flex;align-items:center;gap:8px">' + icon('qrCode', 'icon-sm') + ' Website &amp; Screen QR</h3>' +
      '<button type="button" class="btn btn-ghost" id="closeQrModalBtn" aria-label="Close">' + icon('x', 'icon') + '</button>' +
      '</div>' +
      '<div class="modal-body">' +
      '<div class="segmented" style="width:100%">' +
      '<button type="button" style="flex:1;justify-content:center" class="' + (state.qrMode !== 'audience' ? 'active' : '') + '" data-qr-mode="app">App Link</button>' +
      '<button type="button" style="flex:1;justify-content:center" class="' + (state.qrMode === 'audience' ? 'active' : '') + '" data-qr-mode="audience">Audience Screen</button>' +
      '</div>' +
      '<div class="qr-modal-stage">' +
      '<div class="qr-modal-card">' + qrSvg + '</div>' +
      '<div class="qr-modal-caption">' +
      (state.qrMode === 'audience'
        ? 'Open this on a projector computer or Smart TV to display <strong>full-screen lyrics only</strong> while your device stays in Presenter View.'
        : 'Point any phone camera at this QR code to open <strong>ABIDE Worship</strong>.') +
      '</div>' +
      '</div>' +
      '<div class="form-field">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">' +
      '<label for="qrUrlInput">' + (state.qrMode === 'audience' ? 'Audience Screen Link' : 'Website Link') + '</label>' +
      (isCustom
        ? '<button type="button" class="btn btn-ghost" id="resetQrUrlBtn" style="padding:2px 8px;font-size:11px">Reset Link</button>'
        : '') +
      '</div>' +
      '<div style="display:flex;gap:8px">' +
      '<input type="url" class="input mono" id="qrUrlInput" style="flex:1;min-width:0" value="' + escapeHtml(rawInput) + '" placeholder="' + escapeHtml(defaultUrl) + '" />' +
      '<button type="button" class="btn btn-secondary" id="copyQrUrlBtn" title="Copy link">' + icon('copy', 'icon-sm') + '</button>' +
      '</div>' +
      '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button type="button" class="btn btn-primary" style="flex:1" id="downloadQrPngBtn">' + icon('download', 'icon-sm') + ' Download PNG</button>' +
      '<button type="button" class="btn btn-secondary" style="flex:1" id="downloadQrSvgBtn">' + icon('download', 'icon-sm') + ' Download SVG</button>' +
      (navigator.share
        ? '<button type="button" class="btn btn-secondary" id="shareQrBtn">' + icon('share', 'icon-sm') + ' Share</button>'
        : '') +
      '</div>' +
      '</div></div></div>'
    );
  }

  function renderSlideEditModal() {
    var ed = state.editingSlide;
    if (!ed) return '';
    var isTitle = ed.kind === 'song-title';
    var isSetlistItem = ed.kind === 'setlist-item';

    return (
      '<div class="modal-backdrop is-top" id="slideEditBackdrop">' +
      '<div class="modal-card modal-sm">' +
      '<div class="modal-header">' +
      '<h3>' + (isTitle ? 'Edit Title Slide' : isSetlistItem ? 'Edit Service Slide' : 'Edit Slide Text') + '</h3>' +
      '<button type="button" class="btn btn-ghost" id="closeSlideEditBtn" aria-label="Close">' + icon('x', 'icon') + '</button>' +
      '</div>' +
      '<form id="slideEditForm" class="modal-body">' +
      (isTitle
        ? '<div class="form-field"><label for="slideEditTitle">Song Title *</label><input type="text" required class="input" id="slideEditTitle" value="' + escapeHtml(ed.title || '') + '" placeholder="Song title" /></div>'
        : isSetlistItem
        ? '<div class="form-field"><label for="slideEditTitle">Slide Title *</label><input type="text" required class="input" id="slideEditTitle" value="' + escapeHtml(ed.title || '') + '" placeholder="e.g. Opening Prayer" /></div>' +
          '<div class="form-field"><label for="slideEditText">Slide Text</label><textarea rows="5" class="textarea" id="slideEditText" placeholder="Enter text to show on this slide...">' + escapeHtml(ed.text || '') + '</textarea></div>'
        : '<div class="form-field"><label for="slideEditSection">Section Label</label><input type="text" class="input" id="slideEditSection" value="' + escapeHtml(ed.sectionName || '') + '" placeholder="Verse 1, Chorus..." /></div>' +
          '<div class="form-field"><label for="slideEditText">Slide Lyrics (one line per row)</label><textarea rows="6" class="textarea" id="slideEditText" placeholder="Type the lines shown on this slide...">' + escapeHtml(ed.text || '') + '</textarea></div>' +
          '<div style="font-size:11px;color:var(--text-muted)">Updates this slide live on your screen and TV.</div>') +
      '<div class="modal-footer" style="padding:12px 0 0;justify-content:space-between;flex-wrap:wrap">' +
      (ed.songId && !isSetlistItem
        ? '<button type="button" class="btn btn-ghost" id="slideEditFullSongBtn">' + icon('edit', 'icon-sm') + ' Edit Full Song</button>'
        : '<span></span>') +
      '<div style="display:flex;gap:8px">' +
      '<button type="button" class="btn btn-secondary" id="cancelSlideEditBtn">Cancel</button>' +
      '<button type="submit" class="btn btn-primary">' + icon('check', 'icon-sm') + ' Save Slide</button>' +
      '</div>' +
      '</div>' +
      '</form></div></div>'
    );
  }

  /* --------------------------------------------------------------------------
     Presenter Mode Console (Container-Query Proportional Scaling + Editable Backgrounds)
     -------------------------------------------------------------------------- */
  function renderPresenterOverlay() {
    if (!state.presentingSongId && !state.presentingSetlistId) return '';
    var deck = getActivePresentationDeck();
    var slides = deck.slides;
    if (slides.length === 0) return '';

    var s = state.presentationSettings;
    var currentSlide = slides[state.presentingSlideIndex] || slides[0] || null;
    var nextSlide = slides[state.presentingSlideIndex + 1] || null;
    var bg = Slides.getPresentationBackgroundStyles(s);

    var isBlank = state.presenterIsBlank;

    // Build jump pills (song titles in Setlist mode, or section names in single-song mode)
    var sectionsSeen = [];
    slides.forEach(function (sl, idx) {
      var label = state.presentingSetlistId ? (sl.songTitle || sl.sectionName) : sl.sectionName;
      var last = sectionsSeen[sectionsSeen.length - 1];
      if (!last || last.name !== label) {
        sectionsSeen.push({ name: label, firstIndex: idx });
      }
    });

    var html =
      '<div class="presenter-overlay">' +
      '<header class="presenter-header">' +
      '<div style="display:flex;align-items:center;gap:10px;min-width:0">' +
      '<span class="live-dot"></span>' +
      '<div style="min-width:0">' +
      '<div style="font-size:14px;font-weight:800" class="truncate">' + escapeHtml(deck.title) + '</div>' +
      '<div style="font-size:11px;color:var(--text-muted)">' + escapeHtml(deck.subtitle) +
      ' • Slide ' + (slides.length > 0 ? state.presentingSlideIndex + 1 : 0) + ' of ' + slides.length +
      '</div></div></div>' +
      '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
      '<span class="casting-status-pill ' + (state.isCasting ? '' : 'is-not-casting') + '" style="padding:5px 12px;font-size:12px"><span class="casting-dot"></span> ' + (state.isCasting ? 'Casting' : 'Not Casting') + '</span>' +
      '<button type="button" class="btn btn-primary" id="headerPlayScreenBtn">' + icon('play', 'icon-sm') + ' Play</button>' +
      '<button type="button" class="btn btn-secondary" id="headerEditSlideBtn" title="Edit slide text [E]">' + icon('edit', 'icon-sm') + '<span class="desktop-label">Edit Text</span></button>' +
      '<a href="' + escapeHtml(getAudienceScreenHref()) + '" target="abide_audience_screen" class="btn btn-secondary" id="headerAudienceBtn" title="Open full-screen lyrics on your TV or 2nd monitor">' + icon('monitor', 'icon-sm') + '<span class="desktop-label">TV Screen</span></a>' +
      '<button type="button" class="btn ' + (state.showPresenterSettings ? 'btn-primary' : 'btn-secondary') + '" id="toggleSettingsDrawerBtn">' + icon('sliders', 'icon-sm') + '<span class="desktop-label">Background &amp; Display</span></button>' +
      '<button type="button" class="btn btn-secondary" id="closePresenterBtn">' + icon('x', 'icon-sm') + ' Close</button>' +
      '</div>' +
      '</header>' +
      '<div class="presenter-workspace">';

    // Left live preview column
    var isWhite = !isBlank && state.presenterIsWhite;
    html +=
      '<aside class="presenter-left">' +
      '<div class="preview-label-row"><span>Display Output</span><span>' + (state.isCasting ? 'Casting' : 'Not Casting') + '</span></div>' +
      '<div class="live-preview-box ' + (isBlank ? 'is-blank ' : '') + (isWhite ? 'is-white ' : '') + '" style="' + (isBlank ? 'background:#000000;' : isWhite ? 'background:#ffffff;' : bg.background) + '">';

    if (!isBlank && !isWhite && bg.imageStyle) {
      html += '<div class="proj-layer-image" style="' + bg.imageStyle + '"></div>';
    }
    if (!isBlank && !isWhite && bg.overlayStyle) {
      html += '<div class="proj-layer-overlay" style="' + bg.overlayStyle + '"></div>';
    }

    html +=
      buildStageSlideInnerHtml(currentSlide, bg) +
      '</div>' +
      '<div style="display:flex;gap:8px">' +
      '<button type="button" class="btn ' + (isBlank ? 'btn-danger' : 'btn-secondary') + '" style="flex:1" id="toggleBlankBtn">' + icon('eyeOff', 'icon-sm') + ' Blackout [B]</button>' +
      '<button type="button" class="btn ' + (state.presenterIsCleared ? 'btn-amber' : 'btn-secondary') + '" style="flex:1" id="toggleClearBtn">Clear Text [C]</button>' +
      '</div>' +
      '<div style="display:flex;gap:8px">' +
      '<button type="button" class="btn btn-secondary btn-lg" style="flex:1" id="prevSlideBtn"' + (state.presentingSlideIndex <= 0 ? ' disabled' : '') + '>' + icon('chevronLeft', 'icon-sm') + ' Prev</button>' +
      '<button type="button" class="btn btn-primary btn-lg" style="flex:1" id="nextSlideBtn"' + (state.presentingSlideIndex >= slides.length - 1 ? ' disabled' : '') + '>Next ' + icon('chevronRight', 'icon-sm') + '</button>' +
      '</div>' +
      '<div class="preview-label-row"><span>Next Up</span><span>' + (nextSlide ? escapeHtml((state.presentingSetlistId && nextSlide.isTitleSlide ? nextSlide.songTitle + ' · ' : '') + nextSlide.sectionName) : 'End') + '</span></div>' +
      '<div class="next-preview-box">' +
      (nextSlide
        ? (nextSlide.lines && nextSlide.lines.length > 0
            ? '<div>' + nextSlide.lines.map(function (l) { return '<div>' + escapeHtml(l) + '</div>'; }).join('') + '</div>'
            : '<span style="color:var(--text-faint);font-style:italic">' + escapeHtml(nextSlide.cueText || 'Instrumental Interlude') + '</span>')
        : '<span style="color:var(--text-faint)">End of presentation</span>') +
      '</div>' +
      '<div style="font-size:11px;color:var(--text-faint);line-height:1.5">Remote: <strong>Space / →</strong> Next • <strong>←</strong> Prev • <strong>B</strong> Black • <strong>W</strong> White • <strong>C</strong> Clear • <strong>Esc</strong> Close</div>' +
      '</aside>';

    // Center slide deck
    html +=
      '<section class="presenter-center">' +
      '<div class="jump-bar">' +
      sectionsSeen.map(function (sec) {
        var curLabel = currentSlide ? (state.presentingSetlistId ? (currentSlide.songTitle || currentSlide.sectionName) : currentSlide.sectionName) : '';
        var isCurrentSec = curLabel === sec.name;
        return '<button type="button" class="jump-btn ' + (isCurrentSec ? 'active' : '') + '" data-jump-slide="' + sec.firstIndex + '">' + escapeHtml(sec.name) + '</button>';
      }).join('') +
      '</div>' +
      '<div class="slides-grid">' +
      slides.map(function (sl, idx) {
        var isCur = idx === state.presentingSlideIndex;
        var isNxt = idx === state.presentingSlideIndex + 1;
        var headLabel = state.presentingSetlistId && sl.isTitleSlide
          ? sl.songTitle + ' · Title'
          : sl.sectionName + (sl.totalSlidesInSection > 1 ? ' (' + (sl.slideIndex + 1) + '/' + sl.totalSlidesInSection + ')' : '');
        return (
          '<button type="button" class="slide-tile ' + (isCur ? 'current' : isNxt ? 'next' : '') + '" data-jump-slide="' + idx + '">' +
          '<div class="slide-tile-head">' +
          '<span class="truncate" style="color:' + (isCur ? 'var(--text-indigo)' : isNxt ? 'var(--text-amber)' : 'var(--text-muted)') + '">' + escapeHtml(headLabel) + '</span>' +
          '<span style="color:var(--text-faint)">#' + (idx + 1) + '</span>' +
          '</div>' +
          '<div class="slide-tile-lines">' +
          (sl.lines && sl.lines.length > 0
            ? sl.lines.map(function (l) { return '<div>' + escapeHtml(l) + '</div>'; }).join('')
            : '<div style="color:var(--text-faint);font-style:italic">' + escapeHtml(sl.cueText || 'Instrumental Interlude') + '</div>') +
          '</div>' +
          '</button>'
        );
      }).join('') +
      '</div>' +
      '</section>';

    // Right Background & Display settings drawer
    if (state.showPresenterSettings) {
      var bgMode = s.backgroundMode || 'preset';
      html +=
        '<aside class="settings-drawer">' +
        '<div style="display:flex;align-items:center;justify-content:space-between">' +
        '<strong style="font-size:13px;letter-spacing:0.04em;text-transform:uppercase">Background &amp; Display</strong>' +
        '<button type="button" class="btn btn-ghost" id="closeSettingsDrawerBtn">' + icon('x', 'icon-sm') + '</button>' +
        '</div>' +

        // Font size
        '<div class="settings-group first">' +
        '<div class="settings-label-row">' +
        '<span>Font Size</span>' +
        '<div class="size-stepper">' +
        '<button type="button" class="size-step-btn" id="fontDownBtn" aria-label="Decrease font size">−</button>' +
        '<span class="tabular" style="min-width:42px;text-align:center;color:var(--text-indigo)">' + Number(s.fontSize || 48) + 'px</span>' +
        '<button type="button" class="size-step-btn" id="fontUpBtn" aria-label="Increase font size">+</button>' +
        '</div>' +
        '</div>' +
        '<input type="range" class="range-input" id="fontSizeSlider" min="24" max="108" step="2" value="' + Number(s.fontSize || 48) + '" />' +
        '</div>' +

        // Font style & alignment
        '<div class="settings-group">' +
        '<div class="settings-label-row"><span>Font Style</span></div>' +
        '<div class="segmented" style="width:100%">' +
        ['sans', 'serif', 'display'].map(function (ff) {
          return '<button type="button" style="flex:1;justify-content:center" class="' + (s.fontFamily === ff ? 'active' : '') + '" data-font-family="' + ff + '">' + ff.charAt(0).toUpperCase() + ff.slice(1) + '</button>';
        }).join('') +
        '</div>' +
        '<div class="settings-label-row" style="margin-top:6px"><span>Lines Per Slide</span></div>' +
        '<div class="segmented" style="width:100%">' +
        [2, 3, 4].map(function (n) {
          return '<button type="button" style="flex:1;justify-content:center" class="' + (Number(s.maxLinesPerSlide) === n ? 'active' : '') + '" data-max-lines="' + n + '">' + n + ' lines</button>';
        }).join('') +
        '</div>' +
        '</div>' +

        // Editable Background Mode
        '<div class="settings-group">' +
        '<div class="settings-label-row"><span>Background Type</span></div>' +
        '<div class="segmented" style="width:100%">' +
        [
          { id: 'preset', label: 'Presets' },
          { id: 'solid', label: 'Solid' },
          { id: 'gradient', label: 'Gradient' },
          { id: 'image', label: 'Image' },
        ].map(function (m) {
          return '<button type="button" style="flex:1;justify-content:center;padding:5px 4px;font-size:11px" class="' + (bgMode === m.id ? 'active' : '') + '" data-bg-mode="' + m.id + '">' + m.label + '</button>';
        }).join('') +
        '</div>';

      if (bgMode === 'preset') {
        html += '<div class="preset-grid" style="margin-top:6px">';
        Slides.THEME_PRESETS.forEach(function (preset) {
          html +=
            '<button type="button" class="preset-btn ' + (s.theme === preset.id ? 'active' : '') + '" data-preset-id="' + escapeHtml(preset.id) + '">' +
            '<span class="preset-swatch" style="background:' + preset.background + '"></span>' +
            '<span class="truncate">' + escapeHtml(preset.name) + '</span>' +
            '</button>';
        });
        html += '</div>';
      } else if (bgMode === 'solid') {
        html +=
          '<div style="display:flex;align-items:center;gap:8px;margin-top:6px">' +
          '<input type="color" id="solidBgPicker" value="' + escapeHtml(s.customBgColor || '#1e3a8a') + '" style="width:36px;height:30px;padding:0;border:none;background:transparent;cursor:pointer" />' +
          '<input type="text" class="input mono" id="solidBgHex" value="' + escapeHtml(s.customBgColor || '#1e3a8a') + '" style="flex:1" />' +
          '</div>' +
          '<div class="color-swatch-row" style="margin-top:6px">' +
          SOLID_SWATCHES.map(function (c) {
            return '<button type="button" class="color-dot ' + ((s.customBgColor || '').toLowerCase() === c ? 'active' : '') + '" style="background:' + c + '" data-solid-color="' + c + '" title="' + c + '"></button>';
          }).join('') +
          '</div>';
      } else if (bgMode === 'gradient') {
        html +=
          '<div style="display:flex;align-items:center;gap:8px;margin-top:6px">' +
          '<label style="font-size:11px;color:var(--text-muted)">From</label>' +
          '<input type="color" id="gradStartPicker" value="' + escapeHtml(s.gradientStart || '#1e1b4b') + '" style="width:34px;height:28px;border:none;background:transparent;cursor:pointer" />' +
          '<button type="button" class="btn btn-ghost" id="swapGradientBtn" title="Swap colors">' + icon('swap', 'icon-sm') + '</button>' +
          '<label style="font-size:11px;color:var(--text-muted)">To</label>' +
          '<input type="color" id="gradEndPicker" value="' + escapeHtml(s.gradientEnd || '#0f766e') + '" style="width:34px;height:28px;border:none;background:transparent;cursor:pointer" />' +
          '</div>' +
          '<select class="select" id="gradDirSelect" style="margin-top:6px">' +
          '<option value="to-br"' + (s.gradientDirection === 'to-br' ? ' selected' : '') + '>Diagonal (↘)</option>' +
          '<option value="to-b"' + (s.gradientDirection === 'to-b' ? ' selected' : '') + '>Top to Bottom (↓)</option>' +
          '<option value="to-r"' + (s.gradientDirection === 'to-r' ? ' selected' : '') + '>Left to Right (→)</option>' +
          '<option value="radial"' + (s.gradientDirection === 'radial' ? ' selected' : '') + '>Radial Glow (◎)</option>' +
          '</select>';
      } else if (bgMode === 'image') {
        html +=
          '<div style="display:flex;flex-direction:column;gap:8px;margin-top:6px">' +
          '<button type="button" class="btn btn-secondary" id="bgImageUploadBtn" style="width:100%">' + icon('image', 'icon-sm') + (s.backgroundImage ? ' Change Photo' : ' Upload Offline Photo') + '</button>' +
          '<input type="file" id="bgImageUpload" accept="image/*" style="position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0" />' +
          (s.backgroundImage
            ? '<div style="width:100%;aspect-ratio:16/9;border-radius:10px;overflow:hidden;border:1px solid var(--border-main);position:relative;background:#020617">' +
              '<img src="' + escapeHtml(s.backgroundImage) + '" alt="Selected background" style="width:100%;height:100%;object-fit:cover;display:block" />' +
              '</div>' +
              '<button type="button" class="btn btn-ghost" id="removeBgImageBtn" style="color:var(--text-red)">Remove Image</button>' +
              '<div class="settings-label-row"><span>Darken Overlay</span><span>' + Number(s.backgroundDim != null ? s.backgroundDim : 35) + '%</span></div>' +
              '<input type="range" class="range-input" id="bgDimSlider" min="0" max="85" step="5" value="' + Number(s.backgroundDim != null ? s.backgroundDim : 35) + '" />' +
              '<div class="settings-label-row"><span>Background Blur</span><span>' + Number(s.backgroundBlur || 0) + 'px</span></div>' +
              '<input type="range" class="range-input" id="bgBlurSlider" min="0" max="16" step="1" value="' + Number(s.backgroundBlur || 0) + '" />'
            : '<div style="font-size:11px;color:var(--text-faint)">Uploaded images are compressed and saved offline in your browser.</div>') +
          '</div>';
      }

      html += '</div>';

      // Text Color
      html +=
        '<div class="settings-group">' +
        '<div class="settings-label-row"><span>Lyric Text Color</span><span class="mono" style="font-size:11px">' + escapeHtml(s.textColor || '#ffffff') + '</span></div>' +
        '<div class="color-swatch-row">' +
        TEXT_SWATCHES.map(function (c) {
          return '<button type="button" class="color-dot circle ' + ((s.textColor || '#ffffff').toLowerCase() === c ? 'active' : '') + '" style="background:' + c + '" data-text-color="' + c + '" title="' + c + '"></button>';
        }).join('') +
        '<input type="color" id="textColorPicker" value="' + escapeHtml(s.textColor || '#ffffff') + '" style="width:26px;height:26px;padding:0;border:none;background:transparent;cursor:pointer" />' +
        '</div>' +
        '</div>';

      // Toggles
      html +=
        '<div class="settings-group">' +
        '<label class="toggle-row"><span>Uppercase Lyrics</span><input type="checkbox" id="toggleUpper"' + (s.uppercase ? ' checked' : '') + ' /></label>' +
        '<label class="toggle-row"><span>Text Drop Shadow</span><input type="checkbox" id="toggleShadow"' + (s.textShadow ? ' checked' : '') + ' /></label>' +
        '</div>' +
        '</aside>';
    }

    html += '</div></div>';
    return html;
  }

  /* --------------------------------------------------------------------------
     Master Render (with focus preservation for search inputs)
     -------------------------------------------------------------------------- */
  function render() {
    var app = document.getElementById('app');
    if (!app) return;

    var activeEl = document.activeElement;
    var activeId = activeEl && activeEl.id ? activeEl.id : null;
    var selStart = null;
    var selEnd = null;
    if (activeEl && typeof activeEl.selectionStart === 'number') {
      selStart = activeEl.selectionStart;
      selEnd = activeEl.selectionEnd;
    }

    var html = renderHeader();
    if (state.activeTab === 'songs') {
      html += renderSongsView();
    } else if (state.activeTab === 'setlists') {
      html += renderSetlistsView();
    } else if (state.activeTab === 'sync') {
      html += renderSyncView();
    }

    html += renderMobileNav();
    html += renderSongDetailModal();
    html += renderAddToSetModal();
    html += renderSongEditModal();
    html += renderSetlistFormModal();
    html += renderSongPickerModal();
    html += renderLiturgyModal();
    html += renderIosGuideModal();
    html += renderQrModal();
    html += renderPresenterOverlay();
    html += renderStageDisplayOverlay();
    html += renderSlideEditModal();

    app.innerHTML = html;
    bindEvents();

    if (activeId) {
      var restored = document.getElementById(activeId);
      if (restored) {
        restored.focus();
        if (selStart !== null && typeof restored.setSelectionRange === 'function') {
          try {
            restored.setSelectionRange(selStart, selEnd);
          } catch (e) {}
        }
      }
    }
  }

  /* --------------------------------------------------------------------------
     Event Wiring
     -------------------------------------------------------------------------- */
  function on(id, event, handler) {
    var el = document.getElementById(id);
    if (el) el.addEventListener(event, handler);
  }

  function openSongDetail(songId) {
    var song = findSongById(songId);
    if (!song) return;
    state.detailSongId = song.id;
    state.detailKey = song.defaultKey;
    state.detailShowCapo = false;
    state.confirmDeleteSongId = null;
    render();
  }

  function openPresenter(songId) {
    var song = findSongById(songId);
    if (!song) return;
    state.detailSongId = null;
    state.presentingSetlistId = null;
    state.presentingSongId = song.id;
    state.presentingSlideIndex = 0;
    state.presenterIsBlank = false;
    state.presenterIsWhite = false;
    state.presenterIsCleared = false;
    state.isCasting = false;
    state.isStageDisplay = false;
    state.stageFullScreenOnly = false;
    state.stageShowGrid = false;
    render();
    broadcastProjection();
  }

  function openSetlistPresenter(setlistId, startSongId) {
    var sl = findSetlistById(setlistId);
    if (!sl) return;
    state.detailSongId = null;
    state.presentingSetlistId = sl.id;
    state.presentingSongId = startSongId || null;
    state.presenterIsBlank = false;
    state.presenterIsWhite = false;
    state.presenterIsCleared = false;
    state.isCasting = false;
    state.isStageDisplay = false;
    state.stageFullScreenOnly = false;
    state.stageShowGrid = false;

    var deck = getActivePresentationDeck();
    if (deck.slides.length === 0) {
      state.presentingSetlistId = null;
      state.presentingSongId = null;
      showToast('Add a song to this setlist first');
      return;
    }

    var startIdx = 0;
    if (startSongId) {
      var foundIdx = deck.slides.findIndex(function (s) { return s.songId === startSongId; });
      if (foundIdx >= 0) startIdx = foundIdx;
    }
    state.presentingSlideIndex = startIdx;
    render();
    broadcastProjection();
  }

  function toggleCasting() {
    if (!state.presentingSongId && !state.presentingSetlistId) return;
    state.isCasting = !state.isCasting;
    if (state.isCasting) {
      state.presenterIsBlank = false;
      state.presenterIsWhite = false;
      state.presenterIsCleared = false;
    }
    broadcastProjection();
    if (state.isStageDisplay) {
      syncStageDisplayInPlace();
    } else {
      render();
    }
  }

  function openSlideEditor(targetIndex) {
    var deck = getActivePresentationDeck();
    if (!deck.slides || deck.slides.length === 0) return;
    var idx = typeof targetIndex === 'number'
      ? Math.max(0, Math.min(deck.slides.length - 1, targetIndex))
      : state.presentingSlideIndex;
    var slide = deck.slides[idx] || deck.slides[0];
    if (!slide) return;

    var song = slide.songId ? findSongById(slide.songId) : null;
    if (song) {
      if (slide.isTitleSlide) {
        state.editingSlide = {
          slideIndex: idx,
          kind: 'song-title',
          songId: song.id,
          setlistId: state.presentingSetlistId || null,
          setlistItemId: slide.setlistItemId || null,
          title: song.title || '',
          sectionName: 'Title',
          text: '',
        };
      } else {
        state.editingSlide = {
          slideIndex: idx,
          kind: 'song-lyric',
          songId: song.id,
          sectionId: slide.sectionId || null,
          sectionName: slide.sectionName || '',
          sectionType: slide.sectionType || 'verse',
          isInstrumental: Boolean(slide.isInstrumental),
          lineStart: Number(slide.lineStart) || 0,
          lineCount: Number(slide.lineCount) || (slide.lines ? slide.lines.length : 0),
          text: (slide.lines || []).join('\n'),
          title: song.title || '',
        };
      }
    } else if (state.presentingSetlistId) {
      var sl = findSetlistById(state.presentingSetlistId);
      var itemId = slide.setlistItemId || slide.songId;
      var item = sl && sl.items
        ? sl.items.find(function (it) { return it.id === itemId; })
        : null;
      if (!item) return;
      state.editingSlide = {
        slideIndex: idx,
        kind: 'setlist-item',
        setlistId: sl.id,
        setlistItemId: item.id,
        title: item.title || '',
        text: item.content || '',
      };
    } else {
      return;
    }

    render();
    setTimeout(function () {
      var focusEl = document.getElementById('slideEditText') || document.getElementById('slideEditTitle');
      if (focusEl) {
        focusEl.focus();
        if (typeof focusEl.setSelectionRange === 'function') {
          var len = focusEl.value.length;
          focusEl.setSelectionRange(len, len);
        }
      }
    }, 20);
  }

  function replaceSectionSlideLines(rawText, lineStart, lineCount, newLines) {
    var rawLines = String(rawText || '').split('\n');
    var cleanIndices = [];
    for (var i = 0; i < rawLines.length; i++) {
      var clean = Transposer.stripChordsFromText(rawLines[i]).trim();
      if (clean.length > 0) cleanIndices.push(i);
    }
    var edited = newLines.map(function (l) { return l.trim(); }).filter(Boolean);
    if (cleanIndices.length === 0) {
      return edited.join('\n');
    }
    var startClean = Math.max(0, Math.min(cleanIndices.length - 1, lineStart));
    var endClean = Math.max(startClean, Math.min(cleanIndices.length - 1, startClean + Math.max(1, lineCount) - 1));
    var rawStart = cleanIndices[startClean];
    var rawEnd = cleanIndices[endClean];
    var before = rawLines.slice(0, rawStart);
    var after = rawLines.slice(rawEnd + 1);
    return before.concat(edited).concat(after).join('\n');
  }

  function saveSlideEditForm() {
    var ed = state.editingSlide;
    if (!ed) return;

    if (ed.kind === 'song-title') {
      var titleInput = document.getElementById('slideEditTitle');
      var nextTitle = titleInput ? titleInput.value.trim() : '';
      if (!nextTitle) return;
      var song = findSongById(ed.songId);
      if (!song) return;
      var updatedTitleSong = Object.assign({}, song, {
        title: nextTitle,
        updatedAt: Date.now(),
      });
      Storage.saveLocalSong(updatedTitleSong).then(function (saved) {
        var idx = state.songs.findIndex(function (s) { return s.id === saved.id; });
        if (idx >= 0) state.songs[idx] = saved;
        state.editingSlide = null;
        state.hasPending = Storage.hasPendingChanges();
        broadcastProjection();
        showToast('Slide title updated');
        scheduleAutoSync();
        render();
      });
      return;
    }

    if (ed.kind === 'song-lyric') {
      var secEl = document.getElementById('slideEditSection');
      var textEl = document.getElementById('slideEditText');
      var nextSecName = secEl ? secEl.value.trim() : ed.sectionName;
      var nextLines = (textEl ? textEl.value : '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
      var allowEmptyInstrumental = ed.sectionType === 'interlude' || ed.sectionType === 'intro' || ed.isInstrumental;
      if (nextLines.length === 0 && !allowEmptyInstrumental) {
        showToast('Enter at least one lyric line');
        return;
      }
      var lyricSong = findSongById(ed.songId);
      if (!lyricSong) return;

      var clonedSections = (lyricSong.sections || []).map(function (sec) {
        var isTarget = (ed.sectionId && sec.id === ed.sectionId) ||
          (!ed.sectionId && sec.name && ed.sectionName && sec.name.toLowerCase() === ed.sectionName.toLowerCase());
        if (!isTarget) return sec;
        var finalName = nextSecName || sec.name;
        var nextRaw = nextLines.length === 0 && allowEmptyInstrumental
          ? ''
          : replaceSectionSlideLines(sec.rawText, ed.lineStart || 0, ed.lineCount || 1, nextLines);
        return Data.buildSection(sec.id || makeId('sec'), finalName, sec.type || 'verse', nextRaw);
      });

      var oldSecName = ed.sectionName || '';
      var updatedSeq = (lyricSong.sequence || []).map(function (name) {
        if (nextSecName && oldSecName && name.toLowerCase() === oldSecName.toLowerCase()) {
          return nextSecName;
        }
        return name;
      });

      var updatedLyricSong = Object.assign({}, lyricSong, {
        sections: clonedSections,
        sequence: updatedSeq.length > 0 ? updatedSeq : clonedSections.map(function (s) { return s.name; }),
        updatedAt: Date.now(),
      });

      Storage.saveLocalSong(updatedLyricSong).then(function (saved) {
        var pos = state.songs.findIndex(function (s) { return s.id === saved.id; });
        if (pos >= 0) state.songs[pos] = saved;
        state.editingSlide = null;
        var deckAfter = getActivePresentationDeck();
        if (deckAfter.slides.length > 0 && state.presentingSlideIndex >= deckAfter.slides.length) {
          state.presentingSlideIndex = deckAfter.slides.length - 1;
        }
        state.hasPending = Storage.hasPendingChanges();
        broadcastProjection();
        showToast('Slide text saved');
        scheduleAutoSync();
        render();
      });
      return;
    }

    if (ed.kind === 'setlist-item') {
      var slTitleEl = document.getElementById('slideEditTitle');
      var slTextEl = document.getElementById('slideEditText');
      var nextItemTitle = slTitleEl ? slTitleEl.value.trim() : '';
      var nextItemContent = slTextEl ? slTextEl.value.trim() : '';
      if (!nextItemTitle) return;
      var sl = findSetlistById(ed.setlistId);
      if (!sl) return;
      var updatedItems = (sl.items || []).map(function (it) {
        if (it.id !== ed.setlistItemId) return it;
        return Object.assign({}, it, { title: nextItemTitle, content: nextItemContent });
      });
      var updatedSl = Object.assign({}, sl, { items: updatedItems, updatedAt: Date.now() });
      Storage.saveLocalSetlist(updatedSl).then(function (savedSl) {
        var slPos = state.setlists.findIndex(function (s) { return s.id === savedSl.id; });
        if (slPos >= 0) state.setlists[slPos] = savedSl;
        state.editingSlide = null;
        state.hasPending = Storage.hasPendingChanges();
        broadcastProjection();
        showToast('Slide saved');
        scheduleAutoSync();
        render();
      });
    }
  }

  var stageIdleTimer = null;
  function pokeStageHud() {
    var overlay = document.getElementById('stageDisplayOverlay');
    if (!overlay) return;
    overlay.classList.remove('is-idle');
    if (stageIdleTimer) clearTimeout(stageIdleTimer);
    if (state.stageShowGrid || !state.stageFullScreenOnly) return;
    stageIdleTimer = setTimeout(function () {
      var ov = document.getElementById('stageDisplayOverlay');
      if (ov && !state.stageShowGrid && state.stageFullScreenOnly) {
        ov.classList.add('is-idle');
      }
    }, 2200);
  }

  function enterStageDisplay() {
    if (!state.presentingSongId && !state.presentingSetlistId) return;
    state.isStageDisplay = true;
    state.stageFullScreenOnly = false;
    state.stageShowGrid = false;
    state.stageSlideDir = 'fade';
    render();
    pokeStageHud();
  }

  function toggleStageFullscreen() {
    if (!state.isStageDisplay) return;
    state.stageFullScreenOnly = !state.stageFullScreenOnly;
    state.stageShowGrid = false;
    syncStageDisplayInPlace();
    if (state.stageFullScreenOnly) {
      pokeStageHud();
      try {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(function () {});
        }
      } catch (e) {}
    } else {
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(function () {});
        }
      } catch (e) {}
    }
  }

  function exitStageDisplay() {
    if (stageIdleTimer) {
      clearTimeout(stageIdleTimer);
      stageIdleTimer = null;
    }
    state.isStageDisplay = false;
    state.stageFullScreenOnly = false;
    state.stageShowGrid = false;
    state.presenterIsWhite = false;
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(function () {});
      }
    } catch (e) {}
    render();
  }

  function buildStageSlideInnerHtml(currentSlide, bg) {
    if (state.presenterIsBlank || state.presenterIsWhite || state.presenterIsCleared || !currentSlide) {
      return '';
    }
    var s = state.presentationSettings;
    var fontFamily = s.fontFamily === 'serif' ? 'var(--font-serif)' : 'var(--font-sans)';
    var fontWeight = s.fontFamily === 'display' ? 800 : 600;
    var lineHeight = s.lineSpacing === 'tight' ? 1.15 : s.lineSpacing === 'relaxed' ? 1.55 : 1.32;
    var alignCls = s.textAlign === 'left' ? 'proj-align-left' : s.textAlign === 'right' ? 'proj-align-right' : 'proj-align-center';
    var shadowCls = s.textShadow ? 'text-shadow-projector' : '';
    var stageFontSize = currentSlide.isTitleSlide
      ? Math.round(Number(s.fontSize || 48) * 1.25)
      : Number(s.fontSize || 48);
    var stageFontWeight = currentSlide.isTitleSlide ? 800 : fontWeight;
    var animCls =
      state.stageSlideDir === 'next'
        ? 'ppt-anim-next'
        : state.stageSlideDir === 'prev'
        ? 'ppt-anim-prev'
        : 'ppt-anim-fade';

    return (
      '<div class="proj-content ' + alignCls + ' ' + animCls + '" style="max-width:1160px;margin:0 auto;color:' + escapeHtml(bg.textColor) + ';">' +
      '<div class="' + shadowCls + '" style="font-family:' + fontFamily + ';font-size:clamp(10px, ' + (stageFontSize / 12.8).toFixed(2) + 'cqw, ' + Math.round(stageFontSize * 1.4) + 'px);' +
      'font-weight:' + stageFontWeight + ';line-height:' + lineHeight + ';' +
      (s.uppercase ? 'text-transform:uppercase;letter-spacing:0.04em;' : '') +
      '">' +
      (currentSlide.lines || []).map(function (line) {
        return '<div>' + escapeHtml(line) + '</div>';
      }).join('') +
      '</div>' +
      '</div>'
    );
  }

  function buildStageDeckHtml(slides) {
    var currentSlide = slides[state.presentingSlideIndex] || slides[0] || null;
    var curLabel = currentSlide
      ? (state.presentingSetlistId ? (currentSlide.songTitle || currentSlide.sectionName) : currentSlide.sectionName)
      : '';

    var sectionsSeen = [];
    slides.forEach(function (sl, idx) {
      var label = state.presentingSetlistId ? (sl.songTitle || sl.sectionName) : sl.sectionName;
      var last = sectionsSeen[sectionsSeen.length - 1];
      if (!last || last.name !== label) {
        sectionsSeen.push({ name: label, firstIndex: idx });
      }
    });

    return (
      '<section class="presenter-center stage-deck-pane" id="stageDeckPane">' +
      '<div class="jump-bar">' +
      sectionsSeen.map(function (sec) {
        var isCurrentSec = curLabel === sec.name;
        return '<button type="button" class="jump-btn ' + (isCurrentSec ? 'active' : '') + '" data-stage-jump="' + sec.firstIndex + '" data-stage-jump-label="' + escapeHtml(sec.name) + '">' + escapeHtml(sec.name) + '</button>';
      }).join('') +
      '</div>' +
      '<div class="slides-grid">' +
      slides.map(function (sl, idx) {
        var isCur = idx === state.presentingSlideIndex;
        var isNxt = idx === state.presentingSlideIndex + 1;
        var headLabel = state.presentingSetlistId && sl.isTitleSlide
          ? sl.songTitle + ' · Title'
          : sl.sectionName + (sl.totalSlidesInSection > 1 ? ' (' + (sl.slideIndex + 1) + '/' + sl.totalSlidesInSection + ')' : '');
        return (
          '<button type="button" class="slide-tile ' + (isCur ? 'current' : isNxt ? 'next' : '') + '" data-stage-jump="' + idx + '" data-stage-slide="' + idx + '">' +
          '<div class="slide-tile-head">' +
          '<span class="truncate stage-tile-label" style="color:' + (isCur ? 'var(--text-indigo)' : isNxt ? 'var(--text-amber)' : 'var(--text-muted)') + '">' + escapeHtml(headLabel) + '</span>' +
          '<span style="color:var(--text-faint)">#' + (idx + 1) + '</span>' +
          '</div>' +
          '<div class="slide-tile-lines">' +
          (sl.lines && sl.lines.length > 0
            ? sl.lines.map(function (l) { return '<div>' + escapeHtml(l) + '</div>'; }).join('')
            : '<div style="color:var(--text-faint);font-style:italic">' + escapeHtml(sl.cueText || 'Instrumental Interlude') + '</div>') +
          '</div>' +
          '</button>'
        );
      }).join('') +
      '</div>' +
      '</section>'
    );
  }

  function buildStageQuickStripHtml(slides) {
    if (!state.stageShowGrid || !state.stageFullScreenOnly) return '';
    return (
      '<div class="stage-quick-strip" id="stageQuickStrip">' +
      slides.map(function (sl, idx) {
        var isCur = idx === state.presentingSlideIndex;
        var label = state.presentingSetlistId && sl.isTitleSlide
          ? sl.songTitle
          : sl.sectionName;
        return (
          '<button type="button" class="stage-quick-card ' + (isCur ? 'current' : '') + '" data-stage-strip-jump="' + idx + '">' +
          '<div class="stage-quick-meta"><span class="truncate">' + escapeHtml(label) + '</span><span>#' + (idx + 1) + '</span></div>' +
          '<div class="stage-quick-text">' + escapeHtml(sl.lines && sl.lines.length > 0 ? sl.lines.join(' ') : (sl.cueText || 'Instrumental Interlude')) + '</div>' +
          '</button>'
        );
      }).join('') +
      '</div>'
    );
  }

  function syncStageDisplayInPlace() {
    var overlay = document.getElementById('stageDisplayOverlay');
    if (!overlay) {
      render();
      return;
    }
    var deck = getActivePresentationDeck();
    var slides = deck.slides;
    var currentSlide = slides[state.presentingSlideIndex] || slides[0] || null;
    var bg = Slides.getPresentationBackgroundStyles(state.presentationSettings);
    var isBlack = Boolean(state.presenterIsBlank);
    var isWhite = Boolean(!isBlack && state.presenterIsWhite);
    var isCleared = Boolean(state.presenterIsCleared);
    var isFs = Boolean(state.stageFullScreenOnly);

    overlay.classList.toggle('is-fullscreen-only', isFs);
    if (!isFs) overlay.classList.remove('is-idle');

    var canvas = document.getElementById('stageDisplayCanvas');
    if (canvas) {
      canvas.classList.toggle('is-blank', isBlack);
      canvas.classList.toggle('is-white', isWhite);
    }

    var mount = document.getElementById('stageSlideMount');
    if (mount) {
      mount.innerHTML = buildStageSlideInnerHtml(currentSlide, bg);
    }

    // Presenter bar controls
    var barCount = document.getElementById('stageBarCount');
    if (barCount) {
      barCount.textContent = (slides.length > 0 ? state.presentingSlideIndex + 1 : 0) + ' / ' + slides.length;
    }
    var barPrev = document.getElementById('stageBarPrev');
    if (barPrev) barPrev.disabled = state.presentingSlideIndex <= 0;
    var barNext = document.getElementById('stageBarNext');
    if (barNext) barNext.disabled = state.presentingSlideIndex >= slides.length - 1;
    var barBlank = document.getElementById('stageBarBlank');
    if (barBlank) {
      barBlank.classList.toggle('btn-danger', isBlack);
      barBlank.classList.toggle('btn-secondary', !isBlack);
    }
    var barWhite = document.getElementById('stageBarWhite');
    if (barWhite) {
      barWhite.classList.toggle('btn-primary', isWhite);
      barWhite.classList.toggle('btn-secondary', !isWhite);
    }
    var barClear = document.getElementById('stageBarClear');
    if (barClear) {
      barClear.classList.toggle('btn-amber', isCleared);
      barClear.classList.toggle('btn-secondary', !isCleared);
    }
    var barCastBadge = document.getElementById('stageBarCastBadge');
    if (barCastBadge) {
      barCastBadge.classList.toggle('is-not-casting', !state.isCasting);
      barCastBadge.innerHTML = '<span class="casting-dot"></span> ' + (state.isCasting ? 'Casting' : 'Not Casting');
    }
    var barCastBtn = document.getElementById('stageBarCastBtn');
    if (barCastBtn) {
      barCastBtn.classList.toggle('btn-primary', !state.isCasting);
      barCastBtn.classList.toggle('btn-danger', Boolean(state.isCasting));
      barCastBtn.innerHTML = state.isCasting
        ? icon('x', 'icon-sm') + ' Stop'
        : icon('play', 'icon-sm') + ' Play';
      barCastBtn.title = state.isCasting ? 'Stop casting to TV' : 'Play (Cast to TV screen)';
    }

    // Sync visible slide deck (section.presenter-center.stage-deck-pane)
    var curLabel = currentSlide
      ? (state.presentingSetlistId ? (currentSlide.songTitle || currentSlide.sectionName) : currentSlide.sectionName)
      : '';
    var deckPane = document.getElementById('stageDeckPane');
    if (deckPane) {
      deckPane.querySelectorAll('[data-stage-jump-label]').forEach(function (pill) {
        pill.classList.toggle('active', pill.getAttribute('data-stage-jump-label') === curLabel);
      });
      var currentTile = null;
      deckPane.querySelectorAll('[data-stage-slide]').forEach(function (tile) {
        var idx = parseInt(tile.getAttribute('data-stage-slide'), 10);
        var isCur = idx === state.presentingSlideIndex;
        var isNxt = idx === state.presentingSlideIndex + 1;
        tile.classList.toggle('current', isCur);
        tile.classList.toggle('next', isNxt);
        var lbl = tile.querySelector('.stage-tile-label');
        if (lbl) {
          lbl.style.color = isCur ? 'var(--text-indigo)' : isNxt ? 'var(--text-amber)' : 'var(--text-muted)';
        }
        if (isCur) currentTile = tile;
      });
      if (currentTile && !isFs && typeof currentTile.scrollIntoView === 'function') {
        currentTile.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }

    // Fullscreen HUD controls
    var countBtn = document.getElementById('stageHudCount');
    if (countBtn) {
      countBtn.textContent = (slides.length > 0 ? state.presentingSlideIndex + 1 : 0) + ' / ' + slides.length;
    }
    var prevBtn = document.getElementById('stagePrevBtn');
    if (prevBtn) prevBtn.disabled = state.presentingSlideIndex <= 0;
    var nextBtn = document.getElementById('stageNextBtn');
    if (nextBtn) nextBtn.disabled = state.presentingSlideIndex >= slides.length - 1;
    var blankBtn = document.getElementById('stageBlankBtn');
    if (blankBtn) blankBtn.classList.toggle('active', isBlack);
    var gridBtn = document.getElementById('stageGridBtn');
    if (gridBtn) gridBtn.classList.toggle('active', Boolean(state.stageShowGrid));

    var oldStrip = document.getElementById('stageQuickStrip');
    if (oldStrip) oldStrip.remove();
    if (state.stageShowGrid && isFs) {
      var hud = document.getElementById('stageHud');
      if (hud) {
        hud.insertAdjacentHTML('beforebegin', buildStageQuickStripHtml(slides));
        document.querySelectorAll('[data-stage-strip-jump]').forEach(function (btn) {
          btn.addEventListener('click', function (e) {
            e.stopPropagation();
            var idx = parseInt(btn.getAttribute('data-stage-strip-jump'), 10) || 0;
            state.stageShowGrid = false;
            goToPresentationSlide(idx, idx > state.presentingSlideIndex ? 'next' : 'prev');
            pokeStageHud();
          });
        });
      }
    }
    pokeStageHud();
  }

  function goToPresentationSlide(targetIndex, dir) {
    var deck = getActivePresentationDeck();
    if (deck.slides.length === 0) return;
    var clamped = Math.max(0, Math.min(deck.slides.length - 1, targetIndex));
    if (clamped === state.presentingSlideIndex && !state.presenterIsCleared && !state.presenterIsBlank && !state.presenterIsWhite) {
      return;
    }
    state.presentingSlideIndex = clamped;
    state.presenterIsCleared = false;
    state.presenterIsBlank = false;
    state.presenterIsWhite = false;
    state.stageSlideDir = dir || 'fade';
    broadcastProjection();
    if (state.isStageDisplay) {
      syncStageDisplayInPlace();
    } else {
      render();
    }
  }

  function renderStageDisplayOverlay() {
    if ((!state.presentingSongId && !state.presentingSetlistId) || !state.isStageDisplay) return '';
    var deck = getActivePresentationDeck();
    var slides = deck.slides;
    if (slides.length === 0) return '';

    var s = state.presentationSettings;
    var currentSlide = slides[state.presentingSlideIndex] || slides[0] || null;
    var bg = Slides.getPresentationBackgroundStyles(s);
    var isBlack = state.presenterIsBlank;
    var isWhite = !isBlack && state.presenterIsWhite;
    var isCleared = Boolean(state.presenterIsCleared);
    var isFs = Boolean(state.stageFullScreenOnly);

    var html =
      '<div class="stage-presenter-root ' + (isFs ? 'is-fullscreen-only' : '') + '" id="stageDisplayOverlay">' +
      '<div class="stage-left-pane">' +
      '<div class="stage-display-canvas ' + (isBlack ? 'is-blank ' : '') + (isWhite ? 'is-white ' : '') + '" id="stageDisplayCanvas" style="' + bg.background + '">';

    if (bg.imageStyle) {
      html += '<div class="proj-layer-image" style="' + bg.imageStyle + '"></div>';
    }
    if (bg.overlayStyle) {
      html += '<div class="proj-layer-overlay" style="' + bg.overlayStyle + '"></div>';
    }

    html +=
      '<div id="stageSlideMount">' + buildStageSlideInnerHtml(currentSlide, bg) + '</div>' +
      '</div>' +
      '<div class="stage-presenter-bar" id="stagePresenterBar">' +
      '<div class="stage-bar-group">' +
      '<button type="button" class="btn btn-secondary" id="stageBarPrev" title="Previous slide [←]"' + (state.presentingSlideIndex <= 0 ? ' disabled' : '') + '>' + icon('chevronLeft', 'icon-sm') + ' Prev</button>' +
      '<span class="tabular" id="stageBarCount" style="font-size:12px;font-weight:700;padding:0 8px;color:var(--text-main)">' + (slides.length > 0 ? state.presentingSlideIndex + 1 : 0) + ' / ' + slides.length + '</span>' +
      '<button type="button" class="btn btn-primary" id="stageBarNext" title="Next slide [→]"' + (state.presentingSlideIndex >= slides.length - 1 ? ' disabled' : '') + '>Next ' + icon('chevronRight', 'icon-sm') + '</button>' +
      '</div>' +
      '<div class="stage-bar-group">' +
      '<span class="casting-status-pill ' + (state.isCasting ? '' : 'is-not-casting') + '" id="stageBarCastBadge" style="padding:5px 11px;font-size:12px"><span class="casting-dot"></span> ' + (state.isCasting ? 'Casting' : 'Not Casting') + '</span>' +
      '<button type="button" class="btn ' + (state.isCasting ? 'btn-danger' : 'btn-primary') + '" id="stageBarCastBtn" title="' + (state.isCasting ? 'Stop casting to TV' : 'Play (Cast to TV screen)') + '">' + (state.isCasting ? icon('x', 'icon-sm') + ' Stop' : icon('play', 'icon-sm') + ' Play') + '</button>' +
      '<a href="' + escapeHtml(getAudienceScreenHref()) + '" target="abide_audience_screen" class="btn btn-secondary" id="stageBarAudienceBtn" title="Open full-screen lyrics on TV / 2nd monitor">' + icon('monitor', 'icon-sm') + ' TV Screen</a>' +
      '<button type="button" class="btn btn-secondary" id="stageBarEditBtn" title="Edit slide text [E]">' + icon('edit', 'icon-sm') + ' Edit Text</button>' +
      '<button type="button" class="btn ' + (isBlack ? 'btn-danger' : 'btn-secondary') + '" id="stageBarBlank" title="Black screen [B]">' + icon('eyeOff', 'icon-sm') + ' Black</button>' +
      '<button type="button" class="btn ' + (isWhite ? 'btn-primary' : 'btn-secondary') + '" id="stageBarWhite" title="White screen [W]">White</button>' +
      '<button type="button" class="btn ' + (isCleared ? 'btn-amber' : 'btn-secondary') + '" id="stageBarClear" title="Clear lyrics [C]">Clear</button>' +
      '<button type="button" class="btn btn-secondary" id="stageBarFsBtn" title="Full Screen [F]">' + icon('maximize', 'icon-sm') + ' Full Screen</button>' +
      '<button type="button" class="btn btn-ghost" id="stageBarExitBtn" title="Exit presenter view [Esc]">' + icon('x', 'icon-sm') + ' Exit</button>' +
      '</div>' +
      '</div>' +
      '</div>';

    html += buildStageDeckHtml(slides);
    html += buildStageQuickStripHtml(slides);

    html +=
      '<div class="stage-hud" id="stageHud">' +
      '<button type="button" class="stage-hud-btn" id="stagePrevBtn" title="Previous slide [←]"' + (state.presentingSlideIndex <= 0 ? ' disabled' : '') + '>' + icon('chevronLeft', 'icon-sm') + '</button>' +
      '<button type="button" class="stage-hud-count tabular" id="stageHudCount" title="All slides [G]">' + (slides.length > 0 ? state.presentingSlideIndex + 1 : 0) + ' / ' + slides.length + '</button>' +
      '<button type="button" class="stage-hud-btn" id="stageNextBtn" title="Next slide [→]"' + (state.presentingSlideIndex >= slides.length - 1 ? ' disabled' : '') + '>' + icon('chevronRight', 'icon-sm') + '</button>' +
      '<button type="button" class="stage-hud-btn ' + (state.stageShowGrid ? 'active' : '') + '" id="stageGridBtn" title="All slides [G]">' + icon('grid', 'icon-sm') + '</button>' +
      '<button type="button" class="stage-hud-btn ' + (isBlack ? 'active' : '') + '" id="stageBlankBtn" title="Black screen [B]">' + icon('eyeOff', 'icon-sm') + '</button>' +
      '<button type="button" class="stage-hud-btn" id="stageHudFsBtn" title="Show slide deck [F]">' + icon('minimize', 'icon-sm') + '</button>' +
      '<button type="button" class="stage-hud-btn" id="stageExitBtn" title="End slide show [Esc]">' + icon('x', 'icon-sm') + '</button>' +
      '</div>' +
      '</div>';

    return html;
  }

  function openNewSongEditor() {
    state.editingSong = {
      id: makeId('song'),
      title: '',
      artist: '',
      ccli: '',
      defaultKey: 'G',
      tempo: 72,
      timeSignature: '4/4',
      themes: [],
      notes: '',
      autoChords: true,
      sections: [
        { id: makeId('sec'), name: 'Verse 1', type: 'verse', rawText: '' },
        { id: makeId('sec'), name: 'Chorus', type: 'chorus', rawText: '' },
      ],
    };
    render();
  }

  function openEditSongEditor(song) {
    state.editingSong = Object.assign({ autoChords: true }, JSON.parse(JSON.stringify(song)));
    render();
  }

  function syncDraftFromForm() {
    var draft = state.editingSong;
    if (!draft) return;
    var titleEl = document.getElementById('editTitle');
    if (titleEl) draft.title = titleEl.value;
    var artistEl = document.getElementById('editArtist');
    if (artistEl) draft.artist = artistEl.value;
    var keyEl = document.getElementById('editKey');
    if (keyEl) draft.defaultKey = keyEl.value;
    var tempoEl = document.getElementById('editTempo');
    if (tempoEl) draft.tempo = parseInt(tempoEl.value, 10) || 72;
    var ccliEl = document.getElementById('editCcli');
    if (ccliEl) draft.ccli = ccliEl.value;
    var themesEl = document.getElementById('editThemes');
    if (themesEl) {
      draft.themes = themesEl.value
        .split(',')
        .map(function (t) { return t.trim(); })
        .filter(Boolean);
    }
    var notesEl = document.getElementById('editNotes');
    if (notesEl) draft.notes = notesEl.value;
    var autoChordsEl = document.getElementById('editAutoChords');
    if (autoChordsEl) draft.autoChords = Boolean(autoChordsEl.checked);

    draft.sections.forEach(function (sec, idx) {
      var nEl = document.querySelector('[data-sec-name="' + idx + '"]');
      var tEl = document.querySelector('[data-sec-type="' + idx + '"]');
      var txtEl = document.querySelector('[data-sec-text="' + idx + '"]');
      if (nEl) sec.name = nEl.value;
      if (tEl) sec.type = tEl.value;
      if (txtEl) sec.rawText = txtEl.value;
    });
  }

  function bindEvents() {
    // Navigation links
    document.querySelectorAll('[data-nav]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        state.activeTab = btn.getAttribute('data-nav');
        render();
        if (state.activeTab === 'sync' && state.isOnline) {
          refreshSavedDevices();
        }
      });
    });

    // Header actions
    on('headerSyncBtn', 'click', function () {
      state.activeTab = 'sync';
      render();
      if (state.isOnline) runSync(false);
    });

    on('headerQrBtn', 'click', function () {
      state.qrUrlInput = getWebsiteShareUrl();
      state.showQrModal = true;
      render();
    });

    on('themeToggleBtn', 'click', function () {
      var next = state.uiTheme === 'light' ? 'dark' : 'light';
      state.uiTheme = next;
      applyUiTheme(next);
      render();
    });

    on('installAppBtn', 'click', function () {
      if (state.deferredPrompt) {
        state.deferredPrompt.prompt();
        state.deferredPrompt.userChoice.then(function () {
          state.deferredPrompt = null;
          render();
        });
      } else {
        state.showIosGuide = true;
        render();
      }
    });

    // Song library search & filters
    on('songSearchInput', 'input', function (e) {
      state.searchQuery = e.target.value;
      render();
    });
    on('clearSearchBtn', 'click', function () {
      state.searchQuery = '';
      render();
    });
    on('keyFilterSelect', 'change', function (e) {
      state.keyFilter = e.target.value;
      render();
    });
    on('resetFiltersBtn', 'click', function () {
      state.searchQuery = '';
      state.keyFilter = 'All';
      render();
    });
    on('emptyResetBtn', 'click', function () {
      state.searchQuery = '';
      state.keyFilter = 'All';
      render();
    });
    on('newSongBtn', 'click', openNewSongEditor);
    on('emptyAddSongBtn', 'click', openNewSongEditor);

    // Song cards & setlist rows (present vs open detail)
    document.querySelectorAll('[data-present-song]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        openPresenter(btn.getAttribute('data-present-song'));
      });
    });
    document.querySelectorAll('[data-present-setlist-song]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        openSetlistPresenter(state.selectedSetlistId, btn.getAttribute('data-present-setlist-song'));
      });
    });
    document.querySelectorAll('[data-open-song]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        if (e.target.closest('[data-present-song]')) return;
        e.stopPropagation();
        openSongDetail(el.getAttribute('data-open-song'));
      });
    });

    // Setlists tab events
    on('serviceFilterSelect', 'change', function (e) {
      state.setlistServiceFilter = e.target.value;
      render();
    });
    document.querySelectorAll('[data-select-setlist]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.selectedSetlistId = btn.getAttribute('data-select-setlist');
        state.confirmDeleteSetlistId = null;
        render();
      });
    });

    function openNewSetlist() {
      state.editingSetlistId = null;
      state.setlistForm = {
        name: '',
        date: new Date().toISOString().split('T')[0],
        serviceType: state.setlistServiceFilter !== 'All' ? state.setlistServiceFilter : 'Morning Worship',
        theme: '',
      };
      state.showSetlistFormModal = true;
      render();
    }
    on('newSetlistBtn', 'click', openNewSetlist);
    on('emptyNewSetlistBtn', 'click', openNewSetlist);

    on('editSetlistBtn', 'click', function () {
      var sl = findSetlistById(state.selectedSetlistId);
      if (!sl) return;
      state.editingSetlistId = sl.id;
      state.setlistForm = {
        name: sl.name || '',
        date: sl.date || '',
        serviceType: sl.serviceType || 'Morning Worship',
        theme: sl.theme || '',
      };
      state.showSetlistFormModal = true;
      render();
    });

    on('deleteSetlistBtn', 'click', function () {
      state.confirmDeleteSetlistId = state.selectedSetlistId;
      render();
    });
    on('cancelDeleteSetlistBtn', 'click', function () {
      state.confirmDeleteSetlistId = null;
      render();
    });
    on('confirmDeleteSetlistBtn', 'click', function () {
      var id = state.confirmDeleteSetlistId;
      if (!id) return;
      Storage.deleteLocalSetlist(id).then(function () {
        state.setlists = state.setlists.filter(function (s) { return s.id !== id; });
        state.selectedSetlistId = state.setlists[0] ? state.setlists[0].id : null;
        state.confirmDeleteSetlistId = null;
        state.hasPending = Storage.hasPendingChanges();
        showToast('Setlist deleted');
        scheduleAutoSync();
        render();
      });
    });

    on('presentSetlistBtn', 'click', function () {
      openSetlistPresenter(state.selectedSetlistId);
    });

    on('exportChordPdfBtn', 'click', function () {
      var sl = findSetlistById(state.selectedSetlistId);
      if (!sl) return;
      Exporter.exportSetlistAsPDF(sl, state.songs, true);
      showToast('Downloaded Chord Sheet PDF');
    });
    on('exportLyricPdfBtn', 'click', function () {
      var sl = findSetlistById(state.selectedSetlistId);
      if (!sl) return;
      Exporter.exportSetlistAsPDF(sl, state.songs, false);
      showToast('Downloaded Lyrics PDF');
    });
    on('exportTxtBtn', 'click', function () {
      var sl = findSetlistById(state.selectedSetlistId);
      if (!sl) return;
      var txt = Exporter.generateSetlistText(sl, state.songs, false);
      var safeName = sl.name.replace(/[^a-zA-Z0-9_-]/g, '_');
      Exporter.downloadTextFile(safeName + '_lyrics.txt', txt);
      showToast('Downloaded setlist text file');
    });

    on('addSongToSetlistBtn', 'click', function () {
      state.pickerSearch = '';
      state.showSongPickerModal = true;
      render();
    });
    on('addInterludeBtn', 'click', function () {
      state.liturgyForm = { type: 'interlude', title: 'Interlude', content: '', durationMinutes: 2 };
      state.showLiturgyModal = true;
      render();
    });
    on('addLiturgyBtn', 'click', function () {
      state.liturgyForm = { type: 'liturgy', title: '', content: '', durationMinutes: 3 };
      state.showLiturgyModal = true;
      render();
    });

    // Reorder / change key / remove setlist items
    document.querySelectorAll('[data-move-item]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sl = findSetlistById(state.selectedSetlistId);
        if (!sl) return;
        var idx = parseInt(btn.getAttribute('data-move-item'), 10);
        var dir = parseInt(btn.getAttribute('data-dir'), 10);
        var target = idx + dir;
        if (target < 0 || target >= sl.items.length) return;
        var tmp = sl.items[idx];
        sl.items[idx] = sl.items[target];
        sl.items[target] = tmp;
        Storage.saveLocalSetlist(sl).then(function (updated) {
          state.hasPending = Storage.hasPendingChanges();
          var pos = state.setlists.findIndex(function (s) { return s.id === updated.id; });
          if (pos >= 0) state.setlists[pos] = updated;
          scheduleAutoSync();
          render();
        });
      });
    });

    document.querySelectorAll('[data-item-key]').forEach(function (sel) {
      sel.addEventListener('change', function (e) {
        var sl = findSetlistById(state.selectedSetlistId);
        if (!sl) return;
        var itemId = sel.getAttribute('data-item-key');
        var item = sl.items.find(function (it) { return it.id === itemId; });
        if (!item) return;
        item.targetKey = e.target.value;
        Storage.saveLocalSetlist(sl).then(function (updated) {
          state.hasPending = Storage.hasPendingChanges();
          var pos = state.setlists.findIndex(function (s) { return s.id === updated.id; });
          if (pos >= 0) state.setlists[pos] = updated;
          showToast('Key updated to ' + item.targetKey);
          scheduleAutoSync();
          render();
        });
      });
    });

    document.querySelectorAll('[data-remove-item]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sl = findSetlistById(state.selectedSetlistId);
        if (!sl) return;
        var itemId = btn.getAttribute('data-remove-item');
        sl.items = sl.items.filter(function (it) { return it.id !== itemId; });
        Storage.saveLocalSetlist(sl).then(function (updated) {
          state.hasPending = Storage.hasPendingChanges();
          var pos = state.setlists.findIndex(function (s) { return s.id === updated.id; });
          if (pos >= 0) state.setlists[pos] = updated;
          scheduleAutoSync();
          render();
        });
      });
    });

    // Sync tab events
    on('syncNowBtn', 'click', function () { runSync(false); });
    on('deviceNameInput', 'input', function (e) {
      state.deviceNameDraft = e.target.value;
    });
    on('deviceNameForm', 'submit', function (e) {
      e.preventDefault();
      var savedName = Storage.setDeviceName(state.deviceNameDraft);
      state.deviceName = savedName;
      state.deviceNameDraft = savedName;
      showToast('Device saver named "' + savedName + '"');
      render();
      runSync(true);
    });
    on('syncQrPreviewBtn', 'click', function () {
      state.qrUrlInput = getWebsiteShareUrl();
      state.showQrModal = true;
      render();
    });
    on('openQrModalBtn', 'click', function () {
      state.qrUrlInput = getWebsiteShareUrl();
      state.showQrModal = true;
      render();
    });
    on('downloadSyncQrPngBtn', 'click', function () {
      if (QR && QR.downloadPng(getWebsiteShareUrl(), 'abide-worship-qr.png', 'ABIDE WORSHIP')) {
        showToast('Downloaded Website QR PNG');
      }
    });
    on('copyShareUrlBtn', 'click', function () {
      var url = getWebsiteShareUrl();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () {
          showToast('App link copied to clipboard');
        }).catch(function () {
          showToast('Copy link: ' + url);
        });
      } else {
        showToast('Copy link: ' + url);
      }
    });
    on('nativeShareBtn', 'click', function () {
      var url = getWebsiteShareUrl();
      navigator.share({
        title: 'ABIDE Worship',
        text: 'Open our church worship lyrics, setlists, and projection app offline.',
        url: url,
      }).catch(function () {});
    });
    on('exportBackupBtn', 'click', function () {
      var slug = String(state.deviceName || 'device')
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '-')
        .replace(/^-|-$/g, '') || 'device';
      var backup = {
        exportedAt: new Date().toISOString(),
        deviceId: state.deviceId,
        deviceName: state.deviceName,
        songs: state.songs,
        setlists: state.setlists,
        presentationSettings: state.presentationSettings,
      };
      Exporter.downloadTextFile(
        'abide-' + slug + '-backup-' + new Date().toISOString().split('T')[0] + '.json',
        JSON.stringify(backup, null, 2)
      );
      showToast('Backup JSON downloaded for ' + state.deviceName);
    });
    on('importBackupInput', 'change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(String(reader.result));
          var ops = [];
          if (Array.isArray(parsed.songs)) {
            state.songs = parsed.songs;
            ops.push(Storage.saveLocalSongs(parsed.songs));
          }
          if (Array.isArray(parsed.setlists)) {
            state.setlists = parsed.setlists;
            state.selectedSetlistId = parsed.setlists[0] ? parsed.setlists[0].id : null;
            ops.push(Storage.saveLocalSetlists(parsed.setlists));
          }
          if (parsed.presentationSettings && typeof parsed.presentationSettings === 'object') {
            var importedSettings = Object.assign({}, Storage.DEFAULT_PRESENTATION_SETTINGS, parsed.presentationSettings);
            state.presentationSettings = importedSettings;
            Storage.savePresentationSettings(importedSettings);
            if (importedSettings.backgroundImage) {
              ops.push(Storage.saveBackgroundImage(importedSettings.backgroundImage).then(function () {
                return Storage.syncBackgroundImageWithServer(importedSettings.backgroundImage);
              }));
            }
          }
          Promise.all(ops).then(function () {
            showToast('Backup imported and saved');
            scheduleAutoSync();
            render();
          });
        } catch (err) {
          showToast('Invalid JSON backup file');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    // Song Detail Modal events
    on('songDetailBackdrop', 'click', function (e) {
      if (e.target.id === 'songDetailBackdrop') {
        state.detailSongId = null;
        render();
      }
    });
    on('closeDetailModalBtn', 'click', function () {
      state.detailSongId = null;
      render();
    });
    on('editDetailSongBtn', 'click', function () {
      var song = findSongById(state.detailSongId);
      if (song) openEditSongEditor(song);
    });
    on('deleteDetailSongBtn', 'click', function () {
      state.confirmDeleteSongId = state.detailSongId;
      render();
    });
    on('cancelDeleteSongBtn', 'click', function () {
      state.confirmDeleteSongId = null;
      render();
    });
    on('confirmDeleteSongBtn', 'click', function () {
      var id = state.confirmDeleteSongId;
      if (!id) return;
      Storage.deleteLocalSong(id).then(function () {
        state.songs = state.songs.filter(function (s) { return s.id !== id; });
        state.detailSongId = null;
        state.confirmDeleteSongId = null;
        state.hasPending = Storage.hasPendingChanges();
        showToast('Song deleted from library');
        scheduleAutoSync();
        render();
      });
    });

    function stepDetailKey(delta) {
      var song = findSongById(state.detailSongId);
      if (!song) return;
      var cur = state.detailKey || song.defaultKey;
      var scale = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
      var idx = scale.indexOf(cur);
      if (idx === -1) {
        var sharpScale = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
        idx = sharpScale.indexOf(cur);
      }
      if (idx === -1) idx = 0;
      state.detailKey = scale[(idx + delta + 12) % 12];
      render();
    }
    on('transposeDownBtn', 'click', function () { stepDetailKey(-1); });
    on('transposeUpBtn', 'click', function () { stepDetailKey(1); });
    on('transposeKeySelect', 'change', function (e) {
      state.detailKey = e.target.value;
      render();
    });
    on('resetKeyBtn', 'click', function () {
      var song = findSongById(state.detailSongId);
      if (song) {
        state.detailKey = song.defaultKey;
        render();
      }
    });
    on('toggleCapoBtn', 'click', function () {
      state.detailShowCapo = !state.detailShowCapo;
      render();
    });
    on('modeChordsBtn', 'click', function () {
      state.detailShowChords = true;
      render();
    });
    on('modeLyricsBtn', 'click', function () {
      state.detailShowChords = false;
      render();
    });
    on('modeGuitarBtn', 'click', function () {
      state.detailInstrument = 'guitar';
      render();
    });
    on('modePianoBtn', 'click', function () {
      state.detailInstrument = 'piano';
      render();
    });
    on('openAddToSetBtn', 'click', function () {
      state.showAddToSetModal = true;
      render();
    });
    on('exportSingleTxtBtn', 'click', function () {
      var song = findSongById(state.detailSongId);
      if (!song) return;
      var key = state.detailKey || song.defaultKey;
      var out = song.title.toUpperCase() + '\nKey: ' + key + ' | Artist: ' + (song.artist || '') + '\n\n';
      song.sections.forEach(function (sec) {
        out += '[' + sec.name + ']\n';
        var txt = key !== song.defaultKey ? Transposer.transposeRawText(sec.rawText, song.defaultKey, key) : sec.rawText;
        if (state.detailShowChords) {
          txt.split('\n').forEach(function (line) {
            var parsed = Transposer.parseChordsAndLyrics(line);
            out += parsed.lyrics + '\n';
            if (parsed.chords && parsed.chords.length > 0) {
              var chordLine = '';
              parsed.chords.forEach(function (c) {
                while (chordLine.length < c.position) chordLine += ' ';
                if (chordLine.length > 0 && chordLine[chordLine.length - 1] !== ' ') chordLine += ' ';
                chordLine += c.chord;
              });
              out += chordLine + '\n';
            }
          });
          out += '\n';
        } else {
          out += Transposer.stripChordsFromText(txt) + '\n\n';
        }
      });
      Exporter.downloadTextFile(song.title.replace(/[^a-zA-Z0-9_-]/g, '_') + '_' + key + '.txt', out);
      showToast('Downloaded ' + song.title + ' (.txt)');
    });

    // Add to Set Modal
    on('closeAddToSetBtn', 'click', function () {
      state.showAddToSetModal = false;
      render();
    });
    on('addToSetBackdrop', 'click', function (e) {
      if (e.target.id === 'addToSetBackdrop') {
        state.showAddToSetModal = false;
        render();
      }
    });
    document.querySelectorAll('[data-confirm-add-to-set]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sl = findSetlistById(btn.getAttribute('data-confirm-add-to-set'));
        var song = findSongById(state.detailSongId);
        if (!sl || !song) return;
        sl.items = sl.items || [];
        sl.items.push({
          id: makeId('item'),
          type: 'song',
          title: song.title,
          songId: song.id,
          targetKey: state.detailKey || song.defaultKey,
          durationMinutes: 5,
        });
        Storage.saveLocalSetlist(sl).then(function (updated) {
          var pos = state.setlists.findIndex(function (s) { return s.id === updated.id; });
          if (pos >= 0) state.setlists[pos] = updated;
          state.hasPending = Storage.hasPendingChanges();
          state.showAddToSetModal = false;
          showToast('Added "' + song.title + '" to ' + sl.name);
          scheduleAutoSync();
          render();
        });
      });
    });

    // Song Edit Modal
    on('closeSongEditBtn', 'click', function () { state.editingSong = null; render(); });
    on('cancelSongEditBtn', 'click', function () { state.editingSong = null; render(); });
    on('songEditBackdrop', 'click', function (e) {
      if (e.target.id === 'songEditBackdrop') { state.editingSong = null; render(); }
    });
    on('autoGenerateChordsBtn', 'click', function () {
      syncDraftFromForm();
      var draft = state.editingSong;
      if (!draft) return;
      var songKey = draft.defaultKey || 'G';
      draft.sections = (draft.sections || []).map(function (sec, idx) {
        var nextText = Transposer.autoAddChordsToRawText(sec.rawText || '', songKey, sec.type, idx);
        return Object.assign({}, sec, { rawText: nextText });
      });
      render();
      showToast('Added Guitar & Piano chords in Key of ' + songKey);
    });
    on('addInterludeSectionBtn', 'click', function () {
      syncDraftFromForm();
      var interludeNum = state.editingSong.sections.filter(function (s) { return s.type === 'interlude'; }).length + 1;
      state.editingSong.sections.push({
        id: makeId('sec'),
        name: interludeNum > 1 ? 'Interlude ' + interludeNum : 'Interlude',
        type: 'interlude',
        rawText: '',
      });
      render();
    });
    on('addSectionBtn', 'click', function () {
      syncDraftFromForm();
      state.editingSong.sections.push({
        id: makeId('sec'),
        name: 'Verse ' + (state.editingSong.sections.length + 1),
        type: 'verse',
        rawText: '',
      });
      render();
    });
    document.querySelectorAll('[data-remove-sec]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        syncDraftFromForm();
        var idx = parseInt(btn.getAttribute('data-remove-sec'), 10);
        state.editingSong.sections.splice(idx, 1);
        render();
      });
    });
    document.querySelectorAll('[data-sec-text]').forEach(function (textarea) {
      textarea.addEventListener('blur', function () {
        syncDraftFromForm();
        var draft = state.editingSong;
        if (!draft || draft.autoChords === false) return;
        var idx = parseInt(textarea.getAttribute('data-sec-text'), 10);
        var sec = draft.sections[idx];
        if (sec && sec.rawText && sec.rawText.trim() && sec.rawText.indexOf('[') === -1) {
          var songKey = draft.defaultKey || 'G';
          sec.rawText = Transposer.autoAddChordsToRawText(sec.rawText, songKey, sec.type, idx);
          textarea.value = sec.rawText;
        }
      });
      textarea.addEventListener('paste', function () {
        setTimeout(function () {
          syncDraftFromForm();
          var draft = state.editingSong;
          if (!draft || draft.autoChords === false) return;
          var idx = parseInt(textarea.getAttribute('data-sec-text'), 10);
          var sec = draft.sections[idx];
          if (sec && sec.rawText && sec.rawText.trim() && sec.rawText.indexOf('[') === -1) {
            var songKey = draft.defaultKey || 'G';
            sec.rawText = Transposer.autoAddChordsToRawText(sec.rawText, songKey, sec.type, idx);
            textarea.value = sec.rawText;
          }
        }, 50);
      });
    });
    on('songEditForm', 'submit', function (e) {
      e.preventDefault();
      syncDraftFromForm();
      var draft = state.editingSong;
      if (!draft || !draft.title.trim()) return;
      var songKey = draft.defaultKey || 'G';
      var rebuiltSections = draft.sections.map(function (sec, idx) {
        var processedRaw = draft.autoChords !== false
          ? Transposer.autoAddChordsToRawText(sec.rawText || '', songKey, sec.type, idx)
          : Transposer.convertChordLinesToBracketed(sec.rawText || '');
        return Data.buildSection(sec.id || makeId('sec'), sec.name || 'Section', sec.type || 'verse', processedRaw);
      });
      var songObj = Object.assign({}, draft, {
        title: draft.title.trim(),
        artist: (draft.artist || '').trim(),
        sections: rebuiltSections,
        sequence: rebuiltSections.map(function (s) { return s.name; }),
        createdAt: draft.createdAt || Date.now(),
        updatedAt: Date.now(),
      });
      delete songObj.autoChords;
      Storage.saveLocalSong(songObj).then(function (saved) {
        var idx = state.songs.findIndex(function (s) { return s.id === saved.id; });
        if (idx >= 0) state.songs[idx] = saved;
        else state.songs.unshift(saved);
        state.editingSong = null;
        state.hasPending = Storage.hasPendingChanges();
        if (state.detailSongId === saved.id) state.detailKey = saved.defaultKey;
        if (state.presentingSongId || state.presentingSetlistId) {
          var deckAfterSongEdit = getActivePresentationDeck();
          if (deckAfterSongEdit.slides.length > 0 && state.presentingSlideIndex >= deckAfterSongEdit.slides.length) {
            state.presentingSlideIndex = deckAfterSongEdit.slides.length - 1;
          }
          broadcastProjection();
        }
        showToast('Saved "' + saved.title + '"');
        scheduleAutoSync();
        render();
      });
    });

    // Setlist Form Modal
    on('closeSetlistFormBtn', 'click', function () { state.showSetlistFormModal = false; render(); });
    on('cancelSetlistFormBtn', 'click', function () { state.showSetlistFormModal = false; render(); });
    on('setlistFormBackdrop', 'click', function (e) {
      if (e.target.id === 'setlistFormBackdrop') { state.showSetlistFormModal = false; render(); }
    });
    on('setlistForm', 'submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('slName').value.trim();
      var date = document.getElementById('slDate').value;
      var serviceType = document.getElementById('slServiceType').value;
      var theme = document.getElementById('slTheme').value.trim();
      if (!name) return;

      var existing = state.editingSetlistId ? findSetlistById(state.editingSetlistId) : null;
      var obj = existing
        ? Object.assign({}, existing, { name: name, date: date, serviceType: serviceType, theme: theme, updatedAt: Date.now() })
        : {
            id: makeId('setlist'),
            name: name,
            date: date,
            serviceType: serviceType,
            theme: theme,
            items: [],
            createdAt: Date.now(),
            updatedAt: Date.now(),
          };
      Storage.saveLocalSetlist(obj).then(function (saved) {
        var pos = state.setlists.findIndex(function (s) { return s.id === saved.id; });
        if (pos >= 0) state.setlists[pos] = saved;
        else state.setlists.unshift(saved);
        state.selectedSetlistId = saved.id;
        state.showSetlistFormModal = false;
        state.hasPending = Storage.hasPendingChanges();
        showToast(existing ? 'Setlist updated' : 'Setlist created');
        scheduleAutoSync();
        render();
      });
    });

    // Song Picker Modal
    on('closePickerBtn', 'click', function () { state.showSongPickerModal = false; render(); });
    on('pickerBackdrop', 'click', function (e) {
      if (e.target.id === 'pickerBackdrop') { state.showSongPickerModal = false; render(); }
    });
    on('pickerSearchInput', 'input', function (e) {
      state.pickerSearch = e.target.value;
      render();
    });
    document.querySelectorAll('[data-pick-song]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sl = findSetlistById(state.selectedSetlistId);
        var song = findSongById(btn.getAttribute('data-pick-song'));
        if (!sl || !song) return;
        sl.items = sl.items || [];
        sl.items.push({
          id: makeId('item'),
          type: 'song',
          title: song.title,
          songId: song.id,
          targetKey: song.defaultKey,
          durationMinutes: 5,
        });
        Storage.saveLocalSetlist(sl).then(function (updated) {
          var pos = state.setlists.findIndex(function (s) { return s.id === updated.id; });
          if (pos >= 0) state.setlists[pos] = updated;
          state.showSongPickerModal = false;
          state.hasPending = Storage.hasPendingChanges();
          showToast('Added "' + song.title + '"');
          scheduleAutoSync();
          render();
        });
      });
    });

    // Liturgy Modal
    on('closeLiturgyBtn', 'click', function () { state.showLiturgyModal = false; render(); });
    on('cancelLiturgyBtn', 'click', function () { state.showLiturgyModal = false; render(); });
    on('liturgyBackdrop', 'click', function (e) {
      if (e.target.id === 'liturgyBackdrop') { state.showLiturgyModal = false; render(); }
    });
    on('liturgyForm', 'submit', function (e) {
      e.preventDefault();
      var sl = findSetlistById(state.selectedSetlistId);
      if (!sl) return;
      var title = document.getElementById('litTitle').value.trim();
      if (!title) return;
      sl.items = sl.items || [];
      sl.items.push({
        id: makeId('item'),
        type: document.getElementById('litType').value,
        title: title,
        content: document.getElementById('litContent').value.trim(),
        durationMinutes: parseInt(document.getElementById('litDur').value, 10) || 3,
      });
      Storage.saveLocalSetlist(sl).then(function (updated) {
        var pos = state.setlists.findIndex(function (s) { return s.id === updated.id; });
        if (pos >= 0) state.setlists[pos] = updated;
        state.showLiturgyModal = false;
        state.hasPending = Storage.hasPendingChanges();
        showToast('Added to order of service');
        scheduleAutoSync();
        render();
      });
    });

    // iOS Guide Modal
    on('closeIosBtn', 'click', function () { state.showIosGuide = false; render(); });
    on('okIosBtn', 'click', function () { state.showIosGuide = false; render(); });
    on('iosBackdrop', 'click', function (e) {
      if (e.target.id === 'iosBackdrop') { state.showIosGuide = false; render(); }
    });

    // Website QR Code Modal
    on('closeQrModalBtn', 'click', function () { state.showQrModal = false; render(); });
    on('qrBackdrop', 'click', function (e) {
      if (e.target.id === 'qrBackdrop') { state.showQrModal = false; render(); }
    });
    document.querySelectorAll('[data-qr-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.qrMode = btn.getAttribute('data-qr-mode') || 'app';
        state.qrUrlInput = state.qrMode === 'audience' ? getAudienceScreenShareUrl() : getWebsiteShareUrl();
        render();
      });
    });
    on('qrUrlInput', 'input', function (e) {
      state.qrUrlInput = e.target.value;
      render();
    });
    on('resetQrUrlBtn', 'click', function () {
      state.qrUrlInput = state.qrMode === 'audience' ? getAudienceScreenShareUrl() : getWebsiteShareUrl();
      render();
    });
    on('copyQrUrlBtn', 'click', function () {
      var fallback = state.qrMode === 'audience' ? getAudienceScreenShareUrl() : getWebsiteShareUrl();
      var url = (state.qrUrlInput || '').trim() || fallback;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () {
          showToast(state.qrMode === 'audience' ? 'Audience screen link copied' : 'Website link copied');
        }).catch(function () {
          showToast('Copy link: ' + url);
        });
      } else {
        showToast('Copy link: ' + url);
      }
    });
    on('downloadQrPngBtn', 'click', function () {
      var fallback = state.qrMode === 'audience' ? getAudienceScreenShareUrl() : getWebsiteShareUrl();
      var url = (state.qrUrlInput || '').trim() || fallback;
      if (QR && QR.downloadPng(url, 'abide-worship-qr.png', 'ABIDE WORSHIP')) {
        showToast('Downloaded QR code PNG');
      }
    });
    on('downloadQrSvgBtn', 'click', function () {
      var fallback = state.qrMode === 'audience' ? getAudienceScreenShareUrl() : getWebsiteShareUrl();
      var url = (state.qrUrlInput || '').trim() || fallback;
      if (QR && QR.downloadSvg(url, 'abide-worship-qr.svg')) {
        showToast('Downloaded QR code SVG');
      }
    });
    on('shareQrBtn', 'click', function () {
      var fallback = state.qrMode === 'audience' ? getAudienceScreenShareUrl() : getWebsiteShareUrl();
      var url = (state.qrUrlInput || '').trim() || fallback;
      navigator.share({
        title: 'ABIDE Worship',
        text: 'Open ABIDE Worship on your phone.',
        url: url,
      }).catch(function () {});
    });

    // Presenter Console events
    on('headerPlayScreenBtn', 'click', enterStageDisplay);
    on('headerEditSlideBtn', 'click', function () {
      openSlideEditor();
    });
    on('stageBarEditBtn', 'click', function (e) {
      e.stopPropagation();
      openSlideEditor();
    });
    on('closeSlideEditBtn', 'click', function () {
      state.editingSlide = null;
      render();
    });
    on('cancelSlideEditBtn', 'click', function () {
      state.editingSlide = null;
      render();
    });
    on('slideEditBackdrop', 'click', function (e) {
      if (e.target.id === 'slideEditBackdrop') {
        state.editingSlide = null;
        render();
      }
    });
    on('slideEditFullSongBtn', 'click', function () {
      var ed = state.editingSlide;
      var song = ed && ed.songId ? findSongById(ed.songId) : null;
      state.editingSlide = null;
      if (song) {
        openEditSongEditor(song);
      } else {
        render();
      }
    });
    on('slideEditForm', 'submit', function (e) {
      e.preventDefault();
      saveSlideEditForm();
    });
    on('stageBarCastBtn', 'click', function (e) {
      e.stopPropagation();
      toggleCasting();
    });
    on('headerAudienceBtn', 'click', function () {
      state.isCasting = true;
      setTimeout(function () {
        broadcastProjection();
        render();
      }, 200);
    });
    on('stageBarAudienceBtn', 'click', function (e) {
      e.stopPropagation();
      state.isCasting = true;
      setTimeout(function () {
        broadcastProjection();
        syncStageDisplayInPlace();
      }, 200);
    });
    on('closePresenterBtn', 'click', function () {
      state.isCasting = false;
      broadcastProjection();
      state.isStageDisplay = false;
      state.stageFullScreenOnly = false;
      state.stageShowGrid = false;
      state.presentingSongId = null;
      state.presentingSetlistId = null;
      render();
    });
    on('stageBarExitBtn', 'click', function (e) {
      e.stopPropagation();
      exitStageDisplay();
    });
    on('stageExitBtn', 'click', function (e) {
      e.stopPropagation();
      exitStageDisplay();
    });
    on('stageBarPrev', 'click', function (e) {
      e.stopPropagation();
      goToPresentationSlide(state.presentingSlideIndex - 1, 'prev');
    });
    on('stagePrevBtn', 'click', function (e) {
      e.stopPropagation();
      goToPresentationSlide(state.presentingSlideIndex - 1, 'prev');
    });
    on('stageBarNext', 'click', function (e) {
      e.stopPropagation();
      goToPresentationSlide(state.presentingSlideIndex + 1, 'next');
    });
    on('stageNextBtn', 'click', function (e) {
      e.stopPropagation();
      goToPresentationSlide(state.presentingSlideIndex + 1, 'next');
    });
    on('stageBarBlank', 'click', function (e) {
      e.stopPropagation();
      state.presenterIsBlank = !state.presenterIsBlank;
      state.presenterIsWhite = false;
      broadcastProjection();
      syncStageDisplayInPlace();
    });
    on('stageBarWhite', 'click', function (e) {
      e.stopPropagation();
      state.presenterIsWhite = !state.presenterIsWhite;
      state.presenterIsBlank = false;
      broadcastProjection();
      syncStageDisplayInPlace();
    });
    on('stageBarClear', 'click', function (e) {
      e.stopPropagation();
      state.presenterIsCleared = !state.presenterIsCleared;
      broadcastProjection();
      syncStageDisplayInPlace();
    });
    on('stageBarFsBtn', 'click', function (e) {
      e.stopPropagation();
      toggleStageFullscreen();
    });
    on('stageHudFsBtn', 'click', function (e) {
      e.stopPropagation();
      toggleStageFullscreen();
    });
    on('stageHudCount', 'click', function (e) {
      e.stopPropagation();
      state.stageShowGrid = !state.stageShowGrid;
      syncStageDisplayInPlace();
    });
    on('stageGridBtn', 'click', function (e) {
      e.stopPropagation();
      state.stageShowGrid = !state.stageShowGrid;
      syncStageDisplayInPlace();
    });
    on('stageBlankBtn', 'click', function (e) {
      e.stopPropagation();
      state.presenterIsBlank = !state.presenterIsBlank;
      state.presenterIsWhite = false;
      broadcastProjection();
      syncStageDisplayInPlace();
    });
    on('stageHud', 'click', function (e) {
      e.stopPropagation();
      pokeStageHud();
    });
    on('stageQuickStrip', 'click', function (e) {
      e.stopPropagation();
      pokeStageHud();
    });
    document.querySelectorAll('[data-stage-jump]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var idx = parseInt(btn.getAttribute('data-stage-jump'), 10) || 0;
        goToPresentationSlide(idx, idx > state.presentingSlideIndex ? 'next' : 'prev');
      });
    });
    document.querySelectorAll('[data-stage-strip-jump]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var idx = parseInt(btn.getAttribute('data-stage-strip-jump'), 10) || 0;
        state.stageShowGrid = false;
        goToPresentationSlide(idx, idx > state.presentingSlideIndex ? 'next' : 'prev');
      });
    });

    var stageOverlayEl = document.getElementById('stageDisplayOverlay');
    if (stageOverlayEl) {
      stageOverlayEl.addEventListener('mousemove', pokeStageHud);
      stageOverlayEl.addEventListener('touchstart', pokeStageHud, { passive: true });
    }

    var stageCanvasEl = document.getElementById('stageDisplayCanvas');
    if (stageCanvasEl) {
      var touchStartX = null;
      var touchStartY = null;
      var skipNextStageClick = false;
      stageCanvasEl.addEventListener('touchstart', function (e) {
        pokeStageHud();
        if (e.touches && e.touches.length === 1) {
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
        }
      }, { passive: true });
      stageCanvasEl.addEventListener('touchend', function (e) {
        if (touchStartX === null || !e.changedTouches || !e.changedTouches[0]) return;
        var dx = e.changedTouches[0].clientX - touchStartX;
        var dy = e.changedTouches[0].clientY - touchStartY;
        touchStartX = null;
        touchStartY = null;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
          skipNextStageClick = true;
          if (dx < 0) {
            goToPresentationSlide(state.presentingSlideIndex + 1, 'next');
          } else {
            goToPresentationSlide(state.presentingSlideIndex - 1, 'prev');
          }
        }
      }, { passive: true });
      stageCanvasEl.addEventListener('click', function (e) {
        if (skipNextStageClick) {
          skipNextStageClick = false;
          return;
        }
        if (state.stageShowGrid) {
          state.stageShowGrid = false;
          syncStageDisplayInPlace();
          return;
        }
        var rect = e.currentTarget.getBoundingClientRect();
        var clickX = e.clientX - rect.left;
        if (clickX < rect.width * 0.22) {
          goToPresentationSlide(state.presentingSlideIndex - 1, 'prev');
        } else {
          goToPresentationSlide(state.presentingSlideIndex + 1, 'next');
        }
      });
    }

    on('toggleSettingsDrawerBtn', 'click', function () {
      state.showPresenterSettings = !state.showPresenterSettings;
      render();
    });
    on('closeSettingsDrawerBtn', 'click', function () {
      state.showPresenterSettings = false;
      render();
    });
    on('toggleBlankBtn', 'click', function () {
      state.presenterIsBlank = !state.presenterIsBlank;
      state.presenterIsWhite = false;
      broadcastProjection();
      render();
    });
    on('toggleClearBtn', 'click', function () {
      state.presenterIsCleared = !state.presenterIsCleared;
      broadcastProjection();
      render();
    });
    on('prevSlideBtn', 'click', function () {
      goToPresentationSlide(state.presentingSlideIndex - 1, 'prev');
    });
    on('nextSlideBtn', 'click', function () {
      goToPresentationSlide(state.presentingSlideIndex + 1, 'next');
    });
    document.querySelectorAll('[data-jump-slide]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.getAttribute('data-jump-slide'), 10) || 0;
        goToPresentationSlide(idx, idx > state.presentingSlideIndex ? 'next' : 'prev');
      });
    });

    // Display & Background controls
    on('fontDownBtn', 'click', function () {
      var next = Math.max(24, Number(state.presentationSettings.fontSize || 48) - 4);
      updatePresentationSettings({ fontSize: next });
    });
    on('fontUpBtn', 'click', function () {
      var next = Math.min(108, Number(state.presentationSettings.fontSize || 48) + 4);
      updatePresentationSettings({ fontSize: next });
    });
    on('fontSizeSlider', 'input', function (e) {
      updatePresentationSettings({ fontSize: parseInt(e.target.value, 10) || 48 });
    });

    document.querySelectorAll('[data-font-family]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        updatePresentationSettings({ fontFamily: btn.getAttribute('data-font-family') });
      });
    });
    document.querySelectorAll('[data-max-lines]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        updatePresentationSettings({ maxLinesPerSlide: parseInt(btn.getAttribute('data-max-lines'), 10) });
      });
    });
    document.querySelectorAll('[data-bg-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        updatePresentationSettings({ backgroundMode: btn.getAttribute('data-bg-mode') });
      });
    });
    document.querySelectorAll('[data-preset-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pid = btn.getAttribute('data-preset-id');
        var preset = Slides.THEME_PRESETS.find(function (t) { return t.id === pid; });
        updatePresentationSettings({
          backgroundMode: 'preset',
          theme: pid,
          textColor: preset ? preset.defaultTextColor : '#ffffff',
        });
      });
    });
    on('solidBgPicker', 'input', function (e) {
      updatePresentationSettings({ backgroundMode: 'solid', customBgColor: e.target.value });
    });
    on('solidBgHex', 'change', function (e) {
      updatePresentationSettings({ backgroundMode: 'solid', customBgColor: e.target.value });
    });
    document.querySelectorAll('[data-solid-color]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        updatePresentationSettings({ backgroundMode: 'solid', customBgColor: btn.getAttribute('data-solid-color') });
      });
    });
    on('gradStartPicker', 'input', function (e) {
      updatePresentationSettings({ backgroundMode: 'gradient', gradientStart: e.target.value });
    });
    on('gradEndPicker', 'input', function (e) {
      updatePresentationSettings({ backgroundMode: 'gradient', gradientEnd: e.target.value });
    });
    on('swapGradientBtn', 'click', function () {
      updatePresentationSettings({
        backgroundMode: 'gradient',
        gradientStart: state.presentationSettings.gradientEnd || '#0f766e',
        gradientEnd: state.presentationSettings.gradientStart || '#1e1b4b',
      });
    });
    on('gradDirSelect', 'change', function (e) {
      updatePresentationSettings({ backgroundMode: 'gradient', gradientDirection: e.target.value });
    });
    on('bgImageUploadBtn', 'click', function () {
      var input = document.getElementById('bgImageUpload');
      if (input) input.click();
    });
    on('bgImageUpload', 'change', function (e) {
      var input = e.target;
      var file = input.files && input.files[0];
      if (!file) return;

      function applyCompressedImage(img, cleanup) {
        try {
          var w = img.naturalWidth || img.width;
          var h = img.naturalHeight || img.height;
          if (!w || !h) {
            if (cleanup) cleanup();
            showToast('Could not read image dimensions');
            return;
          }
          var maxW = 1280;
          var ratio = w > maxW ? maxW / w : 1;
          var canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(w * ratio));
          canvas.height = Math.max(1, Math.round(h * ratio));
          var ctx = canvas.getContext('2d');
          ctx.fillStyle = '#020617';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          var qualities = [0.8, 0.65, 0.5];
          var dataUrl = '';
          for (var qi = 0; qi < qualities.length; qi++) {
            dataUrl = canvas.toDataURL('image/jpeg', qualities[qi]);
            if (dataUrl.length <= 750000) break;
          }
          if (cleanup) cleanup();
          if (!dataUrl || dataUrl.indexOf('data:image/') !== 0) {
            showToast('Failed to process selected image');
            return;
          }
          Storage.saveBackgroundImage(dataUrl).then(function (ok) {
            updatePresentationSettings({ backgroundMode: 'image', backgroundImage: dataUrl });
            Storage.syncBackgroundImageWithServer(dataUrl).then(function (synced) {
              if (synced) {
                scheduleAutoSync(100);
                showToast('Background photo saved offline & on server');
              } else {
                showToast(ok ? 'Background photo saved offline' : 'Background applied for this session');
              }
            });
          });
        } catch (err) {
          if (cleanup) cleanup();
          showToast('Could not process image. Try a JPG or PNG file.');
        }
      }

      var objectUrl = null;
      try {
        if (window.URL && URL.createObjectURL) {
          objectUrl = URL.createObjectURL(file);
        }
      } catch (e2) {}

      if (objectUrl) {
        var imgObj = new Image();
        imgObj.onload = function () {
          applyCompressedImage(imgObj, function () {
            try { URL.revokeObjectURL(objectUrl); } catch (e3) {}
          });
        };
        imgObj.onerror = function () {
          try { URL.revokeObjectURL(objectUrl); } catch (e3) {}
          var fallbackReader = new FileReader();
          fallbackReader.onload = function () {
            var fbImg = new Image();
            fbImg.onload = function () { applyCompressedImage(fbImg); };
            fbImg.onerror = function () {
              showToast('Unsupported image format. Please use JPG, PNG, or WebP.');
            };
            fbImg.src = String(fallbackReader.result || '');
          };
          fallbackReader.onerror = function () {
            showToast('Could not read the selected image file.');
          };
          fallbackReader.readAsDataURL(file);
        };
        imgObj.src = objectUrl;
      } else {
        var reader = new FileReader();
        reader.onload = function () {
          var img = new Image();
          img.onload = function () { applyCompressedImage(img); };
          img.onerror = function () {
            showToast('Unsupported image format. Please use JPG, PNG, or WebP.');
          };
          img.src = String(reader.result || '');
        };
        reader.onerror = function () {
          showToast('Could not read the selected image file.');
        };
        reader.readAsDataURL(file);
      }
      input.value = '';
    });
    on('removeBgImageBtn', 'click', function () {
      Storage.saveBackgroundImage(null).then(function () {
        updatePresentationSettings({ backgroundMode: 'preset', backgroundImage: null });
        Storage.syncBackgroundImageWithServer(null).then(function () {
          scheduleAutoSync(100);
        });
        showToast('Background image removed');
      });
    });
    on('bgDimSlider', 'input', function (e) {
      updatePresentationSettings({ backgroundDim: parseInt(e.target.value, 10) });
    });
    on('bgBlurSlider', 'input', function (e) {
      updatePresentationSettings({ backgroundBlur: parseInt(e.target.value, 10) });
    });
    document.querySelectorAll('[data-text-color]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        updatePresentationSettings({ textColor: btn.getAttribute('data-text-color') });
      });
    });
    on('textColorPicker', 'input', function (e) {
      updatePresentationSettings({ textColor: e.target.value });
    });
    on('toggleUpper', 'change', function (e) {
      updatePresentationSettings({ uppercase: e.target.checked });
    });
    on('toggleShadow', 'change', function (e) {
      updatePresentationSettings({ textShadow: e.target.checked });
    });
  }

  /* --------------------------------------------------------------------------
     Global Keyboard Hotkeys for Presenter Console
     -------------------------------------------------------------------------- */
  window.addEventListener('keydown', function (e) {
    if (!state.presentingSongId && !state.presentingSetlistId) return;
    if (state.editingSlide || state.editingSong) {
      if (e.key === 'Escape') {
        e.preventDefault();
        state.editingSlide = null;
        state.editingSong = null;
        render();
      }
      return;
    }
    var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

    var deck = getActivePresentationDeck();
    if (!deck.slides || deck.slides.length === 0) return;

    if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ' || e.key === 'PageDown' || e.key === 'Enter') {
      e.preventDefault();
      goToPresentationSlide(state.presentingSlideIndex + 1, 'next');
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'Backspace' || e.key === 'PageUp') {
      e.preventDefault();
      goToPresentationSlide(state.presentingSlideIndex - 1, 'prev');
    } else if (e.key === 'Home') {
      e.preventDefault();
      goToPresentationSlide(0, 'prev');
    } else if (e.key === 'End') {
      e.preventDefault();
      goToPresentationSlide(deck.slides.length - 1, 'next');
    } else if (e.key === 'e' || e.key === 'E') {
      e.preventDefault();
      openSlideEditor();
    } else if (e.key === 'b' || e.key === 'B') {
      e.preventDefault();
      state.presenterIsBlank = !state.presenterIsBlank;
      state.presenterIsWhite = false;
      broadcastProjection();
      if (state.isStageDisplay) syncStageDisplayInPlace(); else render();
    } else if (e.key === 'w' || e.key === 'W') {
      e.preventDefault();
      state.presenterIsWhite = !state.presenterIsWhite;
      state.presenterIsBlank = false;
      broadcastProjection();
      if (state.isStageDisplay) syncStageDisplayInPlace(); else render();
    } else if (e.key === 'c' || e.key === 'C') {
      e.preventDefault();
      state.presenterIsCleared = !state.presenterIsCleared;
      broadcastProjection();
      if (state.isStageDisplay) syncStageDisplayInPlace(); else render();
    } else if ((e.key === 'g' || e.key === 'G') && state.isStageDisplay && state.stageFullScreenOnly) {
      e.preventDefault();
      state.stageShowGrid = !state.stageShowGrid;
      syncStageDisplayInPlace();
    } else if ((e.key === 'f' || e.key === 'F') && state.isStageDisplay) {
      e.preventDefault();
      toggleStageFullscreen();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      if (state.stageShowGrid) {
        state.stageShowGrid = false;
        syncStageDisplayInPlace();
      } else if (state.isStageDisplay && state.stageFullScreenOnly) {
        toggleStageFullscreen();
      } else if (state.isStageDisplay) {
        exitStageDisplay();
      } else {
        state.isCasting = false;
        broadcastProjection();
        state.presentingSongId = null;
        state.presentingSetlistId = null;
        render();
      }
    }
  });

  document.addEventListener('fullscreenchange', function () {
    if (!document.fullscreenElement && state.isStageDisplay && state.stageFullScreenOnly) {
      state.stageFullScreenOnly = false;
      state.stageShowGrid = false;
      syncStageDisplayInPlace();
    }
  });

  /* --------------------------------------------------------------------------
     Service Worker, Online/Offline Events & Cross-Tab Channels
     -------------------------------------------------------------------------- */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      var hadController = Boolean(navigator.serviceWorker.controller);
      var reloadedForSw = false;
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (hadController && !reloadedForSw) {
          reloadedForSw = true;
          window.location.reload();
        }
      });
      navigator.serviceWorker
        .register('./sw.js', { updateViaCache: 'none' })
        .then(function (reg) {
          state.offlineReady = true;
          if (reg && typeof reg.update === 'function') {
            reg.update().catch(function () {});
          }
        })
        .catch(function () {});
    });
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    state.deferredPrompt = e;
    render();
  });

  window.addEventListener('online', function () {
    state.isOnline = true;
    render();
    runSync(true);
  });

  window.addEventListener('offline', function () {
    state.isOnline = false;
    render();
  });

  if (Storage.projectionChannel) {
    Storage.projectionChannel.onmessage = function (ev) {
      if (ev.data && ev.data.type === 'projector_ready') {
        state.audienceConnected = true;
        broadcastProjection();
        var lbl = document.getElementById('castingViewerLabel');
        if (lbl) lbl.textContent = getCastingSubLabel();
      }
    };
  }

  if (Storage.worshipChannel) {
    Storage.worshipChannel.onmessage = function (ev) {
      if (!ev.data) return;
      if (ev.data.type === 'songs') {
        Storage.getLocalSongs().then(function (songs) {
          state.songs = songs;
          render();
        });
      } else if (ev.data.type === 'setlists') {
        Storage.getLocalSetlists().then(function (setlists) {
          state.setlists = setlists;
          render();
        });
      }
    };
  }

  /* --------------------------------------------------------------------------
     Boot App (Offline-First: instant local load, then background sync)
     -------------------------------------------------------------------------- */
  applyUiTheme(state.uiTheme);
  Promise.all([
    Storage.ensureDeviceIdentity(),
    Storage.getLocalSongs(),
    Storage.getLocalSetlists(),
    Storage.getBackgroundImage(),
  ]).then(function (results) {
    var identity = results[0];
    if (identity) {
      state.deviceId = identity.deviceId;
      state.deviceName = identity.deviceName;
      state.deviceNameDraft = identity.deviceName;
    }
    state.songs = results[1];
    state.setlists = results[2];
    if (results[3]) {
      state.presentationSettings = Object.assign({}, state.presentationSettings, {
        backgroundImage: results[3],
      });
    }
    if (state.setlists.length > 0) {
      state.selectedSetlistId = state.setlists[0].id;
    }
    render();
    if (state.isOnline) {
      runSync(true);
    }
  });
})();
