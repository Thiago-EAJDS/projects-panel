// ARIA tabs (/scripts/tabs.js) for [data-tabs]: roving tabindex, arrows wrap,
// Home/End, automatic activation. Without JS the panels stay stacked.
(function () {
  'use strict';
  for (const container of document.querySelectorAll('[data-tabs]')) {
    const tablist = container.querySelector('[role="tablist"]');
    if (!tablist) continue;
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls') || ''));
    if (panels.some((p) => !p)) continue;

    function select(index, focus) {
      tabs.forEach(function (tab, i) {
        const on = i === index;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        panels[i].hidden = !on;
      });
      if (focus) tabs[index].focus();
    }

    panels.forEach(function (panel, i) {
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tabs[i].id);
    });
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () {
        select(i, true);
      });
    });
    tablist.addEventListener('keydown', function (e) {
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      let next = -1;
      if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      if (next < 0) return;
      e.preventDefault();
      select(next, true);
    });

    const fromHash = panels.findIndex((p) => `#${p.id}` === window.location.hash);
    container.setAttribute('data-tabbed', '');
    tablist.hidden = false;
    select(fromHash >= 0 ? fromHash : 0, false);
  }
})();
