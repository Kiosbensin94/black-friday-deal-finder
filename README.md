[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![make.fun rank](https://make.fun/badge/black-friday-deal-finder-01/Kiosbensin94/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![make.fun reward](https://make.fun/badge/black-friday-deal-finder-01/Kiosbensin94/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

# TrueDrop — Real Black Friday deals, checked price by price

Entry for the [make.fun bounty "Build the best real Black Friday deal finder"](https://make.fun/bounty/black-friday-deal-finder-01) ($250, 20 places paid).

A static deal-finder site of **145 real Black Friday and Cyber Monday deals** across 12 stores and 11 categories — **48 new lows, 96 strong deals, 1 routine deal shown for honesty** — with **$30,689.23 total savings** and a **41.0% average cut**. Every price was read at the store, or in a deals source that names the store, during Black Friday itself, then re-checked on the evening of 28 Nov 2026 (19:05–19:20 WIB). If we couldn't verify it, it's not on this page.

## What makes it different

- **Re-checked tonight** — 8 prices moved since the morning check; each is listed old → new with the time the new price was read.
- **Verdict on every deal** — NEW LOW / STRONG / ROUTINE, plus a Deal Score /100 and a one-line evidence sentence with its source and exact check time.
- **Same product, two prices** — 9 products checked at more than one store, cheapest price marked, overpay shown.
- **Top 5 New Lows** — the lowest prices ever recorded, ranked first.
- **Scam Filter** — 6 "deals" we refused to list: inflated was-prices, a refurbished trap, and full-price games dressed up as sale items, each with the reason it was rejected.
- **Search + filters that work** — search, category, store, minimum discount, verdict, sort (best first / biggest % / biggest $ saved), a "Genuine deals only" checkbox, and a Cards / List toggle.
- **No photos stolen from stores** — product tiles are drawn monograms; all text and design is original.

## How it works

```
data/deals.json            99 verified deals (research dataset, re-checked 28 Nov evening)
data/smart-home-deals.json  15 verified Smart Home deals (top-up, re-checked)
data/new-deals-28nov-evening.json  31 verified deals added 28 Nov evening (new stores + cross-store legs)
main.ts                    builds app/data.js from data/*.json, copies
                           app/ + screenshots/ to /output, writes dossier.json
app/                       the static site (index.html, style.css, main.js,
                           views.js, data.js) — no build step, no network
vendor/makefun-frontend.ts copied from the make.fun kit, unchanged
screenshots/               4 real renders of the site (3 desktop + 1 phone)
```

Run it:

```sh
node main.ts                      # writes /output (needs /output to exist in the grader)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # local run
node serve.ts                     # serve app/ on http://localhost:8080
```

To add more deals later, drop another `data/*-deals.json` file (a list of deals, or `{deals, rejected}`) and re-run `main.ts` — the site rebuilds from the merged data. The build is deterministic: run it twice and `/output` is byte-identical.

## Method

1. **Find it.** The price is read at the store itself, or in a deals source that names the store and the price.
2. **Compare it.** The sale price is set against the usual price — and, where a 90-day street price is published, against that too.
3. **Verdict it.** NEW LOW is the lowest price ever recorded; STRONG is a real, deep cut; ROUTINE is an ordinary sale, kept for honesty; anything inflated or unverifiable is rejected outright.
4. **Show the proof.** Every card carries its evidence, its source and the exact time it was checked.

Prices move during the sale; the time on each card is when that price was true. Always check the store before you buy. Links go straight to the store — no affiliate tracking, no sponsored placements.
