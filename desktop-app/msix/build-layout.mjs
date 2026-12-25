// AppxManifest.xml සහ icons MSIX layout ෆෝල්ඩරයට සකසයි.  node msix/build-layout.mjs <layout>   (APP_VERSION=1.0.11)
import { readFileSync, writeFileSync, cpSync, mkdirSync, rmSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
if (!process.argv[2]) { console.error('usage: node build-layout.mjs <layout folder>'); process.exit(1); }
const out = resolve(process.argv[2]);
const v = (process.env.APP_VERSION || '').trim();
if (!/^[1-9]\d*\.\d+\.\d+$/.test(v)) { console.error(`APP_VERSION must look like 1.0.0 — got "${v}"`); process.exit(1); }
// Store එකේ නීතිය: 4 වන අංකය සැමවිටම 0
const vals = { ...JSON.parse(readFileSync(join(here, 'identity.json'), 'utf8')), version: v + '.0' };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const xml = readFileSync(join(here, 'AppxManifest.template.xml'), 'utf8').replace(/\{\{(\w+)\}\}/g, (m, k) => {
  if (!vals[k]) throw new Error('identity.json: missing ' + k);
  return esc(vals[k]);
});
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'AppxManifest.xml'), xml);
cpSync(join(here, 'Assets'), join(out, 'Assets'), { recursive: true });
console.log('MSIX layout:', vals.identityName, vals.publisher, vals.version);
