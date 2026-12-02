# Futfex database (Supabase)

Migrations are applied in timestamp order. `seed.sql` loads the NWSL; the later `20261202000002_damallsvenskan_market.sql` migration adds the 2027 Swedish market. Run `tests/smoke.sql` and `tests/damallsvenskan_market.sql` after `db reset`.
**These files have not been run yet.** Run the smoke test before building on them.

## Run locally (Codespaces needs Docker)
```
npx supabase init          # only if there is no supabase/ config yet; keep these files
npx supabase start
npx supabase db reset      # applies migrations and seed.sql
psql "$(npx supabase status -o env | grep DB_URL | cut -d= -f2- | tr -d '\"')" -f supabase/tests/smoke.sql
```
Every check line should show the expected value, and each `ok, ... blocked` notice should appear. Any `FAIL` is a bug.

## Pricing rules
- Starting price = club valuation / that league's share count (`initial_price`). NWSL clubs use 10,000,000 shares; Damallsvenskan clubs use 1,000,000.
- Long-run anchor = starting price x (1 + position adjustment). The adjustment comes from the **final 2026 regular-season rank**: rank 1 gives +6% and last place gives -6%, linear in between (scaled to the league's `club_count`, so a 12-club league works the same way). **Playoff results do not affect price.**
- Every tick: small random noise plus a pull toward the anchor. Price and anchor stay between 0.5x and 2x the starting price.
- Orders: buys fill at the ask, sells at the bid (0.2% total spread). Each order moves the price by `qty / supply_depth` (max 5%). The long-run anchor rises or falls with total shares held by players; one `supply_depth` of shares held adds 100% before bounds.
- All numbers live in `market_config`; change them there, not in code.

## Tickers, leagues, and valuation provenance
- A club's `id` is its ticker (2 to 5 capital letters or digits). Tickers are unique across all leagues and never change. The UI shows the ticker first and the city or club name as a label.
- Each club belongs to a league (`leagues` table). A club's valuation label is `Forbes 2026` for published figures and `FutbolX valuation` otherwise; the app does not load or display confidence grades.
- To add another league, insert a league row, its uniquely ticked clubs, and their initial price ticks. Seasons are text (`'2026'` or `'2026-27'`) because some leagues span two calendar years.

## Security model
- Users can only read their own wallet, holdings, trades and ledger. Nobody can write those tables directly; trades go through `execute_trade()`.
- `tick_prices()` and `prune_price_ticks()` run only as `service_role` (the scheduled job).
- `wallet_reconciliation` must always show `difference = 0`.

## Next
1. Enable `pg_cron` and schedule `tick_prices()` (commands at the bottom of the trading migration).
2. Connect the front end: `@supabase/supabase-js` with the **anon** key only; call `supabase.rpc('execute_trade', {...})`.
3. Subscribe to `price_ticks` with Supabase Realtime for live prices.