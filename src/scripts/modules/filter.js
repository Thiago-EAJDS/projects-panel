// Project search + filters (/scripts/filter.js). Without JS every project is
// listed and the controls are hidden. State mirrors the URL: ?q=&platform=a,b&tag=x
(function () {
  'use strict';
  const root = document.querySelector('[data-filter]');
  if (!root) return;
  const search = root.querySelector('[data-filter-search]');
  const clear = root.querySelector('[data-filter-clear]');
  const boxes = Array.from(root.querySelectorAll('input[type="checkbox"][data-filter-key]'));
  const items = Array.from(document.querySelectorAll('[data-project]'));
  const status = document.querySelector('[data-filter-status]');
  let timer = 0;

  function norm(s) {
    return String(s || '')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .trim();
  }

  function selected(key) {
    return boxes.filter((b) => b.dataset.filterKey === key && b.checked).map((b) => b.value);
  }

  // updateUrl = user action. On load the count is server-rendered; it is only
  // rewritten (and announced) when the URL brought filters.
  function apply(updateUrl, announce) {
    const q = norm(search ? search.value : '');
    const platforms = selected('platform');
    const tags = selected('tag');
    let shown = 0;
    for (const item of items) {
      const itemPlatforms = (item.dataset.platforms || '').split(' ');
      const itemTags = (item.dataset.tags || '').split('|');
      const ok =
        (!q || (item.dataset.search || '').includes(q)) &&
        (platforms.length === 0 || platforms.some((p) => itemPlatforms.includes(p))) &&
        (tags.length === 0 || tags.some((t) => itemTags.includes(t)));
      item.hidden = !ok;
      if (ok) shown++;
    }
    if (status && (updateUrl || announce)) {
      const tpl = shown === 0 ? root.dataset.none : shown === 1 ? root.dataset.one : root.dataset.many;
      status.textContent = (tpl || '').replace('{n}', String(shown));
    }
    if (updateUrl) {
      const params = new window.URLSearchParams(window.location.search);
      const raw = search ? search.value.trim() : '';
      if (raw) params.set('q', raw);
      else params.delete('q');
      for (const [key, values] of [
        ['platform', platforms],
        ['tag', tags],
      ]) {
        if (values.length) params.set(key, values.join(','));
        else params.delete(key);
      }
      const qs = params.toString();
      window.history.replaceState(null, '', window.location.pathname + (qs ? `?${qs}` : '') + window.location.hash);
    }
  }

  // Restore state from the URL.
  const params = new window.URLSearchParams(window.location.search);
  if (search) search.value = params.get('q') || '';
  for (const box of boxes) {
    const values = (params.get(box.dataset.filterKey || '') || '').split(',');
    box.checked = values.includes(box.value);
  }

  if (search) {
    search.addEventListener('input', function () {
      window.clearTimeout(timer);
      timer = window.setTimeout(function () {
        apply(true);
      }, 150);
    });
  }
  for (const box of boxes) {
    box.addEventListener('change', function () {
      apply(true);
    });
  }
  if (clear) {
    clear.addEventListener('click', function () {
      if (search) search.value = '';
      for (const box of boxes) box.checked = false;
      apply(true);
      if (search) search.focus();
    });
  }
  apply(false, params.has('q') || params.has('platform') || params.has('tag'));
})();
