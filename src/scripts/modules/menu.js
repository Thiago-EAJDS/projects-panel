// Mobile menu (/scripts/menu.js): disclosure button with aria-expanded/aria-controls.
// CSS collapses the list below 900 px only when scripts run (html[data-ads]).
(function () {
  'use strict';
  const button = document.querySelector('[data-menu-toggle]');
  const list = button && document.getElementById(button.getAttribute('aria-controls') || '');
  if (!button || !list) return;
  const desktop = window.matchMedia('(min-width: 900px)');

  function set(open) {
    button.setAttribute('aria-expanded', String(open));
    list.toggleAttribute('data-open', open);
  }

  button.addEventListener('click', function () {
    set(button.getAttribute('aria-expanded') !== 'true');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      set(false);
      button.focus();
    }
  });
  // Click/tap outside the button and the list closes the menu.
  document.addEventListener('click', function (e) {
    const target = e.target;
    if (
      button.getAttribute('aria-expanded') === 'true' &&
      target instanceof window.Node &&
      !button.contains(target) &&
      !list.contains(target)
    ) {
      set(false);
    }
  });
  desktop.addEventListener('change', function () {
    set(false);
  });
  set(false);
})();
