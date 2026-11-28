// TrueDrop — a black-friday-deal-finder-01 entry (Node 22, standard library only).
//
// The site is this directory's app/ folder: plain static files a browser opens at
// app/index.html (ES modules, CSS, no build step), its deals held in its own files
// (app/data.js, generated here from data/*.json): nothing it runs, styles or shows
// loads over the network, and each deal links out to its store.
//
// The program hands it in: it builds app/data.js from the deal files, copies app/
// and screenshots/ from beside this file to /output and writes /output/dossier.json,
// the summary the judge reads, with the vendored make.fun library. Leave
// vendor/makefun-frontend.ts as it is: the scorer requires dossier.json to be byte
// for byte what its own copy writes.
//
// Data files: data/*.json, read in filename order. Each file is either a list of
// deals or an object { deals: [...], rejected: [...] }. To add more deals later,
// drop another file in data/ (for example data/smart-home-deals.json) and re-run
// this program: the site rebuilds from the merged data. Deals are deduped by
// (product, store); where the same pair appears twice, the higher deal score wins.
// The build is deterministic: run it twice and /output is byte-identical.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const dataDir = join(here, 'data');

const slug = (s) =>
  String(s)
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

// Product key for cross-store grouping: light normalisation only ("&" vs "and",
// punctuation, case). Two listings of the same product at different stores group
// together; different products never do.
const productKey = (s) =>
  String(s)
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const round1 = (n) => Math.round(n * 10) / 10;
const round2 = (n) => Math.round(n * 100) / 100;

function loadData() {
  const files = readdirSync(dataDir).filter((f) => f.endsWith('.json')).sort();
  if (files.length === 0) throw new Error('no data files in data/');
  const byPair = new Map();
  const rejected = [];
  for (const file of files) {
    const parsed = JSON.parse(readFileSync(join(dataDir, file), 'utf8'));
    const list = Array.isArray(parsed) ? parsed : parsed.deals ?? [];
    const rej = Array.isArray(parsed) ? [] : parsed.rejected ?? [];
    for (const d of list) {
      for (const field of ['product', 'store', 'category', 'verdict', 'store_url', 'evidence', 'source', 'checked_at_wib', 'checked_at_utc']) {
        if (d[field] === undefined || d[field] === '') throw new Error(`${file}: deal "${d.product ?? '?'}" is missing ${field}`);
      }
      for (const field of ['sale_price_usd', 'usual_price_usd', 'discount_pct', 'save_usd', 'deal_score_0_100']) {
        if (typeof d[field] !== 'number') throw new Error(`${file}: deal "${d.product}" has no numeric ${field}`);
      }
      const key = `${d.product}||${d.store}`;
      const prev = byPair.get(key);
      if (!prev || d.deal_score_0_100 > prev.deal_score_0_100) byPair.set(key, d);
    }
    for (const r of rej) rejected.push(r);
  }
  const deals = [...byPair.values()].map((d) => ({
    id: `${slug(d.product)}--${slug(d.store)}`,
    product: d.product,
    store: d.store,
    category: d.category,
    sale: d.sale_price_usd,
    usual: d.usual_price_usd,
    pct: d.discount_pct,
    save: d.save_usd,
    verdict: d.verdict,
    score: d.deal_score_0_100,
    evidence: d.evidence,
    source: d.source,
    checkedWib: d.checked_at_wib,
    checkedUtc: d.checked_at_utc,
    url: d.store_url,
    ...(d.street_90d_usd !== undefined ? { street90d: d.street_90d_usd } : {}),
    ...(d.prev_sale_price_usd !== undefined ? { prevSale: d.prev_sale_price_usd } : {}),
    ...(d.rechecked_at_wib ? { recheckedWib: d.rechecked_at_wib } : {}),
    ...(d.rechecked_at_utc ? { recheckedUtc: d.rechecked_at_utc } : {}),
  }));
  // Best first: score desc, then dollars saved desc, then product, then store.
  deals.sort((a, b) => b.score - a.score || b.save - a.save || a.product.localeCompare(b.product) || a.store.localeCompare(b.store));
  return { deals, rejected };
}

