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

## How to read the page

The page is built to be read top to bottom, but every section also works on
its own.

- **Hero statistics.** The six numbers at the top are computed by the build
  from the merged data, never typed by hand: verified deals, stores,
  categories, new lows, total savings, and average cut. If a deal is added
  or removed, these numbers move with it.
- **Re-checked tonight.** The green box lists every price that moved since
  the morning check, old price → new price, with the time the new price was
  read. A price that went up is shown going up. Nothing is quietly
  corrected.
- **All deals.** The full list, with search and filters above it. Search
  matches the product name. The filters narrow by category, store, minimum
  discount, and verdict. The "Genuine deals only" checkbox hides routine
  deals and shows only new lows and strong deals. Sort orders the list by
  best first, biggest percentage, or biggest dollars saved. The Cards /
  List toggle switches between the card grid and a compact list; both show
  the same deals, the same evidence, and the same check times.
- **Top 5 New Lows.** The five lowest prices ever recorded, ranked first.
  These are the deals where the price is not just good but the best it has
  ever been.
- **Same product, two prices.** Nine products checked at more than one
  store. Each group shows every store's price, marks the cheapest, and
  states how much more the other stores charge. The groups exist so the
  buyer pays the lower price for the same item.
- **Scam Filter.** The deals that were refused, with the reason each was
  rejected. Read this section before trusting any other deal list: the
  patterns here — inflated was-prices, refurbished sold as new, full price
  under a sale banner — are the patterns that catch buyers out.

## How the screenshots were made

The four images in `screenshots/` are real renders of the running site,
not mockups and not edited images. They were rendered from the site as
built by `main.ts`, in a headless browser, at the sizes shown:

- `1-hero.jpg` — the hero, statistics, and the "Re-checked tonight" box,
  desktop 1280×900.
- `2-compare.jpg` — the cross-store comparison section, desktop 1280×800.
- `3-list.jpg` — the deal list with filters, desktop 1280×800.
- `4-phone.jpg` — the same site on a phone viewport, 390×844.

Each image is under the 256 KiB limit. They were re-rendered after the
evening re-check, so they show the re-checked prices and the final totals,
not the morning state.

## If a price is wrong

Prices move, sources go stale, and a store page can change between the
check and the click. If a price on this page does not match the store:

1. **Check the time on the card.** If the card was checked hours ago, the
   price may simply have moved since. The time is there so the reader can
   judge how fresh the price is.
2. **Open the store link.** The link goes straight to the store's product
   page. If the store shows a different price, the store is right and the
   card is out of date.
3. **Check the variant.** A price for one colour, storage size, or
   membership version is not the price for another. The card names the
   variant it was checked for; make sure the store page shows the same one.
4. **Treat an expired deal as expired.** If the store says the price is no
   longer available, the deal is over. The evening re-check removed two
   deals for exactly this reason, and the next re-check would remove more.

A wrong price is not a reason to distrust the method; it is the reason the
method records the check time on every card. The time is the honest part.
The price is only as fresh as the time says it is.

## Method, in full

The complete verification method — principles, the five-stage pipeline,
verdict criteria, the Deal Score, the evidence standard, cross-store
comparison, the Scam Filter, re-checks, store coverage, limitations, and
reproducibility — is documented in [METHODOLOGY.md](METHODOLOGY.md). The
short version is in the "Method" section above; the long version is the
auditable record.
