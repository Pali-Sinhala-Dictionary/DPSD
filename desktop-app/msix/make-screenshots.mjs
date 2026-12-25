// Microsoft Store screenshots (1920×1080 PNG) — ඇප් එකේම පිටු, පරිගණක ඇප් පෙනුමෙන්.
// ධාවනය (Playwright අවශ්‍යයි; පළමුව desktop-app තුළ: npm run prepare-www):  node desktop-app/msix/make-screenshots.mjs
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { mkdirSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve, dirname, join, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, '..', 'www');
if (!existsSync(join(root, 'data'))) { console.error('www not found — run `npm run prepare-www` in desktop-app first'); process.exit(1); }
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = createServer(async (q, r) => {
  const f = join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  try {
    if (!f.startsWith(root + sep)) throw 0;
    const b = await readFile(f); r.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); r.end(b);
  } catch { r.writeHead(404); r.end(); }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}/index.html`;

const search = async (p, word) => {
  await p.fill('#searchInput', word); await p.waitForTimeout(1200);
  await p.press('#searchInput', 'Enter'); await p.waitForTimeout(3500);
};
const tab = (id) => (p) => p.click('#nav-' + id);
const SHOTS = [
  { name: '1-pali-word', run: (p) => search(p, 'ධම්ම') },
  { name: '2-suggestions', run: async (p) => { await p.click('#searchInput'); await p.type('#searchInput', 'බුද්ධ', { delay: 60 }); } },
  { name: '3-inflections', run: async (p) => { await search(p, 'බුද්ධ'); await p.locator('[data-headword]').first().click(); await p.waitForTimeout(2000); await p.evaluate(() => window.scrollBy({ top: -165, behavior: 'instant' })); } },
  { name: '4-sinhala-english', run: (p) => search(p, 'පුස්තකාලය') },
  { name: '5-dictionaries', run: tab('dicts') },
  { name: '6-info', run: tab('info') },
  { name: '7-dark-theme', dark: true, run: (p) => search(p, 'ධම්ම') },
];
const out = join(here, 'store', 'screenshots'); mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const shoot = async (s) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 810 }, deviceScaleFactor: 4 / 3, timezoneId: 'Asia/Colombo', locale: 'en-US' });
  await ctx.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
  await ctx.addInitScript((dark) => {
    window.__TAURI__ = { core: { invoke: async () => null } };   // පරිගණක ඇප් එක ලෙස (www/data භාවිත වේ)
    new MutationObserver((m, o) => { const h = document.documentElement; if (h) { h.setAttribute('data-store', ''); o.disconnect(); } }).observe(document, { childList: true });   // Store අනුවාදයේ පෙනුම
    localStorage.setItem('splashSeen', '1'); localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, !!s.dark);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.warn(s.name, e.message));
  await p.goto(base); await p.waitForSelector('#initialMessage:not(.is-loading), #resultsContainer:not(:has(#initialMessage))', { timeout: 40000, state: 'attached' });
  await p.waitForTimeout(2500);
  await s.run(p); await p.waitForTimeout(1500);
  await p.screenshot({ path: join(out, s.name + '.png') });
  await ctx.close(); console.log(s.name);
};
const queue = [...SHOTS];   // එකවර 3 බැගින්
const done = await Promise.allSettled([0, 1, 2].map(async () => { while (queue.length) await shoot(queue.shift()); }));
await browser.close(); server.close();
for (const d of done) if (d.status === 'rejected') { console.error(d.reason); process.exitCode = 1; }
