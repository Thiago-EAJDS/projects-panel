// Copy buttons (/scripts/copy.js): [data-copy="<id of element with the text>"].
// Result is announced in the page's role="status" toast ([data-toast]).
(function () {
  'use strict';
  const toast = document.querySelector('[data-toast]');
  let timer = 0;

  function show(message, isError) {
    if (!toast) return;
    // Clear first so a repeated message is announced again by screen readers.
    toast.textContent = '';
    window.clearTimeout(timer);
    window.setTimeout(function () {
      toast.textContent = message;
      toast.toggleAttribute('data-error', Boolean(isError));
      toast.setAttribute('data-show', '');
      timer = window.setTimeout(function () {
        toast.removeAttribute('data-show');
        toast.textContent = '';
      }, 4000);
    }, 50);
  }

  function selectText(el) {
    const range = document.createRange();
    range.selectNodeContents(el);
    const sel = window.getSelection();
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(range);
    }
  }

  for (const button of document.querySelectorAll('[data-copy]')) {
    const source = document.getElementById(button.getAttribute('data-copy') || '');
    if (!source) continue;
    button.addEventListener('click', function () {
      const text = (source.textContent || '').trim();
      const fail = function () {
        selectText(source);
        show(button.getAttribute('data-error') || '', true);
      };
      if (!window.navigator.clipboard || !window.isSecureContext) {
        fail();
        return;
      }
      window.navigator.clipboard.writeText(text).then(function () {
        show(button.getAttribute('data-copied') || '', false);
      }, fail);
    });
  }
})();
