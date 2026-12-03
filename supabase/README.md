# Futfex database (Supabase)

Migrations are applied in timestamp order. `seed.sql` loads the NWSL; `20261202000002_damallsvenskan_market.sql` adds the Swedish market, `20261203000001_wsl_market.sql` adds the WSL, and `20261203000002_share_count_and_float_cap.sql` standardizes every club to 10,000,000 shares and caps buys at the remaining float. Run `npx supabase db reset` after migration changes. The concurrency SQL files require the fixture setup in `tests/run_concurrency_test.sh`; run that script separately.

## Run locally (Codespaces needs Docker)
```
npx supabase init          # only if there is no supabase/ config yet; keep these files
npx supabase start
npx supabase db reset      # applies migrations and seed.sql
psql "$(npx supabase status -o env | grep DB_URL | cut -d= -f2- | tr -d '\"')" -f supabase/tests/smoke.sql
```
Every check line should show the expected value, and each `ok, ... blocked` notice should appear. Any `FAIL` is a bug.

## Pricing rules
- Every club has 10,000,000 shares. Starting price = club valuation / 10,000,000 (`initial_price`), rounded to six decimal places.
- Long-run anchor = starting price x (1 + position adjustment). The adjustment comes from the **final 2026 regular-season rank**: rank 1 gives +6% and last place gives -6%, linear in between (scaled to the league's `club_count`, so a 12-club league works the same way). **Playoff results do not affect price.**
- Every tick: small random noise plus a pull toward the anchor. Price and anchor stay between 0.5x and 2x the starting price.
- Orders: buys fill at the ask, sells at the bid (0.2% total spread). A buy cannot exceed the club's remaining float (`float_shares - shares_held`). Each order moves the price by `qty / supply_depth` (max 5%). The long-run anchor rises or falls with total shares held by players; one `supply_depth` of shares held adds 100% before bounds.
- Pricing coefficients, including `supply_depth` and `max_order_qty`, stay global in `market_config`; the 10,000,000-share float is the same for every league.

## Tickers, leagues, and valuation provenance
- A club's `id` is its ticker (2 to 5 capital letters or digits). Tickers are unique across all leagues and never change. The UI shows the ticker first and the city or club name as a label.
- Each club belongs to a league (`leagues` table). A club's valuation label is `Forbes 2026` for published figures and `FutbolX valuation` otherwise; the app does not load or display confidence grades.
- To add another league, insert a league row, its uniquely ticked clubs, and their initial price ticks. Seasons are text (`'2026'` or `'2026-27'`) because some leagues span two calendar years.

## Security model
- Users can only read their own wallet, holdings, trades and ledger. Nobody can write those tables directly; trades go through `execute_trade()`.
- `tick_prices()` and `prune_price_ticks()` run only as `service_role` (the scheduled job).
- `wallet_reconciliation` must always show `difference = 0`.

## Next
1. Apply the tested migrations to the hosted project only when the owner is ready; hosted Supabase was not changed by this work.
2. Deploy the updated front end after the hosted migration is applied.