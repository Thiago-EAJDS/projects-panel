// Theme toggle (/scripts/theme.js). The hashed bootstrap applies the saved
// theme before first paint; this only handles the button and persistence.
(function () {
  'use strict';
  const root = document.documentElement;
  const button = document.querySelector('[data-theme-toggle]');
  if (!button) return;
  const media = window.matchMedia('(prefers-color-scheme: dark)');

  function current() {
    const t = root.getAttribute('data-theme');
    if (t === 'dark' || t === 'light') return t;
    return media.matches ? 'dark' : 'light';
  }

  function sync() {
    button.setAttribute('aria-pressed', String(current() === 'dark'));
  }

  button.addEventListener('click', function () {
    const next = current() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try {
      localStorage.setItem('theme', next);
    } catch {
      // storage blocked (private mode, policy): the choice lasts for this page only
    }
    sync();
  });
  media.addEventListener('change', sync);
  sync();
})();
