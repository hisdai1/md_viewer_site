// The editor's look, one place for index.html and app.html: the palettes, SQL Viewer's look when the editor is
// opened from it, and the attributes on the root element that the pages' CSS reads - data-theme, data-palette,
// data-headings, data-size. Each page loads it first in <head>: the attributes are set before anything is
// drawn, and the palettes' numbers become CSS (#paletteCss) that the colour tokens of both pages are made of.
'use strict';
window.mdvLook = (() => {
  // A palette is three numbers: the hue (--h), the strength of the accent (--c) and the tint of the
  // neutrals (--t). Every colour of the pages is an oklch() of them, in the light theme and in the dark one.
  // The first is the default. name: what the view panel calls it.
  const PALETTES = [
    { id: 'teal', name: 'טורקיז', h: 214, c: 0.1, t: 0.007 },
    { id: 'ink', name: 'דיו', h: 268, c: 0.14, t: 0.008 },
    { id: 'sage', name: 'מרווה', h: 150, c: 0.09, t: 0.009 },
    { id: 'coral', name: 'אלמוג', h: 35, c: 0.14, t: 0.007 },
    { id: 'paper', name: 'נייר', h: 75, c: 0.09, t: 0.018 },
    { id: 'graphite', name: 'גרפיט', h: 250, c: 0.045, t: 0.003 },
  ];
  // The palette that is SQL Viewer's look: its numbers come from SQL Viewer, not from the list above.
  const FOLLOW = 'sqlv';

  const read = (key) => {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  };
  const known = (id) => PALETTES.some((p) => p.id === id);
  const num = (v, max) => typeof v === 'number' && v >= 0 && v <= max;

  // SQL Viewer serves the editor from its own address, so the two share localStorage, where SQL Viewer keeps
  // the look of its colour theme (sqlv.look, written by its themes.js on every load and every change):
  // { palette, mode, h, c, t } - palette: one of these ids for a soft theme (they are these palettes), null for
  // a classic one, whose own numbers are h, c, t; mode: 'light' | 'dark'. null when the editor is not opened
  // from SQL Viewer, or the key is not one this page can read.
  function host() {
    let look;
    try { look = JSON.parse(read('sqlv.look') || 'null'); } catch (e) { return null; }
    if (!look || (look.mode !== 'light' && look.mode !== 'dark')) return null;
    if (!num(look.h, 360) || !num(look.c, 0.4) || !num(look.t, 0.1)) return null;
    return { palette: known(look.palette) ? look.palette : null, mode: look.mode, h: look.h, c: look.c, t: look.t };
  }

  // The palette chosen in the editor, or null: then it follows SQL Viewer, when opened from it.
  const chosen = () => (known(read('mdv.palette')) ? read('mdv.palette') : null);
  const following = () => !chosen() && !!host();

  // The palette to show: the one chosen in the editor, else SQL Viewer's (its soft palette's id, or FOLLOW for
  // the numbers of a classic theme), else the first.
  function palette() {
    const c = chosen();
    if (c) return c;
    const h = host();
    return h ? h.palette || FOLLOW : PALETTES[0].id;
  }

  // The mode: the one chosen in the editor, else SQL Viewer's, else '' (the system's).
  function theme() {
    const t = read('mdv.theme');
    if (t === 'light' || t === 'dark') return t;
    const h = host();
    return h ? h.mode : '';
  }

  // SQL Viewer's design kit (its static/css/kit.css, V-1061): how round a corner is, how high a thing sits and
  // how it moves - the same values as on every page of SQL Viewer (the owner chose them: corners rounded, depth
  // soft, motion gentle). A copy: SQL Viewer's scripts/sync_md_viewer.py --check says when it drifts from
  // kit.css. Written with the palettes (css() below), so the closed frame and an exported page carry it too.
  // Only the corners, the depth, the focus ring and the motion: the editor keeps its own type and sizes.
  const KIT = `:root {
  --kit-r-xs: 4px;
  --kit-r-sm: 8px;
  --kit-r-md: 12px;
  --kit-r-lg: 16px;
  --kit-r-pill: 999px;
  --kit-h: var(--soft-h, var(--h, 250));
  --kit-ink: oklch(0.25 0.03 var(--kit-h));
  --kit-k: 1;
  --kit-hi: oklch(1 0 0 / 0.75);
  --kit-a4: color-mix(in oklch, var(--kit-ink) calc(4% * var(--kit-k)), transparent);
  --kit-a6: color-mix(in oklch, var(--kit-ink) calc(6% * var(--kit-k)), transparent);
  --kit-a8: color-mix(in oklch, var(--kit-ink) calc(8% * var(--kit-k)), transparent);
  --kit-a10: color-mix(in oklch, var(--kit-ink) calc(10% * var(--kit-k)), transparent);
  --kit-a18: color-mix(in oklch, var(--kit-ink) calc(18% * var(--kit-k)), transparent);
  --kit-e1: 0 1px 2px var(--kit-a6), 0 1px 3px var(--kit-a4);
  --kit-e2: 0 2px 4px var(--kit-a6), 0 6px 16px var(--kit-a8);
  --kit-e3: 0 4px 8px var(--kit-a8), 0 14px 32px var(--kit-a10);
  --kit-e4: 0 10px 20px var(--kit-a10), 0 28px 56px var(--kit-a18);
  --kit-bevel: inset 0 1px 0 var(--kit-hi);
  --kit-sunk: inset 0 1px 2px var(--kit-a6);
  --kit-gloss: linear-gradient(to bottom, oklch(1 0 0 / 0.1), oklch(1 0 0 / 0));
  --kit-lift: 1px;
  --kit-press: 0.98;
  --kit-glass: 10px;
  --kit-glass-fill: 88%;
  --kit-ring: 0 0 0 3px color-mix(in oklch, var(--primary, var(--accent, oklch(0.54 0.13 250))) 30%, transparent);
  --kit-fast: 120ms;
  --kit-base: 200ms;
  --kit-slow: 280ms;
  --kit-ease: cubic-bezier(.2, .8, .2, 1);
  --kit-ease-exit: cubic-bezier(.4, 0, 1, 1);
  --kit-enter: 6px;
}
:root[data-theme="dark"] {
  --kit-ink: oklch(0 0 0);
  --kit-k: 3.4;
  --kit-hi: oklch(1 0 0 / 0.07);
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --kit-ink: oklch(0 0 0);
    --kit-k: 3.4;
    --kit-hi: oklch(1 0 0 / 0.07);
  }
}
@media (prefers-reduced-motion: reduce) {
  :root {
    --kit-fast: 0ms;
    --kit-base: 0ms;
    --kit-slow: 0ms;
    --kit-enter: 0px;
    --kit-lift: 0px;
    --kit-press: 1;
  }
}`;

  // The first palette on the bare root; each one on the root that names it, and on its swatch in the panel.
  // SQL Viewer's numbers, when there are any, on the root and the swatch named FOLLOW.
  function css() {
    const rule = (sel, p) => sel + ' { --h: ' + p.h + '; --c: ' + p.c + '; --t: ' + p.t + '; }';
    const h = host();
    return PALETTES.map((p, i) => rule((i ? ':root[data-palette="' + p.id + '"], ' : ':root, ')
      + '[data-palette-swatch="' + p.id + '"]', p))
      .concat(h ? [rule(':root[data-palette="' + FOLLOW + '"], [data-palette-swatch="' + FOLLOW + '"]', h)] : [])
      .concat([KIT])
      .join('\n');
  }

  const sheet = document.createElement('style');
  sheet.id = 'paletteCss';
  document.head.append(sheet);

  // The root's attributes from what is kept, and the palettes' CSS. No attribute for a default: the system's
  // theme, the first palette, headings in one hue, text size 3.
  function apply(root = document.documentElement) {
    const text = css();
    if (sheet.textContent !== text) sheet.textContent = text;
    const set = (key, value) => {
      if (value) root.dataset[key] = value;
      else delete root.dataset[key];
    };
    set('theme', theme());
    const p = palette();
    set('palette', p === PALETTES[0].id ? '' : p);
    set('headings', read('mdv.headings') === 'rainbow' ? 'rainbow' : '');
    const size = read('mdv.size');
    set('size', /^[1245]$/.test(size || '') ? size : '');
  }

  // Opened from SQL Viewer for the first time since it publishes its look: a palette or a mode chosen here
  // before is dropped, once, so the editor starts out in SQL Viewer's colours (a choice made after it stays).
  if (host() && read('mdv.lookReset') !== '1') {
    try {
      localStorage.removeItem('mdv.palette');
      localStorage.removeItem('mdv.theme');
      localStorage.setItem('mdv.lookReset', '1');
    } catch (e) { /* storage unavailable - nothing was kept */ }
  }
  apply();

  return { PALETTES, FOLLOW, host, palette, theme, following, apply, get css() { return css(); } };
})();
