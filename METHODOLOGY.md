# TrueDrop methodology — how every deal is checked

TrueDrop lists 145 Black Friday and Cyber Monday deals. Nothing on the page is
there because a store called it a sale. Every deal passed the same checks, and
every check is recorded on the card: the evidence, the source, and the exact
time the price was read. If a price could not be verified, the deal is not
listed. If a price moved after the first check, the move is shown, not hidden.

This file documents the method so anyone can repeat it, audit it, or find
where it falls short.

## Principles

1. **Read the price at the store.** A deal is only real if the price is
   visible on the store's own page, or in a deals source that names the store
   and the price. A price with no store behind it does not count.
2. **A sale needs a real "was".** The discount is measured against the usual
   price — the price the product actually sold at — not against an inflated
   reference price the store invented for the sale.
3. **A new low must be the lowest ever.** NEW LOW means the lowest price ever
   recorded for that product, not merely the lowest this week.
4. **Show the proof.** Every card carries a one-line evidence sentence, its
   source, and the exact time it was checked. A claim without evidence is
   not a deal.
5. **Refuse loudly.** Deals that fail the checks are not silently dropped.
   They go in the Scam Filter section with the reason they were refused, so
   the reader can see what was caught.
6. **Prices move; say when.** A price is true at the time it was read. The
   time on each card is when that price was true, and the page says when the
   whole list was last re-checked.

## The pipeline

Every deal goes through five stages before it appears on the page.

### 1. Find it

The price is read at the store itself: the product page, the store's sale
page, or the store's own listing. Where a store page cannot be read directly,
a deals source is used only if it names the store and the price, and the
source is recorded on the card. A price quoted without a store is discarded
at this stage.

### 2. Compare it

The sale price is set against the usual price. Where a 90-day street price is
published — the price the product actually sold at over the last three
months — it is set against that too. A deal whose "was" price is higher than
anything the product ever sold at is not a discount; it is an inflated
reference, and it fails here.

Two comparisons matter most:

- **Usual price.** What the product normally sells for at that store. This
  is the baseline for the percentage cut and the dollars saved.
- **90-day street price.** What the product actually changed hands for over
  the last 90 days. Where the street price is lower than the store's usual
  price, the street price is the honest baseline, and the card says so.

Where the two disagree, the lower, better-evidenced figure is used, and the
card explains which baseline was chosen and why.

### 3. Verdict it

Each deal gets one verdict:

- **NEW LOW.** The lowest price ever recorded for that product. The evidence
  must show the previous lowest price and where it was seen. A new low is
  the strongest signal on the page, and the Top 5 New Lows are ranked first.
- **STRONG.** A real, deep cut against a verified usual price. The discount
  is large and the baseline is solid, but the price is not the lowest ever
  recorded.
- **ROUTINE.** An ordinary sale: a genuine discount, but small or on a
  product that goes on sale often. One routine deal is kept on the page
  deliberately, so the reader can see that not everything is a bargain.
- **Rejected.** Anything inflated, unverifiable, expired, or misrepresented
  is refused outright and listed in the Scam Filter with its reason.

A verdict is not a feeling. It follows from the numbers: the sale price, the
usual price, the street price where published, and whether the price is the
lowest ever recorded.

### 4. Score it

Every deal carries a Deal Score from 0 to 100. The score is built from the
same evidence as the verdict:

- **Discount depth.** How large the cut is, in percent and in dollars. A
  deep cut scores higher than a shallow one.
- **New-low status.** A new low scores higher than a strong deal at the same
  discount, because it is the best price ever, not just a good one.
- **Price-history context.** A price that undercuts the 90-day street price
  scores higher than one that merely matches it.
- **Evidence strength.** A price read directly on the store's page scores
  higher than one read through a second-hand source, and a price re-checked
  the same evening scores higher than one checked once in the morning.

The score is a ranking aid, not a promise. Two deals with the same score are
not identical; read the evidence sentence on each card before deciding.

### 5. Show the proof

Every card carries:

- The sale price, large, and the usual price struck through.
- The percentage badge and the dollars saved.
- A one-line evidence sentence: what the price is, where it was seen, and
  the source.
- The exact check time: when that price was read.
- A link straight to the store. No affiliate tracking, no sponsored
  placement, no redirect through a third party.

If any of those is missing, the deal does not ship.

## Cross-store comparison

Nine products are checked at more than one store. For each, the page shows
every store's price side by side, marks the cheapest, and states how much
more the other stores charge. The point is simple: the same product at two
prices is the same product, and the buyer should pay the lower one.

