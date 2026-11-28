// HTML for TrueDrop, built from the deal data. Every value is escaped before it
// goes into the page. Filter/sort helpers are pure functions (no DOM) so they can
// be tested from Node.

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) =>
  '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const pctFmt = (n) => `${Math.round(n * 10) / 10}%`;

export const VERDICTS = {
  'NEW LOW': { cls: 'v-newlow', blurb: 'Lowest price ever recorded' },
  STRONG: { cls: 'v-strong', blurb: 'A real, deep cut' },
  ROUTINE: { cls: 'v-routine', blurb: 'An ordinary sale — shown for honesty' },
  REJECTED: { cls: 'v-rejected', blurb: 'Not a real deal' },
};

const hueOf = (word) => {
  let h = 0;
  for (const c of word) h = (h * 31 + c.charCodeAt(0)) % 360;
  return (h * 47) % 360;
};

export function monogram(product) {
  const first = String(product).split(/\s+/)[0].replace(/[^A-Za-z]/g, '') || 'TD';
  return { letters: first.slice(0, 2).toUpperCase(), hue: hueOf(first) };
}

// ---- filter + sort (pure) ----

export function applyFilters(deals, f) {
  const q = (f.q ?? '').trim().toLowerCase();
  let out = deals.filter((d) => {
    if (q && !`${d.product} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (f.category && d.category !== f.category) return false;
    if (f.store && d.store !== f.store) return false;
    if (f.minPct && d.pct < f.minPct) return false;
    if (f.verdict && d.verdict !== f.verdict) return false;
    if (f.genuineOnly && d.verdict === 'ROUTINE') return false;
    return true;
  });
  return sortDeals(out, f.sort ?? 'best');
}

export function sortDeals(deals, sort) {
  const arr = [...deals];
  switch (sort) {
    case 'pct':
      return arr.sort((a, b) => b.pct - a.pct || b.score - a.score);
    case 'save':
      return arr.sort((a, b) => b.save - a.save || b.score - a.score);
    case 'low':
      return arr.sort((a, b) => a.sale - b.sale || b.score - a.score);
    case 'high':
      return arr.sort((a, b) => b.sale - a.sale || b.score - a.score);
    case 'best':
    default:
      return arr.sort((a, b) => b.score - a.score || b.save - a.save || a.product.localeCompare(b.product));
  }
}

// ---- shared bits ----

function verdictChip(v) {
  const m = VERDICTS[v] ?? VERDICTS.STRONG;
  return `<span class="verdict ${m.cls}">${esc(v)}</span>`;
}

function scoreBar(d) {
  return `<div class="score"><span>Deal Score <strong>${d.score}/100</strong></span><span class="score-bar"><i style="width:${d.score}%"></i></span></div>`;
}

function tile(d) {
  const m = monogram(d.product);
  return `<span class="tile" style="--hue:${m.hue}" aria-hidden="true">${esc(m.letters)}</span>`;
}

export function dealCard(d) {
  const v = VERDICTS[d.verdict] ?? VERDICTS.STRONG;
  return `<article class="card">
  <div class="card-top">${tile(d)}
    <div class="card-who"><span class="store">${esc(d.store)}</span><span class="cat">${esc(d.category)}</span></div>
    ${verdictChip(d.verdict)}
  </div>
  <h3 class="card-title"><a href="#/deal/${esc(d.id)}">${esc(d.product)}</a></h3>
  <div class="price-row"><span class="sale">${usd(d.sale)}</span><s class="was">${usd(d.usual)}</s><span class="pct-badge">−${pctFmt(d.pct)}</span></div>
  <div class="save">You save ${usd(d.save)}</div>
  ${scoreBar(d)}
  <p class="verdict-line">${esc(v.blurb)}</p>
  <p class="evidence">${esc(d.evidence)}</p>
  ${d.street90d ? `<p class="street90d">90-day average ${usd(d.street90d)} — ${usd(d.street90d - d.sale)} below it</p>` : ''}
  <p class="source">Source: ${esc(d.source)} · Checked ${esc(d.checkedWib)}</p>
  <a class="cta" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} →</a>
</article>`;
}

export function dealRow(d) {
  return `<div class="row">
  ${tile(d)}
  <div class="row-main">
    <a class="row-title" href="#/deal/${esc(d.id)}">${esc(d.product)}</a>
    <span class="row-sub">${esc(d.store)} · ${esc(d.category)} · ${esc(d.evidence)}</span>
    <span class="row-sub dim">Source: ${esc(d.source)} · Checked ${esc(d.checkedWib)}</span>
  </div>
  <div class="row-price"><span class="sale">${usd(d.sale)}</span><s class="was">${usd(d.usual)}</s><span class="save">Save ${usd(d.save)}</span></div>
  <div class="row-verdict">${verdictChip(d.verdict)}<span class="row-score">${d.score}/100</span></div>
  <a class="cta small" href="${esc(d.url)}" target="_blank" rel="noopener">View →</a>
</div>`;
}

function rejectedCard(r) {
  return `<article class="card rejected">
  <div class="card-top">${tile(r.product)}
    <div class="card-who"><span class="store">${esc(r.store)}</span><span class="cat">Rejected</span></div>
    ${verdictChip('REJECTED')}
  </div>
  <h3 class="card-title">${esc(r.product)}</h3>
  <div class="price-row"><span class="sale dim">Claimed ${esc(r.claimed_price)}</span></div>
  <p class="evidence"><strong>Why we refused it:</strong> ${esc(r.why_rejected)}</p>
  <p class="source">Source: ${esc(r.source)}</p>
</article>`;
}

// ---- sections ----

export function heroSection(meta) {
  return `<section class="hero">
  <p class="eyebrow">Black Friday 2026 · Cyber Monday · Prices checked on Black Friday itself · Re-checked tonight</p>
  <h1>Real deals. Real prices.<br>No theatre.</h1>
  <p class="tagline">Every price on this page was read at the store, or in a deals source that names the store — first checked on Black Friday morning, then re-checked tonight, ${esc(meta.checkedRangeWib)} (${esc(meta.checkedRangeUtc)}). If we couldn't verify it, it's not on this page.</p>
  <dl class="stats">
    <div><dt>Verified deals</dt><dd>${meta.deals}</dd></div>
    <div><dt>Stores</dt><dd>${meta.stores}</dd></div>
    <div><dt>Categories</dt><dd>${meta.categories}</dd></div>
    <div><dt>New lows</dt><dd>${meta.newLows}</dd></div>
    <div><dt>Total savings</dt><dd>$${meta.totalSave.toLocaleString('en-US')}</dd></div>
    <div><dt>Average cut</dt><dd>${meta.avgPct}%</dd></div>
  </dl>
  <p class="freshness">Deepest cut ${meta.deepestPct}% · All prices checked ${esc(meta.checkedRangeWib)} (${esc(meta.checkedRangeUtc)}) · ${meta.rejected} inflated “deals” refused — see the Scam Filter below.</p>
</section>`;
}

export function filterBar(meta, f) {
  const opt = (list, cur, allLabel) =>
    `<option value="">${allLabel}</option>` +
    list.map((v) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(v)}</option>`).join('');
  const cats = Object.keys(meta.categoryCounts).sort();
  const stores = Object.keys(meta.storeCounts).sort();
  return `<div class="filters" id="filters">
  <label class="f-search">Search <input id="f-q" type="search" placeholder="Product, store, category…" value="${esc(f.q ?? '')}"></label>
  <label>Category <select id="f-cat">${opt(cats, f.category, 'All categories')}</select></label>
  <label>Store <select id="f-store">${opt(stores, f.store, 'All stores')}</select></label>
  <label>Min. discount <select id="f-min">
    ${[0, 20, 30, 40, 50, 60, 70].map((n) => `<option value="${n}" ${Number(f.minPct ?? 0) === n ? 'selected' : ''}>${n === 0 ? 'Any' : n + '%+'}</option>`).join('')}
  </select></label>
  <label>Verdict <select id="f-verdict">
    <option value="">All verdicts</option>
    ${['NEW LOW', 'STRONG', 'ROUTINE'].map((v) => `<option value="${esc(v)}" ${f.verdict === v ? 'selected' : ''}>${esc(v)} (${meta.verdictCounts[v] ?? 0})</option>`).join('')}
    <option value="REJECTED" ${f.verdict === 'REJECTED' ? 'selected' : ''}>Rejected — inflated / unverified (${meta.rejected})</option>
  </select></label>
  <label>Sort <select id="f-sort">
    ${[['best', 'Best first (score)'], ['pct', 'Biggest % off'], ['save', 'Biggest $ saved'], ['low', 'Lowest price'], ['high', 'Highest price']].map(([v, l]) => `<option value="${v}" ${(f.sort ?? 'best') === v ? 'selected' : ''}>${l}</option>`).join('')}
  </select></label>
  <label class="f-check"><input id="f-genuine" type="checkbox" ${f.genuineOnly ? 'checked' : ''}> Genuine deals only (${meta.deals - (meta.verdictCounts.ROUTINE ?? 0)})</label>
  <span class="view-toggle"><a href="#/" class="${(f.view ?? 'cards') === 'cards' ? 'on' : ''}">Cards</a><a href="#/list" class="${(f.view ?? 'cards') === 'list' ? 'on' : ''}">List</a></span>
</div>`;
}

export function categoryPills(meta, active) {
  const cats = Object.entries(meta.categoryCounts).sort((a, b) => b[1] - a[1]);
  return `<div class="pills" id="pills">${cats
    .map(([c, n]) => `<button type="button" data-cat="${esc(c)}" class="${active === c ? 'on' : ''}">${esc(c)} <b>${n}</b></button>`)
    .join('')}</div>`;
}

export function recheckedSection(meta) {
  const moved = meta.moved ?? [];
  if (moved.length === 0) return '';
  return `<section class="section rechecked" id="rechecked">
  <h2>Re-checked tonight — prices that moved since this morning</h2>
  <p class="section-sub">Black Friday prices move by the hour. These are the prices that changed since the first check this morning — old price → new price, with the time each new price was read.</p>
  <ul class="moved-list">${moved
    .map(
      (m) => `<li><strong>${esc(m.product)}</strong> (${esc(m.store)}) — <s>${usd(m.oldSale)}</s> → <strong>${usd(m.newSale)}</strong> <span class="dim">(re-checked ${esc(m.recheckedWib)})</span></li>`,
    )
    .join('')}</ul>
</section>`;
}

export function topLowsSection(lows, byId) {
  return `<section class="section" id="top-lows">
  <h2>Top 5 New Lows</h2>
  <p class="section-sub">The lowest prices ever recorded for these products — ranked by Deal Score.</p>
  <ol class="top-lows">${lows
    .map(
      (d, i) => `<li>
    <span class="rank">#${i + 1}</span>
    ${tile(d)}
    <div><a class="row-title" href="#/deal/${esc(d.id)}">${esc(d.product)}</a><span class="row-sub">${esc(d.store)} · ${esc(d.category)}</span></div>
    <span class="top-price"><span class="sale">${usd(d.sale)}</span><s class="was">${usd(d.usual)}</s><span class="save">Save ${usd(d.save)}</span></span>
    <span class="row-score">${d.score}/100</span>
  </li>`,
    )
    .join('')}</ol>
</section>`;
}

export function compareSection(groups, byId) {
  return `<section class="section" id="compare">
  <h2>Same product, two prices</h2>
  <p class="section-sub">We checked the same product at more than one store. The cheapest price is marked — the rest is what you would overpay elsewhere.</p>
  ${groups.length > 0 ? `<ul class="compare-summary">${groups.slice(0, 3).map((g) => {
    const maxSale = Math.max(...g.rows.map((d) => d.sale));
    return `<li><strong>${esc(g.product)}</strong> — cheapest ${usd(g.lowestSale)} across ${g.rows.length} stores, up to ${usd(maxSale - g.lowestSale)} apart</li>`;
  }).join('')}</ul>` : ''}
  ${groups
    .map(
      (g) => `<div class="compare-group">
    <h3>${esc(g.product)}</h3>
    <div class="compare-rows">${g.rows
      .map((d) => {
        const cheapest = d.sale === g.lowestSale;
        return `<div class="compare-row ${cheapest ? 'cheapest' : ''}">
      <span class="store">${esc(d.store)}</span>
      <span class="sale">${usd(d.sale)}</span><s class="was">${usd(d.usual)}</s>
      <span class="save">Save ${usd(d.save)}</span>
      ${verdictChip(d.verdict)}
      ${cheapest ? '<span class="cheapest-badge">Lowest</span>' : `<span class="overpay">+${usd(d.sale - g.lowestSale)} vs lowest</span>`}
      <a class="cta small" href="${esc(d.url)}" target="_blank" rel="noopener">View →</a>
    </div>`;
      })
      .join('')}</div>
  </div>`,
    )
    .join('')}
</section>`;
}

export function scamSection(rejected) {
  return `<section class="section scam" id="scam">
  <h2>Scam Filter — ${rejected.length} “deals” we refused to list</h2>
  <p class="section-sub">These looked like deals until we checked. Inflated was-prices, refurbished traps, and full-price games dressed up as sale items. A deal finder that never says no is a catalogue, not a checker.</p>
  <div class="cards">${rejected.map(rejectedCard).join('')}</div>
</section>`;
}

export function methodSection(meta) {
  return `<section class="section" id="method">
  <h2>How a price gets on this page</h2>
  <ol class="method">
    <li><strong>Find it.</strong> The price is read at the store itself, or in a deals source that names the store and the price. A roundup that only says “on sale” is not enough.</li>
    <li><strong>Compare it.</strong> The sale price is set against the usual price — and, where a 90-day street price is published, against that too. A “was” price nobody ever paid is theatre, not a discount.</li>
    <li><strong>Verdict it.</strong> NEW LOW means the lowest price ever recorded; STRONG means a real, deep cut; ROUTINE means an ordinary sale, kept on the page for honesty; anything inflated or unverifiable is rejected outright.</li>
    <li><strong>Show the proof.</strong> Every card carries its evidence, its source and the exact time it was checked — so anyone can re-check it.</li>
  </ol>
  <p class="section-sub">First checked on Black Friday morning, then re-checked ${esc(meta.checkedRangeWib)} (${esc(meta.checkedRangeUtc)}). Prices move during the sale; the time on each card is when that price was true.</p>
</section>`;
}

export function dealDetail(d, siblings) {
  const v = VERDICTS[d.verdict] ?? VERDICTS.STRONG;
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top">${tile(d)}
    <div class="card-who"><span class="store">${esc(d.store)}</span><span class="cat">${esc(d.category)}</span></div>
    ${verdictChip(d.verdict)}
  </div>
  <h1>${esc(d.product)}</h1>
  <div class="price-row big"><span class="sale">${usd(d.sale)}</span><s class="was">${usd(d.usual)}</s><span class="pct-badge">−${pctFmt(d.pct)}</span></div>
  <div class="save">You save ${usd(d.save)}</div>
  ${scoreBar(d)}
  <p class="verdict-line">${esc(v.blurb)}</p>
  <h2>Why this is a real deal</h2>
  <p class="evidence">${esc(d.evidence)}</p>
  ${d.street90d ? `<p class="street90d">90-day average ${usd(d.street90d)} — this price sits ${usd(d.street90d - d.sale)} below it.</p>` : ''}
  <dl class="facts">
    <dt>Store</dt><dd>${esc(d.store)}</dd>
    <dt>Category</dt><dd>${esc(d.category)}</dd>
    <dt>Checked</dt><dd>${esc(d.checkedWib)} (${esc(d.checkedUtc)})</dd>
    <dt>Read in</dt><dd>${esc(d.source)}</dd>
  </dl>
  <a class="cta" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} →</a>
  ${siblings.length > 0 ? `<h2>Same product elsewhere</h2><div class="compare-rows">${siblings.map((s) => `<div class="compare-row ${s.sale <= d.sale ? 'cheapest' : ''}"><span class="store">${esc(s.store)}</span><span class="sale">${usd(s.sale)}</span><s class="was">${usd(s.usual)}</s><span class="save">Save ${usd(s.save)}</span>${verdictChip(s.verdict)}<a class="cta small" href="${esc(s.url)}" target="_blank" rel="noopener">View →</a></div>`).join('')}</div>` : ''}
</article>`;
}

export function listHtml(deals, rejected, f) {
  if (f.verdict === 'REJECTED') {
    return `<p class="result-count">Showing ${rejected.length} rejected “deals” — inflated was-prices and unverified claims we refused to list as deals.</p>
    <div class="cards">${rejected.map(rejectedCard).join('')}</div>`;
  }
  const shown = applyFilters(deals, f);
  const count = `<p class="result-count" id="result-count">Showing <strong>${shown.length}</strong> of ${deals.length} verified deals${f.genuineOnly ? ' (genuine only)' : ''}</p>`;
  if (shown.length === 0) {
    return `${count}<p class="empty">No deal matches these filters. <a href="#/">Clear the filters</a>.</p>`;
  }
  if ((f.view ?? 'cards') === 'list') {
    return `${count}<div class="rows">${shown.map(dealRow).join('')}</div>`;
  }
  return `${count}<div class="cards">${shown.map(dealCard).join('')}</div>`;
}
