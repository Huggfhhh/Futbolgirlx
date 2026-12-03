# Futfex

Futfex is a virtual-share market game for women's football clubs. Users trade with FXD play money; the NWSL and Damallsvenskan share one portfolio and trading system.

## Live leagues

| League | Season | Clubs | Shares per club |
| --- | --- | ---: | ---: |
| NWSL | 2026 | 16 | 10,000,000 |
| Damallsvenskan | 2027 | 14 | 1,000,000 |
| WSL | 2026-27 | 14 | 1,000,000 |

Starting price is the club valuation divided by that league's share count. The NWSL float is 10 million shares to match its existing valuation-based prices. Swedish prices use one million shares; for example, a $20 million valuation starts at 20 FXD per share.
WSL prices use one million shares and a 5x disclosed-revenue valuation for clubs without an independent published valuation. Chelsea uses the published £200 million women's-club valuation from the minority-stake transaction. Clubs with no standalone valuation or revenue filing remain without a starting price until genuine market data is available.

The latest regular-season rank adjusts the long-run starting-price anchor from +6% at first place to -6% at last place, scaled to the league's full club count. Promoted Swedish clubs without a 2026 Damallsvenskan rank use a neutral 0% adjustment. Orders use value-based per-club supply depth: each order's FXD value (`shares × initial_price`) relative to 100,000 FXD of depth controls instant impact (max 5%), and half that impact adjusts the anchor. Club share depth is `max(1, 100000 / initial_price)`, which represents the same FXD value for every club. Trading, shares held, the spread, and simulated market ticks work the same way across both leagues. Portfolio holdings and trading history include clubs from both leagues.

## Valuations and provenance

Club pages show only a provenance label: **Forbes 2026** for published figures and **FutbolX valuation** for other estimates. The label identifies the source, not a confidence grade.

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