A cross-store group is only formed when the product is the same item at each
store — same model, same configuration, same condition (new, not
refurbished). Where stores sell different variants (different storage, a
bundle, a Prime-exclusive version), the variant is named on the card and the
group is not formed, because the prices would not be comparable.

## The Scam Filter

Six "deals" were refused during this build. They are listed on the page with
the reason each was rejected. The patterns they fall into:

- **Inflated was-price.** The store's "was" price is higher than the product
  ever sold at. The discount looks large only because the baseline is fake.
  Detected by comparing the claimed was-price against the 90-day street
  price and the store's own regular price.
- **Refurbished presented as new.** A refurbished or open-box price shown
  as if it were the new price. The discount is real, but the condition is
  not what the listing implies.
- **Full price dressed as a sale.** A product listed under a sale banner at
  its ordinary price, with no discount at all. The banner is the only thing
  on sale.

A refused deal is not deleted from the record. It stays in the Scam Filter
so the reader can see the pattern and recognise it elsewhere.

## Re-checks and expiry

Prices move during a sale, sometimes by the hour. TrueDrop re-checks the
whole list, and the page records when.

- **First check.** Every price was read during Black Friday itself, on the
  morning of 28 November 2026.
- **Evening re-check.** The whole list was re-checked on the evening of
  28 November 2026, between 19:05 and 19:20 WIB. Of 116 deals, 106 were
  confirmed unchanged, 8 had moved, and 2 had expired.
- **Moved prices.** Each of the 8 moved prices is listed in the green
  "Re-checked tonight" section with the old price, the new price, and the
  time the new price was read. A price that went up is shown going up; a
  price that went down is shown going down. Nothing is quietly corrected.
- **Expired deals.** A deal whose price is no longer available is removed
  from the list. Where a replacement at another store was verified, the
  replacement is listed instead, with its own evidence.
- **Deals that end soon.** Some prices end on a known date. Where the end
  date is known, it is part of the evidence. Two deals in this list end
  before the bounty deadline; they are flagged in the build notes so the
  next re-check can catch them first.

A re-check is not a refresh of the page. It is a fresh read of each price at
its store, compared against the recorded price, with every change logged.

## Store coverage

Twelve stores are covered: Amazon, Target, Best Buy, Walmart, Dyson,
Macy's, iRobot, eBay, PlayStation Direct, Meta, Home Depot, and Google
Store. They were chosen because they are the stores where the verified
deals actually were — the list follows the deals, not the other way round.
No store paid to be included, and no store's deals are favoured: the same
checks apply to every store, and the cheapest price wins regardless of
which store offers it.

## Limitations

This method has limits, and they are stated here rather than hidden.

- **Prices move hourly.** A price verified at 19:20 WIB may not be the price
  at midnight. The time on each card is the only honest answer to "is this
  still the price?" — check the store before buying.
- **Some evidence is snippet-level.** A small number of prices were verified
  from a search snippet or a deals listing rather than the store page
  itself, because the store page could not be read at that moment. Those
  cards say so through their source, and the price should be confirmed on
  the store page before buying.
- **Variants differ.** A price for one variant (a colour, a storage size, a
  membership-exclusive version) is not the price for another. Where a
  variant matters, the card names it.
- **Coverage is not exhaustive.** Twelve stores and 145 deals is a large
  list, but it is not every deal on the internet. A good deal at a store
  not covered here is simply not on this page.
- **No purchase is made.** TrueDrop verifies prices; it does not buy, hold,
  or reserve anything. Availability at the moment of reading is not a
  guarantee of availability at the moment of buying.

## Reproducibility

The build is deterministic. Running `main.ts` twice on the same data
produces byte-identical output. To reproduce it:

1. Put the deal datasets in `data/` as `*-deals.json` files.
2. Run `node main.ts` (or `MAKEFUN_OUTPUT_DIR=out node main.ts` for a
   local run). It reads every `data/*.json`, merges the deals, computes
   the verdicts, scores, totals and cross-store groups, and writes
   `app/data.js` plus the output dossier.
3. Serve `app/` with `node serve.ts` and open http://localhost:8080.
4. Re-render the screenshots from the running site; the four images in
   `screenshots/` are real renders, not mockups.

To add deals, drop another `data/*-deals.json` file and re-run `main.ts`.
The site rebuilds from the merged data, and the hero statistics are
recomputed by the build, never typed by hand.
