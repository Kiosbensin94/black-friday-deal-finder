// TrueDrop: routing, filters and rendering. The deals live in data.js; the site
// needs no network to show them. window.__shotReady is false while a page renders
// and true once it is on screen, so a screenshot script knows when to capture.
//
//   #/            home: hero, stats, filters, Top 5 New Lows, compare, all deals
//   #/list        the same, list view instead of cards
//   #/compare     cross-store comparison + freshness
//   #/scam        the Scam Filter: deals we refused to list
//   #/method      how a price gets on this page
//   #/deal/<id>   one deal, with the same product at other stores

import { DATA } from './data.js';
import {
  applyFilters,
  categoryPills,
  compareSection,
  dealDetail,
  filterBar,
  heroSection,
  listHtml,
  methodSection,
  recheckedSection,
  scamSection,
  topLowsSection,
} from './views.js';

const { meta, deals, rejected } = DATA;
const byId = new Map(deals.map((d) => [d.id, d]));
const productKey = (s) =>
  String(s)
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const app = document.getElementById('app');
const filters = { q: '', category: '', store: '', minPct: 0, verdict: '', sort: 'best', genuineOnly: false, view: 'cards' };

function siblingsOf(d) {
  return deals.filter((x) => x.id !== d.id && productKey(x.product) === productKey(d.product));
}

function compareGroups() {
  return meta.compare.map((g) => ({
    product: g.product,
    lowestSale: g.lowestSale,
    rows: g.rows.map((id) => byId.get(id)).filter(Boolean),
  }));
}

function topLows() {
  return meta.topLows.map((id) => byId.get(id)).filter(Boolean);
}

function readFilters() {
  const get = (id) => app.querySelector(id);
  filters.q = get('#f-q')?.value ?? '';
  filters.category = get('#f-cat')?.value ?? '';
  filters.store = get('#f-store')?.value ?? '';
  filters.minPct = Number(get('#f-min')?.value ?? 0);
  filters.verdict = get('#f-verdict')?.value ?? '';
  filters.sort = get('#f-sort')?.value ?? 'best';
  filters.genuineOnly = get('#f-genuine')?.checked ?? false;
}

function refreshList() {
  const holder = app.querySelector('#deal-list');
  if (holder) holder.innerHTML = listHtml(deals, rejected, filters);
}

function wireFilters() {
  for (const id of ['#f-cat', '#f-store', '#f-min', '#f-verdict', '#f-sort', '#f-genuine']) {
    app.querySelector(id)?.addEventListener('change', () => {
      readFilters();
      refreshList();
    });
  }
  app.querySelector('#f-q')?.addEventListener('input', () => {
    readFilters();
    refreshList();
  });
  app.querySelectorAll('#pills button').forEach((b) => {
    b.addEventListener('click', () => {
      const cat = b.dataset.cat;
      filters.category = filters.category === cat ? '' : cat;
      const sel = app.querySelector('#f-cat');
      if (sel) sel.value = filters.category;
      app.querySelectorAll('#pills button').forEach((x) => x.classList.toggle('on', x.dataset.cat === filters.category));
      refreshList();
    });
  });
}

function home(view) {
  filters.view = view;
  document.title = 'TrueDrop — Real Black Friday deals, checked price by price';
  app.innerHTML =
    heroSection(meta) +
    recheckedSection(meta) +
    `<section class="section" id="browse">
      <h2>All ${meta.deals} verified deals</h2>
      <p class="section-sub">Search, filter and sort — every filter works on the live list below.</p>
      ${filterBar(meta, filters)}
      ${categoryPills(meta, filters.category)}
      <div id="deal-list">${listHtml(deals, rejected, filters)}</div>
    </section>` +
    topLowsSection(topLows(), byId) +
    compareSection(compareGroups(), byId) +
    scamSection(rejected) +
    methodSection(meta);
  wireFilters();
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) {
    const d = byId.get(decodeURIComponent(dealMatch[1]));
    document.title = `${d ? d.product : 'Not found'} | TrueDrop`;
    app.innerHTML = d ? dealDetail(d, siblingsOf(d)) : '<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>';
  } else if (hash === '#/list') {
    home('list');
  } else if (hash === '#/compare') {
    document.title = 'Same product, two prices | TrueDrop';
    app.innerHTML =
      `<p class="back"><a href="#/">&larr; All deals</a></p>` +
      `<section class="section"><h1>Checked on Black Friday</h1><p class="section-sub">Every price on this page was read on Black Friday morning, then re-checked ${meta.checkedRangeWib} (${meta.checkedRangeUtc}) — during Black Friday itself, not days before it. Prices move during the sale; the time on each card is when that price was true.</p></section>` +
      recheckedSection(meta) +
      topLowsSection(topLows(), byId) +
      compareSection(compareGroups(), byId);
  } else if (hash === '#/scam') {
    document.title = 'Scam Filter | TrueDrop';
    app.innerHTML = `<p class="back"><a href="#/">&larr; All deals</a></p>` + scamSection(rejected);
  } else if (hash === '#/method') {
    document.title = 'How a price gets on this page | TrueDrop';
    app.innerHTML = `<p class="back"><a href="#/">&larr; All deals</a></p>` + methodSection(meta);
  } else {
    home('cards');
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
