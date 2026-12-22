const VERSION = "ccba235f7a5f9dbf";
const FILES = ["app.html", "icons/apple-touch-icon.png", "icons/icon-maskable-512.png", "icons/icon.svg", "icons/mark-128.png", "icons/mark-16.png", "icons/mark-192.png", "icons/mark-24.png", "icons/mark-256.png", "icons/mark-32.png", "icons/mark-48.png", "icons/mark-512.png", "icons/mark-64.png", "icons/mark-square-512.png", "icons/mark.ico", "index.html", "look.js", "manifest-mobile.webmanifest", "manifest.webmanifest", "vendor/assistant.pack.js", "vendor/emoji.js", "vendor/highlight-languages.min.js", "vendor/highlight.min.js", "vendor/katex/fonts/KaTeX_AMS-Regular.woff2", "vendor/katex/fonts/KaTeX_Caligraphic-Bold.woff2", "vendor/katex/fonts/KaTeX_Caligraphic-Regular.woff2", "vendor/katex/fonts/KaTeX_Fraktur-Bold.woff2", "vendor/katex/fonts/KaTeX_Fraktur-Regular.woff2", "vendor/katex/fonts/KaTeX_Main-Bold.woff2", "vendor/katex/fonts/KaTeX_Main-BoldItalic.woff2", "vendor/katex/fonts/KaTeX_Main-Italic.woff2", "vendor/katex/fonts/KaTeX_Main-Regular.woff2", "vendor/katex/fonts/KaTeX_Math-BoldItalic.woff2", "vendor/katex/fonts/KaTeX_Math-Italic.woff2", "vendor/katex/fonts/KaTeX_SansSerif-Bold.woff2", "vendor/katex/fonts/KaTeX_SansSerif-Italic.woff2", "vendor/katex/fonts/KaTeX_SansSerif-Regular.woff2", "vendor/katex/fonts/KaTeX_Script-Regular.woff2", "vendor/katex/fonts/KaTeX_Size1-Regular.woff2", "vendor/katex/fonts/KaTeX_Size2-Regular.woff2", "vendor/katex/fonts/KaTeX_Size3-Regular.woff2", "vendor/katex/fonts/KaTeX_Size4-Regular.woff2", "vendor/katex/fonts/KaTeX_Typewriter-Regular.woff2", "vendor/katex/katex.min.css", "vendor/katex/katex.min.js", "vendor/katex/katex.pack.js", "vendor/leaflet.pack.js", "vendor/marked-footnote.min.js", "vendor/marked.min.js", "vendor/mermaid.min.js", "vendor/purify.min.js", "vendor/three.pack.js", "vendor/topojson.pack.js"];

// The service worker of the editor's site (build_site.py) - the app on a phone, a tablet and the computer.
//
// build_site.py puts two constants before this file: VERSION, a hash of every file of the site, and FILES,
// their paths from the site's folder. The worker keeps a copy of all of them, and answers every request of
// the page from that copy - so the app starts and works without the network. A new build is a new VERSION,
// so a new worker: the browser checks sw.js whenever the app opens, installs the new worker, which keeps the
// new files and drops the old copy; the app shows them from its next start.
//
// The site shares its address (hisdai1.github.io) with other sites, and so their caches: the worker drops
// only copies of its own (PREFIX), and answers only for its own folder (BASE).
/* global VERSION, FILES */
'use strict';

const PREFIX = 'md-viewer-';
const CACHE = PREFIX + VERSION;
const BASE = new URL('./', self.location.href);   // the site's folder: /md_viewer_site/

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map((path) => new Request(new URL(path, BASE), { cache: 'no-store' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== BASE.origin || !url.pathname.startsWith(BASE.pathname)) return;
  // The query (?recent=, ?launch=) names a document, never another file; the folder itself is index.html.
  const key = url.pathname === BASE.pathname ? new URL('index.html', BASE).href : url.origin + url.pathname;
  event.respondWith(caches.open(CACHE)
    .then((cache) => cache.match(key))
    .then((kept) => kept || fetch(request)));
});
