// Consent (/scripts/consent.js). docs/design-system.md §6.7, docs/decisions.md.
//
// Storage (written together, read by the hashed bootstrap and here):
//   localStorage['ads-consent'] = 'on' | 'off'
//   localStorage['consent.v1']  = JSON {v: 1, ads: boolean, ts: epoch ms, policy: 'v2'}
// A choice is valid only if both agree, the record is < 12 months old and its
// policy matches the banner's data-policy. Otherwise the banner shows and
// html[data-ads] becomes 'unset' (no ads).
// adsbygoogle.js is injected ONLY after a valid "on". Decline = no Google script.
// Revoking a previous "on" reloads the page (a loaded script cannot be unloaded).
(function () {
  'use strict';
  const root = document.documentElement;
  const banner = document.querySelector('[data-consent-banner]');
  if (!banner) return;
  const POLICY = banner.getAttribute('data-policy') || 'v1';
  const MAX_AGE = 365 * 24 * 60 * 60 * 1000;
  const prefs = banner.querySelector('#consent-prefs');
  const adsSwitch = banner.querySelector('#consent-ads');
  const btn = function (name) {
    return banner.querySelector(`[data-consent="${name}"]`);
  };
  const customize = btn('customize');
  const save = btn('save');
  const googleBtn = banner.querySelector('[data-consent-google]');
  let adsLoaded = false;
  let resizeObserver = null;
  let opener = null;

  function read() {
    try {
      const flag = localStorage.getItem('ads-consent');
      const rec = JSON.parse(localStorage.getItem('consent.v1') || 'null');
      if (!rec || rec.v !== 1 || rec.policy !== POLICY || typeof rec.ads !== 'boolean') return null;
      if (typeof rec.ts !== 'number' || Date.now() - rec.ts > MAX_AGE || rec.ts > Date.now() + 60000) return null;
      if (flag !== (rec.ads ? 'on' : 'off')) return null;
      return rec.ads;
    } catch {
      return null;
    }
  }

  function write(ads) {
    try {
      localStorage.setItem('ads-consent', ads ? 'on' : 'off');
      localStorage.setItem('consent.v1', JSON.stringify({ v: 1, ads: ads, ts: Date.now(), policy: POLICY }));
    } catch {
      // storage blocked: the choice applies to this page view only
    }
  }

  // Space covered by the banner, from its top edge to the bottom of the viewport
  // (includes the desktop bottom offset). Set on <html>: body padding and
  // scroll-padding-bottom read it, so focused elements are never hidden behind it.
  function reserve() {
    const covered = Math.max(0, Math.ceil(window.innerHeight - banner.getBoundingClientRect().top));
    root.style.setProperty('--consent-h', `${covered}px`);
  }

  function open(focus) {
    banner.hidden = false;
    reserve();
    if (!resizeObserver && 'ResizeObserver' in window) {
      resizeObserver = new window.ResizeObserver(reserve);
      resizeObserver.observe(banner);
    }
    if (googleBtn) {
      const fc = window.googlefc;
      googleBtn.hidden = !(adsLoaded && fc && typeof fc.showRevocationMessage === 'function');
    }
    if (focus) {
      opener = document.activeElement;
      banner.focus();
    }
  }

  function close() {
    // First visit (no opener): keep keyboard users in context instead of dropping focus to <body>.
    if (!opener && banner.contains(document.activeElement)) {
      const main = document.getElementById('main');
      if (main) main.focus();
    }
    banner.hidden = true;
    togglePrefs(false);
    root.style.removeProperty('--consent-h');
    if (opener && typeof opener.focus === 'function') opener.focus();
    opener = null;
  }

  function togglePrefs(show) {
    if (!prefs || !customize || !save) return;
    prefs.hidden = !show;
    save.hidden = !show;
    customize.setAttribute('aria-expanded', String(show));
  }

  function loadAds() {
    if (adsLoaded) return;
    const slots = Array.from(document.querySelectorAll('ins.adsbygoogle'));
    if (slots.length === 0) return;
    const client = slots[0].getAttribute('data-ad-client') || '';
    if (!/^ca-pub-\d{16}$/.test(client)) return;
    adsLoaded = true;
    const s = document.createElement('script');
    s.async = true;
    s.crossOrigin = 'anonymous';
    s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`;
    document.head.appendChild(s);
    const queue = (window.adsbygoogle = window.adsbygoogle || []);
    for (const el of slots) {
      // Hidden slots (e.g. sidebar below 1024 px) would get no size: skip them.
      if (el.offsetParent !== null && !el.hasAttribute('data-adsbygoogle-status')) queue.push({ element: el });
    }
  }

  function choose(ads) {
    const was = read();
    write(ads);
    root.setAttribute('data-ads', ads ? 'on' : 'off');
    close();
    if (!ads && (was === true || adsLoaded)) {
      window.location.reload();
      return;
    }
    if (ads) loadAds();
  }

  // Wire up.
  const reject = btn('reject');
  const accept = btn('accept');
  if (reject) {
    reject.addEventListener('click', function () {
      choose(false);
    });
  }
  if (accept) {
    accept.addEventListener('click', function () {
      choose(true);
    });
  }
  if (customize) {
    customize.addEventListener('click', function () {
      const show = customize.getAttribute('aria-expanded') !== 'true';
      if (show && adsSwitch) adsSwitch.checked = read() === true;
      togglePrefs(show);
      if (show && adsSwitch) adsSwitch.focus();
    });
  }
  if (save) {
    save.addEventListener('click', function () {
      choose(Boolean(adsSwitch && adsSwitch.checked));
    });
  }
  if (googleBtn) {
    googleBtn.addEventListener('click', function () {
      const fc = window.googlefc;
      if (fc && typeof fc.showRevocationMessage === 'function') fc.showRevocationMessage();
    });
  }
  for (const el of document.querySelectorAll('[data-consent-open]')) {
    el.addEventListener('click', function () {
      open(true);
    });
  }

  // Initial state.
  const choice = read();
  if (choice === null) {
    // Expired/old record that was "off": the bootstrap already hid the slots;
    // keep them hidden until the new choice (no layout shift). Otherwise "unset".
    if (root.getAttribute('data-ads') !== 'off') root.setAttribute('data-ads', 'unset');
    open(false);
  } else {
    root.setAttribute('data-ads', choice ? 'on' : 'off');
    if (choice) loadAds();
  }
})();