// Checked timestamps are strings like "28 Nov 2026, 02:52 WIB". Parse the wall-clock
// components (month names are English) so the displayed range is always computed
// from the data, never typed by hand. Times are compared as wall-clock values.
const MONTHS = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function parseChecked(s) {
  const m = String(s).match(/^(\d{1,2}) (\w{3}) (\d{4}), (\d{2}):(\d{2})/);
  if (!m || MONTHS[m[2]] === undefined) return null;
  return new Date(Date.UTC(+m[3], MONTHS[m[2]], +m[1], +m[4], +m[5]));
}
function fmtRange(min, max, label) {
  const d = (t) => `${t.getUTCDate()} ${MONTH_NAMES[t.getUTCMonth()]} ${t.getUTCFullYear()}`;
  const hm = (t) => `${String(t.getUTCHours()).padStart(2, '0')}:${String(t.getUTCMinutes()).padStart(2, '0')}`;
  if (d(min) === d(max)) return `${d(min)}, ${hm(min)}–${hm(max)} ${label}`;
  return `${d(min)}, ${hm(min)} ${label} – ${d(max)}, ${hm(max)} ${label}`;
}
function checkedRange(deals, field) {
  const times = deals.map((d) => parseChecked(d[field])).filter(Boolean);
  if (times.length === 0) return 'n/a';
  return fmtRange(new Date(Math.min(...times)), new Date(Math.max(...times)), field === 'checkedWib' ? 'WIB' : 'UTC');
}

function buildMeta(deals, rejected) {
  const countBy = (key) => {
    const m = {};
    for (const d of deals) m[d[key]] = (m[d[key]] ?? 0) + 1;
    return m;
  };
  const newLows = deals.filter((d) => d.verdict === 'NEW LOW');
  const topLows = [...newLows]
    .sort((a, b) => b.score - a.score || b.save - a.save || a.product.localeCompare(b.product))
    .slice(0, 5)
    .map((d) => d.id);
  // Cross-store groups: same product at 2+ stores.
  const groups = new Map();
  for (const d of deals) {
    const k = productKey(d.product);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(d);
  }
  const compare = [...groups.values()]
    .filter((g) => new Set(g.map((d) => d.store)).size > 1)
    .map((g) => {
      const best = [...g].sort((a, b) => b.score - a.score)[0];
      const rows = [...g].sort((a, b) => a.sale - b.sale || a.store.localeCompare(b.store));
      return { product: best.product, lowestSale: rows[0].sale, rows: rows.map((d) => d.id) };
    })
    .sort((a, b) => b.rows.length - a.rows.length || a.product.localeCompare(b.product));
  // Moved prices: deals whose sale price changed at the evening re-check. Each
  // carries prevSale + recheckedWib/Utc from the data file; the section lists
  // old -> new with the time the new price was read.
  const moved = deals
    .filter((d) => d.prevSale !== undefined && d.prevSale !== d.sale)
    .sort((a, b) => b.score - a.score || b.save - a.save)
    .map((d) => ({
      id: d.id,
      product: d.product,
      store: d.store,
      oldSale: d.prevSale,
      newSale: d.sale,
      recheckedWib: d.recheckedWib ?? d.checkedWib,
      recheckedUtc: d.recheckedUtc ?? d.checkedUtc,
    }));
  return {
    deals: deals.length,
    stores: new Set(deals.map((d) => d.store)).size,
    categories: new Set(deals.map((d) => d.category)).size,
    newLows: newLows.length,
    strong: deals.filter((d) => d.verdict === 'STRONG').length,
    routine: deals.filter((d) => d.verdict === 'ROUTINE').length,
    rejected: rejected.length,
    totalSave: round2(deals.reduce((s, d) => s + d.save, 0)),
    avgPct: round1(deals.reduce((s, d) => s + d.pct, 0) / deals.length),
    deepestPct: Math.max(...deals.map((d) => d.pct)),
    checkedRangeWib: checkedRange(deals, 'checkedWib'),
    checkedRangeUtc: checkedRange(deals, 'checkedUtc'),
    categoryCounts: countBy('category'),
    storeCounts: countBy('store'),
    verdictCounts: countBy('verdict'),
    topLows,
    compare,
    moved,
  };
}

function dataJs(deals, rejected, meta) {
  const body = { meta, deals, rejected };
  return `// Generated by main.ts from data/*.json — do not edit by hand. Re-run main.ts to rebuild.\nexport const DATA = ${JSON.stringify(body, null, 2)};\n`;
}

const { deals, rejected } = loadData();
const meta = buildMeta(deals, rejected);

mkdirSync(out, { recursive: true });
mkdirSync(join(out, 'app'), { recursive: true });
for (const f of ['index.html', 'style.css', 'main.js', 'views.js']) {
  writeFileSync(join(out, 'app', f), readFileSync(join(here, 'app', f)));
}
writeFileSync(join(out, 'app', 'data.js'), dataJs(deals, rejected, meta));
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes;
// the others refuse an entry the scorer would refuse (more than 4 screenshots or one
// over 256 KiB; more than 993 files and directories in app/ or 16 MiB of app files).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

console.log(`TrueDrop: ${meta.deals} deals, ${meta.stores} stores, ${meta.categories} categories, ${meta.newLows} new lows, $${meta.totalSave.toLocaleString('en-US')} total savings -> ${out}`);
