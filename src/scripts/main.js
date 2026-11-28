// First-party entry point, served at /scripts/main.js (src/pages/scripts/main.js.ts).
// Loaded ONLY by the hashed inline bootstrap: with CSP 'strict-dynamic',
// parser-inserted <script src> tags are blocked, scripts created by a trusted
// script are allowed. Feature modules live in src/scripts/modules/ and are
// served at /scripts/<name>.js (src/pages/scripts/[name].js.ts); each one is
// a small self-contained classic script, loaded only where the page needs it.
// adsbygoogle.js is injected by consent.js only after "Aceitar".

/** @param {string} name */
function load(name) {
  const s = document.createElement('script');
  s.src = `/scripts/${name}.js`;
  s.async = true;
  document.head.appendChild(s);
}

load('theme');
load('menu');
load('consent');
if (document.querySelector('[data-filter]')) load('filter');
if (document.querySelector('[data-tabs]')) load('tabs');
if (document.querySelector('[data-copy]')) load('copy');

export {};
