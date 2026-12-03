# Futfex

Futfex is a virtual-share market game for women's football clubs. Users trade with FXD play money; the NWSL and Damallsvenskan share one portfolio and trading system.

## Live leagues

| League | Season | Clubs | Shares per club |
| --- | --- | ---: | ---: |
| NWSL | 2026 | 16 | 10,000,000 |
| Damallsvenskan | 2027 | 14 | 10,000,000 |
| WSL | 2026-27 | 14 | 10,000,000 |

All leagues use 10,000,000 shares per club. Starting price is the club valuation divided by that float (`initial_price`), rounded to six decimal places. For example, a $20 million valuation starts at 2 FXD per share.
WSL prices use the same 10,000,000-share float and a 5x disclosed-revenue valuation for clubs without an independent published valuation. Chelsea uses the published £200 million women's-club valuation from the minority-stake transaction. Clubs with no standalone valuation or revenue filing remain without a starting price until genuine market data is available.

The final regular-season rank adjusts the base anchor from +6% at first place to -6% at last place, scaled to each league's full club count; promoted Swedish clubs without a 2026 rank use a neutral 0% adjustment. The long-run anchor is `base_anchor_price × (1 + shares_held / club_depth(club))`, where `club_depth(club) = greatest(1, supply_depth_value / initial_price)` and `supply_depth_value` is 100,000 FXD. Each order's instant price impact is `min(impact_cap, qty / club_depth(club))`, capped at 5%; this is the order's initial value relative to the 100,000 FXD depth. The anchor is recalculated from total shares held, not adjusted directly by trade impact. Price and anchor are bounded between 0.5x and 2x starting price. Trading and simulated ticks work across all seeded leagues. The old `supply_depth` row remains unused for compatibility.

## Valuations and provenance

Club pages show only a provenance label: **Forbes 2026** for published figures and **Futfex valuation** for other estimates. The label identifies the source, not a confidence grade.

Swedish figures are FutbolX estimates based on the owner-supplied 2025 finances and 2026 standings. For clubs with a reported women's-team revenue, the estimate uses 4x that revenue converted from thousands of SEK to USD, rounded to the nearest $10,000. The conversion uses 0.097761 USD per SEK (27 Nov 2026; [Frankfurter historical rate](https://api.frankfurter.dev/v1/2026-11-27?base=SEK&symbols=USD)). IFK Göteborg uses a 10% share of reported club revenue as its women's-team revenue proxy before applying the same multiple. Elfsborg has no reported revenue in the source, so its estimate uses 10% of reported club equity instead. These are game inputs, not published club valuations.

## Swedish source data

- [`data/clubs_se_2027.csv`](data/clubs_se_2027.csv) contains the 14-club 2027 roster and owner-supplied stadium, ownership, and finance details.
- [`data/standings_se_2026.csv`](data/standings_se_2026.csv) preserves the full 2026 table, including relegated Växjö and folded IK Uppsala for history.
- The 2027 market migration seeds the 12 returning/reinstated clubs and two promoted clubs. Historical rank is retained for 12 clubs; promoted clubs have no 2026 rank.

## Development

```sh
npm install
npm run typecheck
npm run lint
npm test
npm run build
npm run check:names
```

Supabase migrations and database checks are documented in [`supabase/README.md`](supabase/README.md). Local demo mode uses the same league club data and trading flow without a Supabase connection.
