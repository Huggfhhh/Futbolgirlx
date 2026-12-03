# Sweden and Platform Audit

Audit date: 2026-12-03

Scope: local repository and local Supabase stack only. The hosted Supabase project was not read or changed.

## Summary

| # | Check | Status | One-line reason |
|---|---|---|---|
| 1 | Recent commits and topics | PASS | Listed 25 commits and grouped them below. |
| 2 | Swedish/WSL file inventory | PASS | Inventory completed; WSL mock/CSV coverage and the lack of a WSL DB seed are noted. |
| 3 | Migration inventory | PASS | All six migrations are listed in order with their league/club/pricing effects. |
| 4 | `npx supabase db reset` | PASS | All six migrations and `supabase/seed.sql` applied without error. |
| 5 | SQL tests and concurrency runner | PASS | Direct local psql runs passed every SQL test file; concurrency runner reported 0 deadlocks and 0 reconciliation mismatches. |
| 6 | typecheck, lint, test, build, check:names | PASS | Typecheck/build/names passed; lint had one warning; 69 tests passed. |
| 7 | Swedish club buy/sell and tick rollback | PASS | HIF buy/sell reconciled with difference `0.0000`; rollback succeeded; tick added 30 ticks to both league club sets. |
| 8 | Complete local database club table | PARTIAL | 30 seeded clubs are complete; WSL has 14 mock/CSV clubs but no local database league or club rows. |
| 9 | League/ticker/rank completeness | PARTIAL | NWSL and Damallsvenskan league counts match, all seeded tickers are valid/unique; WSL is absent and two Swedish promoted clubs have null final rank by design. |
| 10 | Price consistency | PASS | NWSL is 10m shares, Damallsvenskan is 1m; all 30 database initial prices equal valuation/float shares and every initial price is two-decimal-readable. |
| 11 | CSV/JSON data completeness | PARTIAL | CSV/JSON row and null counts recorded; Swedish CSV ticker IDs match seed, NWSL CSV IDs match seed, WSL CSV IDs do not match any local seed ticker. |
| 12 | Swedish characters | PASS | Swedish names/stadiums containing å, ä, ö were stored in the local database; the existing club render test checks a Swedish stadium. |
| 13 | Brand and rendering | PARTIAL | Futfex renders in source/index metadata and provenance copy; visual rendering was not judged, and the owner must inspect a phone browser. |
| 14 | Official-name scanners/build output | FAIL | Normal name check passes only a 16-name NWSL-focused source list; strict check fails with 216 hits, and built output contains 178 official-name/stadium/sponsor/player terms across both/all league data. |
| 15 | Valuation grades | PASS | No valuation confidence/High/Low grade was found in visible source label logic. Database provenance/grade fields remain, but no UI label was found. |
| 16 | League switching and screen isolation | PARTIAL | Tests prove NWSL/Damallsvenskan switching and Swedish detail; WSL exists only as browseable mock data and has no database trade path. |
| 17 | Glossary/copy | PARTIAL | Glossary matches valuation, position, float, impact, and spread; About copy says WSL is upcoming despite WSL being browseable in mock UI. |
| 18 | RLS and append-only/security | PASS | RLS is enabled on all 12 public tables; anon/auth cannot execute admin tick functions; direct wallet/trade/ledger writes are blocked and append-only tests passed. |
| 19 | Secrets and `.env` | PASS | `.env` is ignored and untracked; no exact JWT, Supabase secret-key, or API-key value pattern was found in branch history. Ignored local runtime/temp and the built bundle contain key-like generated values and are reported without values. |
| 20 | Cron schedules | FAIL | The migration cron calls are commented examples and no `cron.job` exists in the local database. |
| 21 | Hosted database verification | NOT CHECKED | Hosted Supabase was intentionally not accessed or changed; a read-only SQL block is provided below. |

## Part A: What exists

### 1. Last 25 commits by topic

Commands:
```text
git log --oneline -25
git log --oneline -25 --name-status
```

Real output excerpt:
```text
1e936c5 Raise WSL valuation prices
b578a26 Add WSL roster data
de6aee8 Add Damallsvenskan market
1cad320 Rename club tickers and rebrand to Futfex
ba41904 new
4138200 Add wrangler config
```

Grouped by topic:

| Group | Commits |
|---|---|
| Swedish league | `de6aee8 Add Damallsvenskan market` |
| WSL/valuation | `1e936c5 Raise WSL valuation prices`, `b578a26 Add WSL roster data` |
| Rebrand/ticker cleanup | `1cad320 Rename club tickers and rebrand to Futfex` |
| Deployment config | `4138200 Add wrangler config`, `ba41904 new` |
| Security/append-only | `adb7520 Test append-only protection on trades and ledger` |
| Glossary/help/UI | `f3930cd Add advanced glossary and InfoTips`, `4bf5525 Explain demand-driven market pricing` |
| Advanced trading and UI | `a9bfd0b Add advanced club and portfolio details`, `3eaba7c Add advanced trade sizing and preview`, `94038f5 Add simple and advanced UI modes`, `0ec50f4 Add accessible share quantity stepper to trade sheet`, `2529a1a Add optimistic watchlist stars to club cards` |
| Portfolio/chart/history | `8647e12 Add profile portfolio performance activity and settings screen`, `9825003 Build club price chart ranges and history states`, `c2eb0af Add typed history portfolio trade and watchlist data APIs`, `3245acc Add price history and portfolio snapshot database support` |
| Supply/Supabase trading | `4bf5525 Explain demand-driven market pricing`, `2dbefb0 Use supply pricing in app market`, `f7817ca Add supply-driven club pricing`, `366092f Test Supabase trading and market integration`, `e794a21 Load private Supabase portfolios`, `cc36423 Execute club trades through Supabase RPC` |
| Tests/chart cleanup | `af1863c Add chart profile loading empty and error tests`, `b827830 Clean up profile chart test DOM between cases` |

Full list:
```text
1e936c5 Raise WSL valuation prices
b578a26 Add WSL roster data
de6aee8 Add Damallsvenskan market
1cad320 Rename club tickers and rebrand to Futfex
ba41904 new
4138200 Add wrangler config
adb7520 Test append-only protection on trades and ledger
f3930cd Add advanced glossary and InfoTips
a9bfd0b Add advanced club and portfolio details
3eaba7c Add advanced trade sizing and preview
94038f5 Add simple and advanced UI modes
4bf5525 Explain demand-driven market pricing
2dbefb0 Use supply pricing in app market
f7817ca Add supply-driven club pricing
0ec50f4 Add accessible share quantity stepper to trade sheet
b827830 Clean up profile chart test DOM between cases
af1863c Add chart profile loading empty and error tests
2529a1a Add optimistic watchlist stars to club cards
8647e12 Add profile portfolio performance activity and settings screen
9825003 Build club price chart ranges and history states
c2eb0af Add typed history portfolio trade and watchlist data APIs
3245acc Add price history and portfolio snapshot database support
366092f Test Supabase trading and market integration
e794a21 Load private Supabase portfolios
cc36423 Execute club trades through Supabase RPC
```

### 2. Swedish league file inventory

| File | Type | Purpose/status |
|---|---|---|
| `data/clubs_se_2027.csv` | CSV | 14 Swedish 2027 club records; complete tickers/stadium/status/finances/valuation columns; 3 club-revenue and 2 women-revenue/women-result nulls, 7 notes nulls. |
| `data/standings_se_2026.csv` | CSV | 14-row 2026 standings source; outcome is null for 8 of 14 clubs. IFE/IFKG appear as promoted in the 2027 club file and are not in this 2026 standings source. |
| `src/data/damallsvenskanData.ts` | Source | Builds 14 mock/in-memory Swedish clubs at 1m shares. Used in tests and app mock state. |
| `src/data/damallsvenskanData.test.ts` | Test | Confirms 14 clubs, 1m shares, ranked vs promoted anchors. Passes. |
| `supabase/migrations/20261202000002_damallsvenskan_market.sql` | Migration | Creates/updates Swedish league and 14 seeded rows, sets 1m float shares, computes initial/anchor prices and initial seed ticks. |
| `supabase/tests/damallsvenskan_market.sql` | SQL test | Checks migration behavior and WSL/Swedish market state. Passes directly with `psql`. |
| `src/screens/ClubNameRender.test.tsx` | Test | Tests Swedish standings/market/detail and provenance label. Passes. |
| `src/state/AppContext.test.tsx` | Test | Tests Swedish mock clubs and cross-league holdings. Passes. |
| `src/data/mockData.ts` | Source | Registers Damallsvenskan and combines it with NWSL/WSL clubs. |
| `src/screens/LeagueHomeScreen.tsx` | Source | League switcher and standings/market rendering. |
| `src/screens/HowToUseScreen.tsx` | Copy | Says NWSL and Damallsvenskan are available now. |
| `src/screens/ChooseLeagueScreen.tsx` | Source | League selection UI. |
| `src/screens/ClubDetailScreen.tsx` | Source | Swedish detail/stadium/valuation/provenance rendering. |
| `src/data/supabase.ts` | Source | Reads club/league/trading records from Supabase. |
| `src/data/glossary.ts` | Copy | Pricing/glossary rules. |
| `README.md` | Documentation | Swedish valuation and pricing documentation. |

WSL files are also relevant to the cross-league audit:

| File | Type | Purpose/status |
|---|---|---|
| `data/clubs_wsl_2027.csv` | CSV | 14 WSL club records, but `valuation_usd` is null for 10 of 14 and `valuation_method` for 2. |
| `src/data/wslData.ts` | Source | Builds 14 in-memory WSL clubs and adds a 1m-share price model/fallbacks. |
| `src/data/wslData.test.ts` | Test | Confirms 14 unique tickers and positive in-memory prices. Passes. |
| `src/screens/LeagueHomeScreen.tsx` | UI | WSL is browseable in mock mode. |
| `supabase/migrations/20261202000002_damallsvenskan_market.sql` | Migration | Does not insert WSL clubs. |
| `supabase/seed.sql` | Seed | Seeds NWSL only among currently seeded leagues; no WSL league/club rows. |

Looks unfinished or duplicated/unused:

- WSL has a CSV and TypeScript mock implementation plus test coverage, but no Supabase migration/seed rows. It cannot be traded through the database in the audited local stack.
- Swedish standings and club CSVs use overlapping club/name sources; the standings file includes 14 2026 clubs including Växjö/IK Uppsala, while the 2027 club file replaces some promoted clubs and uses tickers. This is intentional if the 2026-to-2027 replacement is complete, but it was not independently corroborated.
- `ClubNameRender.test.tsx` and `ClubNameRender.test.tsx` are not duplicated; no duplicate test file was found.
- `valuation_confidence` is left in the schema/seed for NWSL and Damallsvenskan, but the UI was searched and no grade label was found.
- `.git/COMMIT_EDITMSG` is not an application file and was not changed as part of this audit.

### 3. Migration list and pricing effects

Command: `find supabase/migrations -maxdepth 1 -type f -printf '%f\n' | sort`

All migrations:

| Migration | League/club/ticker | Share/position/pricing/tick effects |
|---|---|---|
| `20261122000001_schema.sql` | Creates leagues, clubs, profiles, wallets, holdings, trades, ledger and tick tables. | Creates `float_shares`, `initial_price`, `anchor_price`, `position_adj`, `price_ticks`, latest-price view and NWSL seed values. |
| `20261122000002_trading.sql` | Adds atomic trade execution by club ticker. | Creates `execute_trade`, `tick_prices`, and `prune_price_ticks`; adds tick functions and append-only trade/ledger protections. |
| `20261129000001_history.sql` | Adds club-ID FK history tables. | Adds daily candles, portfolio snapshots, rollup/snapshot/prune functions and `price_history`. |
| `20261201000001_supply_pricing.sql` | Adds/updates every club via holdings. | Adds `shares_held` and generated `base_anchor_price`, supply-depth anchor trigger, trade instant impact and 5% impact cap. |
| `20261202000001_rename_tickers.sql` | Renames `AC` to `LA` and `GTH` to `NYNJ` with FK cascade. | No direct share/price changes, but updates all referencing rows/tickers. |
| `20261202000002_damallsvenskan_market.sql` | Inserts Damallsvenskan league and 14 clubs; sets NWSL floats to 10m. | Adds 1m Swedish float shares, initial/anchor/position-adjusted values and 14 seed ticks. |

## Part B: Does it work

### 4. Local reset

Command and tail:
```text
npx supabase db reset
```

Real tail:
```text
Applying migration 20261122000001_schema.sql...
Applying migration 20261122000002_trading.sql...
Applying migration 20261129000001_history.sql...
Applying migration 20261201000001_supply_pricing.sql...
Applying migration 20261202000001_rename_tickers.sql...
Applying migration 20261202000002_damallsvenskan_market.sql...
Seeding data from supabase/seed.sql...
Restarting containers...
Finished supabase db reset on branch main.
```

PASS: reset recreated the database, applied every migration, and seeded.

### 5. Supabase tests

Files run directly in the local database with `docker exec ... psql ... -f`:

| File | Result | Key output |
|---|---|---|
| `supabase/tests/damallsvenskan_market.sql` | PASS | `DO` completed with no error. |
| `supabase/tests/history_and_snapshots.sql` | PASS | `snapshot idempotent within hour | 0`; `snapshot net worth formula | 0`; append-only rollup/snapshot/prune notices. |
| `supabase/tests/security_and_concurrency.sql` | PASS | `tick rows per club (expect 1) | 0`; `tick price bounds violations (expect 0) | 0`; `ROLLBACK`. |
| `supabase/tests/smoke.sql` | PASS | holding 6; reconciliation difference `0.0000`; oversell/insufficient-cash/direct-wallet/tick blockers emitted. |
| `supabase/tests/supply_pricing.sql` | PASS | `execute_trade` completed; `ROLLBACK`. |
| `supabase/tests/concurrency_a.sql`/`concurrency_b.sql` | PASS | Runner used both sessions: 0 deadlock errors. |

Concurrency runner key lines:
```text
=== deadlock check ===
deadlock errors: 0
wallet reconciliation differences (expect 0) | 0
trade count (expect 400) | 400
A holding qty | 200
B holding qty | 200
shares_held reconciliation after 400 concurrent buys (expect 0) | 0
```

An initial `npx supabase db test` attempt was not authoritative because that CLI invocation could not resolve the test container; every SQL file was rerun directly against the reset local PostgreSQL container and these are the reported results.

### 6. Application checks

| Command | Result | Evidence |
|---|---|---|
| `npm run typecheck` | PASS | Exit 0, no diagnostics. |
| `npm run lint` | PASS with warning | Exit 0; 1 warning: Fast refresh in `src/state/AppContext.tsx:627`; 0 errors. |
| `npm test` | PASS | 12 test files passed; 69 tests passed. |
| `npm run build` | PASS | 1579 modules transformed; production bundle built. |
| `npm run check:names` | PASS | `OK: none of 16 official names found in src/components, src/screens, src/App.tsx, index.html`. |
| `npm run check:names -- --strict` | FAIL | 216 official-name hits. The script reports `src/state/SupabaseIntegration.test.tsx` and `dist/assets/index-DCT2H8MK.js`, among others. |

Build excerpt:
```text
✓ 1579 modules transformed.
✓ built in 4.11s
```

Test excerpt:
```text
Test Files  12 passed (12)
Tests       69 passed (69)
```

### 7. Swedish club trade

The rollback test used HIF:

```text
id | anchor_price | shares_held
HIF | 13.281733 | 0
buy 10 -> new_market_price 12.665280
sell 4 -> new_market_price 12.655148
HIF | 13.297671 | 6
qty=6, avg_cost=12.652640
wallet ledger difference | 0.0000
ledger/trades count | 2 / 3
ticks_before | 432
ticks_after | 462
```

After `tick_prices()`:

```text
DAMALLSVENSKAN | 14 clubs | 14 clubs_with_tick
NWSL           | 16 clubs | 16 clubs_with_tick
```

The entire transaction was rolled back. The local stack was subsequently reset.

## Part C: Data completeness

### 8. Full local database club table

Query evidence: `npx supabase db reset` final clean state, then joined latest tick data.

Flag column is described in the table where relevant. `-` means no requested flag.

| League | Ticker | Display name | Valuation USD | Source | Float | Initial | Anchor | Base level | Rank | Position adj | Capacity | Stadium | Shares held | Latest | Flags |
|---|---|---|---:|---|---:|---:|---:|---:|---:|---:|---:|---|---:|---:|---|
| DAMALLSVENSKAN | BKH | BK Häcken FF | 17020000 | FutbolX valuation | 1000000 | 17.020000 | 18.041200 | 18.041200 | 1 | 0.06000 | NULL | yes | 0 | 17.020000 | Capacity null |
| DAMALLSVENSKAN | PIF | Piteå IF DFF | 6850000 | FutbolX valuation | 1000000 | 6.850000 | 6.691902 | 6.691902 | 10 | -0.02308 | NULL | yes | 0 | 6.850000 | Capacity null |
| DAMALLSVENSKAN | IFKN | IFK Norrköping | 1660000 | FutbolX valuation | 1000000 | 1.660000 | 1.606365 | 1.606365 | 11 | -0.03231 | NULL | yes | 0 | 1.660000 | Capacity null |
| DAMALLSVENSKAN | FCR | FC Rosengård | 15220000 | FutbolX valuation | 1000000 | 15.220000 | 14.587761 | 14.587761 | 12 | -0.04154 | NULL | yes | 0 | 15.220000 | Capacity null |
| DAMALLSVENSKAN | HIF | Hammarby Fotboll | 12640000 | FutbolX valuation | 1000000 | 12.640000 | 13.281733 | 13.281733 | 2 | 0.05077 | NULL | yes | 0 | 12.640000 | Capacity null |
| DAMALLSVENSKAN | MFF | Malmö FF | 2190000 | FutbolX valuation | 1000000 | 2.190000 | 2.280973 | 2.280973 | 3 | 0.04154 | NULL | yes | 0 | 2.190000 | Capacity null |
| DAMALLSVENSKAN | AIK | AIK Fotboll | 960000 | FutbolX valuation | 1000000 | 0.960000 | 0.991018 | 0.991018 | 4 | 0.03231 | NULL | yes | 0 | 0.960000 | Capacity null |
| DAMALLSVENSKAN | KDF | Kristianstads DFF | 5630000 | FutbolX valuation | 1000000 | 5.630000 | 5.759940 | 5.759940 | 5 | 0.02308 | NULL | yes | 0 | 5.630000 | Capacity null |
| DAMALLSVENSKAN | VIT | Vittsjö GIK | 4670000 | FutbolX valuation | 1000000 | 4.670000 | 4.734680 | 4.734680 | 6 | 0.01385 | NULL | yes | 0 | 4.670000 | Capacity null |
| DAMALLSVENSKAN | BPK | IF Brommapojkarna | 1720000 | FutbolX valuation | 1000000 | 1.720000 | 1.727946 | 1.727946 | 7 | 0.00462 | NULL | yes | 0 | 1.720000 | Capacity null |
| DAMALLSVENSKAN | DIF | Djurgårdens IF | 3660000 | FutbolX valuation | 1000000 | 3.660000 | 3.643091 | 3.643091 | 8 | -0.00462 | NULL | yes | 0 | 3.660000 | Capacity null |
| DAMALLSVENSKAN | ESK | Eskilstuna United DFF | 3150000 | FutbolX valuation | 1000000 | 3.150000 | 3.106373 | 3.106373 | 9 | -0.01385 | NULL | yes | 0 | 3.150000 | Capacity null |
| DAMALLSVENSKAN | IFE | IF Elfsborg | 1780000 | FutbolX valuation | 1000000 | 1.780000 | 1.780000 | 1.780000 | NULL | 0.00000 | NULL | yes | 0 | 1.780000 | Promoted/null rank; capacity null |
| DAMALLSVENSKAN | IFKG | IFK Göteborg | 8350000 | FutbolX valuation | 1000000 | 8.350000 | 8.350000 | 8.350000 | NULL | 0.00000 | NULL | yes | 0 | 8.350000 | Promoted/null rank; capacity null |
| NWSL | NYNJ | NJ/NY Gotham FC | 190000000 | Forbes 2026 | 10000000 | 19.000000 | 20.140000 | 20.140000 | 1 | 0.06000 | 25000 | yes | 0 | 19.000000 | - |
| NWSL | DEN | Denver Summit FC | 180000000 | FutbolX valuation | 10000000 | 18.000000 | 17.784000 | 17.784000 | 10 | -0.01200 | 12000 | yes | 0 | 18.000000 | - |
| NWSL | ORL | Orlando Pride | 150000000 | Forbes 2026 | 10000000 | 15.000000 | 14.700000 | 14.700000 | 11 | -0.02000 | 25500 | yes | 0 | 15.000000 | - |
| NWSL | HOU | Houston Dash | 146000000 | Forbes 2026 | 10000000 | 14.600000 | 14.191200 | 14.191200 | 12 | -0.02800 | 7000 | yes | 0 | 14.600000 | - |
| NWSL | BOS | Boston Legacy FC | 130000000 | FutbolX valuation | 10000000 | 13.000000 | 12.532000 | 12.532000 | 13 | -0.03600 | 20000 | yes | 0 | 13.000000 | - |
| NWSL | BAY | Bay FC | 230000000 | Forbes 2026 | 10000000 | 23.000000 | 21.988000 | 21.988000 | 14 | -0.04400 | 18000 | yes | 0 | 23.000000 | - |
| NWSL | LOU | Racing Louisville FC | 140000000 | Forbes 2026 | 10000000 | 14.000000 | 13.272000 | 13.272000 | 15 | -0.05200 | 11700 | yes | 0 | 14.000000 | - |
| NWSL | CHI | Chicago Stars FC | 144000000 | Forbes 2026 | 10000000 | 14.400000 | 13.536000 | 13.536000 | 16 | -0.06000 | 12023 | yes | 0 | 14.400000 | - |
| NWSL | SD | San Diego Wave FC | 225000000 | Forbes 2026 | 10000000 | 22.500000 | 23.670000 | 23.670000 | 2 | 0.05200 | 35000 | yes | 0 | 22.500000 | - |
| NWSL | WAS | Washington Spirit | 215000000 | Forbes 2026 | 10000000 | 21.500000 | 22.446000 | 22.446000 | 3 | 0.04400 | 20000 | yes | 0 | 21.500000 | - |
| NWSL | KC | Kansas City Current | 325000000 | Forbes 2026 | 10000000 | 32.500000 | 33.670000 | 33.670000 | 4 | 0.03600 | 11500 | yes | 0 | 32.500000 | - |
| NWSL | LA | Angel City FC | 340000000 | Forbes 2026 | 10000000 | 34.000000 | 34.952000 | 34.952000 | 5 | 0.02800 | 22000 | yes | 0 | 34.000000 | - |
| NWSL | POR | Portland Thorns FC | 205000000 | Forbes 2026 | 10000000 | 20.500000 | 20.910000 | 20.910000 | 6 | 0.02000 | 25218 | yes | 0 | 20.500000 | - |
| NWSL | UTA | Utah Royals | 142000000 | Forbes 2026 | 10000000 | 14.200000 | 14.370400 | 14.370400 | 7 | 0.01200 | 20213 | yes | 0 | 14.200000 | - |
| NWSL | SEA | Seattle Reign FC | 195000000 | Forbes 2026 | 10000000 | 19.500000 | 19.578000 | 19.578000 | 8 | 0.00400 | 10000 | yes | 0 | 19.500000 | - |
| NWSL | NC | North Carolina Courage | 155000000 | Forbes 2026 | 10000000 | 15.500000 | 15.438000 | 15.438000 | 9 | -0.00400 | 10000 | yes | 0 | 15.500000 | - |

WSL was not present in the local database. It was therefore not included as a database row in this table.

### 9. League and ticker checks

- NWSL: league row `club_count=16`, `season_label=2026`, actual seeded club count `16`.
- Damallsvenskan: league row `club_count=14`, `season_label=2027`, actual seeded club count `14`.
- WSL: no `public.leagues` row and no `public.clubs` rows in the reset database.
- All 30 seeded tickers match `^[A-Z0-9]{2,5}$`.
- Unique across leagues: 30 distinct IDs, no global duplicates.
- Ticker list:
  - NWSL: `NYNJ, SD, WAS, KC, LA, POR, UTA, SEA, NC, DEN, ORL, HOU, BOS, BAY, LOU, CHI`
  - Damallsvenskan: `BKH, HIF, MFF, AIK, KDF, VIT, BPK, DIF, ESK, PIF, IFKN, FCR, IFE, IFKG`
  - WSL mock/CSV: `FUL, BRD, BRM, LEI, LEY, HOL, CRW, AST, DAG, SHL, WAL, BOR, SUT, CHA`
- No current seeded ticker is derived from a club nickname or official-name string. `KC`, `LA`, `NYNJ`, and the Swedish abbreviations are compact league tickers. The owner should review the full list above.
- Position adjustment:
  - NWSL uses rank 1 `+0.06000` through rank 16 `-0.06000`, with 0.008 increments; it is scaled to 16 clubs.
  - Damallsvenskan ranks 1 through 12 use values from `+0.06000` to `-0.04154`, with IFE/IFKG null and `0.00000`; the 12 returning clubs are ranked and 2 promoted clubs intentionally have neutral anchors.
  - WSL in-memory logic is the source implementation, not a database implementation.
- Promoted clubs IFE and IFKG intentionally have null `final_rank` and neutral position adjustment `0.00000`, matching the test in `src/data/damallsvenskanData.test.ts:18-21`.

### 10. Price consistency

Real query:
```text
DAMALLSVENSKAN: 1000000 float_shares; min 0.960000; max 17.020000; 14/14 2dp-readable
NWSL:           10000000 float_shares; min 13.000000; max 34.000000; 16/16 2dp-readable
```

PASS:
- Every Damallsvenskan club: `initial_price = valuation_usd / 1,000,000`.
- Every NWSL club: `initial_price = valuation_usd / 10,000,000`.
- `float_shares` agrees with the seeded share count for every club.
- Latest price equals initial price after the clean reset.
- WSL mock: `SHARE_COUNT = 1,000,000` in `src/data/wslData.ts:4`; 14 sources are positive in mock tests. No WSL database share/float/price records exist to verify consistently.

Mismatch: none among the 30 local database clubs.

### 11. Data files

Command: Python CSV/JSON row/null scans plus SQL ticker comparison.

| File | Rows | Null counts | ID match |
|---|---:|---|---|
| `data/clubs_se_2027.csv` | 14 | club revenue 3; women revenue 2; women result 2; club equity 0; valuation 0; notes 7 | All 14 ticker IDs match seeded Damallsvenskan IDs |
| `data/standings_se_2026.csv` | 14 | outcome 8; all club/rank/performance columns 0 | Names/standings source; two promoted 2027 clubs are absent from this 2026 rank list |
| `data/clubs_wsl_2027.csv` | 14 | prior rank 3; prior points 3; revenue 3; wage 4; net result 5; valuation 10; valuation_method 2 | 14 WSL tickers do not match any local seeded ticker |
| `data/clubs_v2.csv` | 16 | no nulls | All 16 club IDs match NWSL seed |
| `data/market_brand_v2.csv` | 16 | no nulls | All 16 IDs match seed |
| `data/matches_v2.csv` | 40 | no nulls | Home club IDs match NWSL seed |
| `data/players_v2.csv` | 76 | no nulls | All IDs match NWSL seed |
| `data/stadium_commercial_v2.csv` | 16 | no nulls | All IDs match NWSL seed |
| `data/standings_v2.csv` | 48 | notes 33 | Club IDs match NWSL seed |
| `data/valuations_v2.csv` | 16 | published valuation/source 2; game estimate 14 | Club IDs match NWSL seed |
| `src/data/futbolx_data.json` | 16 | `game` 14, `instagram` 16, `tiktok` 16, `x` 16, `published` 2, `tvRank` 4, `capFull` 12 | NWSL JSON IDs match seed; JSON is not a Swedish or WSL seed |

AC/GTH search:
- No CSV row has ticker/club ID `AC` or `GTH`.
- `AC`/`GTH` remain only as migration rename-map/rename handling and historical source references, not as seeded club IDs.

### 12. Swedish character preservation

Database query found:
```text
BK Häcken FF / Nordic Wellness Arena
Djurgårdens IF / Stockholms Stadion
FC Rosengård / Malmö IP
IF Elfsborg / Borås Arena
IFK Göteborg / Gothenburg
IFK Norrköping / Norrköpings Idrottspark
Malmö FF / Mobill Stadion
Piteå IF DFF / LF Arena
Vittsjö GIK / Vittsjö IP
```

PASS: å, ä, ö survive in CSV-through-PostgreSQL text. The existing [Swedish detail render test](/workspaces/Futbolgirlx/src/screens/ClubNameRender.test.tsx:164) contains `Hammarby IP`, and its stadium assertion passes. It does not judge browser font/visual rendering.

## Part D: Product and brand

### 13. Brand

Brand name occurrences:

| Term | Evidence |
|---|---|
| `Futfex` | `src/config.ts:4`, `index.html:8-10`, `README.md:1`, `CONTEXT.md:1`, Landing/Splash/About/Disclaimer/BottomNav source. |
| `FutbolX` | Provenance label in `src/screens/ClubDetailScreen.tsx:229`, valuation modal, glossary tests, README. It is a valuation-source label, not the app brand. |
| `futbolgirlx` | No repository/source occurrence found. |
| `Futbolgirlx` | No repository/source occurrence found. |

Tagline from `index.html:8-9`:
```text
Futfex — the female football exchange.
Futfex — Female Football Exchange
```

The existing 69-test suite includes render tests for brand/Futfex and Swedish clubs. No browser visual screenshot or phone-browser check was performed.

Owner must check by eye:
- Futfex/wordmark on every main screen.
- Male/city/ticker labels and the absence of official club names.
- Tagline and Futfex footer.
- Dark/light contrast and mobile line wrapping.

### 14. Official names

Normal command:
```text
npm run check:names
```
Real excerpt: `OK: none of 16 official names found in src/components, src/screens, src/App.tsx, index.html`.

Strict command:
```text
npm run check:names -- --strict
```
Real excerpt: `FAIL: 216 official name(s) found`, including `src/state/SupabaseIntegration.test.tsx` and `dist/assets/index-DCT2H8MK.js`.

Gap: [check_no_official_names.py](/workspaces/Futbolgirlx/scripts/check_no_official_names.py:8) reads official terms only from `src/data/futbolx_data.json`, which contains NWSL records. Its strict coverage does not add Damallsvenskan or WSL names. The built-output scan found:

```text
terms_checked=181
built_output_hits=178
hit_files=dist/assets/index-DCT2H8MK.js
```

The 178 hits included official club, stadium, sponsor and player terms in the built JavaScript. This is verified evidence of build leakage, not a visual-appearance judgment.

### 15. Valuation grades

Search command: `rg -n 'valuation_confidence|valuationConfidence|confidence|High|Low' src supabase/seed.sql supabase/migrations --glob '*.{ts,tsx,sql}'`.

Real evidence:
- `src/screens/ClubDetailScreen.tsx:321-322` contains `24h high/low`, which are chart statistics, not valuation grades.
- README states provenance labels are source labels, not confidence grades.
- Migration/seed may set `valuation_confidence='High'`, but no visible UI rendering of that field was found.
- `FutbolX valuation` and `Forbes 2026` remain provenance labels, as intended.

### 16. League switching

Evidence:
- [ClubNameRender.test.tsx](/workspaces/Futbolgirlx/src/screens/ClubNameRender.test.tsx:129) renders NWSL, WSL, Liga MX F, DAMALLSV, and seven other choices.
- `ClubNameRender.test.tsx:136-156` checks all 14 Damallsvenskan clubs in standings and market tabs.
- `ClubNameRender.test.tsx:164-178` checks the HIF detail, Hammarby IP, share price and valuation provenance.
- [AppContext.test.tsx](/workspaces/Futbolgirlx/src/state/AppContext.test.tsx:162) trades HIF and LA and verifies holdings across leagues.
- Mock `mockData.ts` filters clubs strictly by `leagueId`.

PARTIAL: WSL detail/standings/market pages exist in mock source, but no WSL Supabase league, club or trade rows exist, so this is not a local end-to-end seeded league.

### 17. Glossary and copy

Implemented rules and evidence:

| Rule | Implementation | Copy |
|---|---|---|
| Valuation | `valuationUsd / float_shares` starting price | Glossary valuation text |
| Final regular-season position | `position_adj` and `base_anchor_price` | `league_position` says playoffs do not count |
| Shares held | Holdings trigger updates `shares_held` and demand anchor | `demand` and `float` glossary |
| Price impact | Buy/sell impact capped at 5% per trade | `price_impact` glossary |
| Spread | Execute trade uses configured spread | `spread_cost` advanced glossary |

Copy contradiction:
- [AboutScreen.tsx](/workspaces/Futbolgirlx/src/screens/AboutScreen.tsx:43) says the app is expanding to the WSL "soon," while `mockData.ts` marks WSL browseable and WSL mock data exists. The sentence is stale but does not affect pricing code.
- No contradiction was found for valuation, position, float, impact or spread wording.

## Part E: Safety

### 18. RLS and privileges

Command evidence:

```text
clubs, holdings, leagues, ledger, market_config, portfolio_snapshots,
price_candles_daily, price_ticks, profiles, trades, wallets,
watchlists
```

All 12 rows returned `relrowsecurity=true`.

Function privilege output:

| Function | anon | authenticated | service_role |
|---|---|---|---|
| `execute_trade` | no | yes | yes |
| `tick_prices` | no | no | yes |
| `rollup_daily_candles` | no | no | yes |
| `snapshot_portfolios` | no | no | yes |
| `prune_snapshots` | no | no | yes |
| `prune_price_ticks` | no | no | yes |
| `recompute_anchors` | no | no | yes |

Table grant evidence:
- `anon` has read-only club/league/price/market/view grants; no wallet/holding/trade/ledger grant.
- `authenticated` has SELECT on wallets, holdings, trades and ledger; no direct INSERT/UPDATE/DELETE wallet grant was exposed.
- The `smoke.sql` test reported `permission denied for table wallets` on direct update and `permission denied for function tick_prices` for authenticated.
- `trades_append_only` and `ledger_append_only` triggers block direct update/delete; the supply migration also provides append-only triggers and tests.

PASS for append-only and admin-function protections. Authenticated users do have intentional read grants on ledgers/holdings/trades/wallets, so "no grants" should be interpreted as no write grants for those mutable tables.

### 19. Secrets

Evidence:

```text
git check-ignore -v .env -> .gitignore:23:.env
git ls-files -- .env -> no tracked file
```

No exact JWT-like, Supabase secret-key or API-key value pattern was found in branch history.

Worktree exact-pattern locations without values:
- `.env:2`
- `supabase/.temp/start-secrets/supabase_edge_runtime_Futbolgirlx/env/docker.env:2-6`
- `dist/assets/index-DCT2H8MK.js:64` (one key-like build string)

The local `.env`, temp runtime environment and dist output are not print sources. `dist` and `supabase/.temp` were not tracked. No secret value is reproduced in this report.

### 20. Cron

Migration evidence:
- `supabase/migrations/20261122000002_trading.sql:108-109` has commented `cron.schedule` examples for tick and prune.
- `supabase/migrations/20261129000001_history.sql:212-218` has commented schedule examples for rollup, snapshot and prune.
- The local database returned `relation "cron.job" does not exist`, and no cron jobs were active.
- The rollup schedule before prune is therefore not scheduled locally. The repo comments specify rollup 5 minutes past the hour and prune at 03:15/03:20.

FAIL: cron is not installed/scheduled locally.

## Part F: Hosted database read-only verification SQL

Paste this only in the hosted Supabase SQL Editor. It is read-only.

```sql
-- 8 and 9: leagues, club counts, and the full club table
select l.id,
       l.club_count,
       l.season_label,
       count(c.id) as actual_club_count
from public.leagues l
left join public.clubs c on c.league_id = l.id
group by l.id, l.club_count, l.season_label
order by l.id;

select c.league_id,
       c.id as ticker,
       c.name,
       c.display_name,
       c.valuation_usd,
       c.valuation_source,
       c.float_shares,
       c.initial_price,
       c.anchor_price,
       c.base_anchor_price,
       c.final_rank,
       c.position_adj,
       c.capacity,
       (c.stadium is not null and btrim(c.stadium) <> '') as stadium_present,
       c.shares_held,
       lp.price as latest_price
from public.clubs c
left join public.latest_prices lp on lp.club_id = c.id
order by c.league_id, c.final_rank nulls last, c.name;

-- 9: ticker format and uniqueness
select c.id,
       c.league_id,
       c.id ~ '^[A-Z0-9]{2,5}$' as ticker_format_valid
from public.clubs c
order by c.league_id, c.id;

select id, count(*) as league_global_duplicate_count
from public.clubs
group by id
having count(*) > 1;

-- 10: share/price consistency and league extremes
select league_id,
       float_shares,
       count(*) as club_count,
       min(initial_price) as min_initial,
       max(initial_price) as max_initial,
       count(*) filter (
         where initial_price <> round(initial_price, 2)
       ) as not_two_decimal_exact
from public.clubs
group by league_id, float_shares
order by league_id;

select c.id,
       c.valuation_usd,
       c.float_shares,
       c.initial_price,
       round(c.valuation_usd::numeric / c.float_shares, 6) as expected_initial
from public.clubs c
where c.initial_price <> round(c.valuation_usd::numeric / c.float_shares, 6)
   or c.valuation_usd is null
   or c.float_shares is null
   or c.initial_price is null
   or c.initial_price <= 0;

-- 18: RLS on public tables
select c.relname as table_name,
       c.relrowsecurity as rls_enabled
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind = 'r'
order by c.relname;

-- 18: table privileges for anon/authenticated
select table_name, grantee, privilege_type
from information_schema.table_privileges
where table_schema = 'public'
  and grantee in ('anon', 'authenticated')
order by table_name, grantee, privilege_type;

-- 18: append-only triggers
select tg.tgname,
       c.relname as table_name,
       pg_get_triggerdef(tg.oid)
from pg_trigger tg
join pg_class c on c.oid = tg.tgrelid
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and tg.tgname in ('trades_append_only', 'ledger_append_only')
  and not tg.tgisinternal;

-- 18: function execute privileges
select p.proname,
       pg_get_function_identity_arguments(p.oid) as args,
       has_function_privilege('anon', p.oid, 'execute') as anon_exec,
       has_function_privilege('authenticated', p.oid, 'execute') as auth_exec,
       has_function_privilege('service_role', p.oid, 'execute') as service_exec
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in (
    'execute_trade',
    'tick_prices',
    'rollup_daily_candles',
    'snapshot_portfolios',
    'prune_snapshots',
    'prune_price_ticks',
    'recompute_anchors'
  )
order by p.proname;

-- 20: cron schedules
select jobname, schedule, active
from cron.job
order by jobname;

-- 20/hosted tick activity: ticks per club in last 10 minutes
select c.league_id,
       c.id,
       count(t.id) filter (
         where t.created_at >= now() - interval '10 minutes'
       ) as ticks_last_10_minutes
from public.clubs c
left join public.price_ticks t on t.club_id = c.id
group by c.league_id, c.id
order by c.league_id, c.id;

-- Migration application check: tables/functions/columns
select to_regclass('public.clubs') is not null as clubs_table_exists,
       to_regclass('public.trades') is not null as trades_table_exists,
       to_regclass('public.ledger') is not null as ledger_table_exists,
       to_regclass('public.price_ticks') is not null as price_ticks_table_exists,
       to_regclass('public.price_candles_daily') is not null as candles_table_exists,
       to_regclass('public.portfolio_snapshots') is not null as snapshots_table_exists,
       to_regclass('public.holdings') is not null as holdings_table_exists,
       to_regprocedure('public.execute_trade(text,text,bigint)') is not null as execute_trade_exists,
       to_regprocedure('public.tick_prices()') is not null as tick_prices_exists,
       to_regprocedure('public.rollup_daily_candles()') is not null as rollup_exists,
       to_regprocedure('public.snapshot_portfolios()') is not null as snapshot_exists,
       to_regprocedure('public.prune_snapshots()') is not null as prune_snapshots_exists,
       exists (
         select 1
         from information_schema.columns
         where table_schema='public'
           and table_name='clubs'
           and column_name='shares_held'
       ) as shares_held_exists,
       exists (
         select 1
         from information_schema.columns
         where table_schema='public'
           and table_name='clubs'
           and column_name='base_anchor_price'
       ) as base_anchor_price_exists,
       exists (
         select 1
         from information_schema.columns
         where table_schema='public'
           and table_name='clubs'
           and column_name='float_shares'
       ) as float_shares_exists,
       exists (
         select 1
         from information_schema.columns
         where table_schema='public'
           and table_name='clubs'
           and column_name='position_adj'
       ) as position_adj_exists;
```

## Findings

### CRITICAL

**1. Official club/stadium/player names are built into the application bundle.**

- Evidence:
  - `npm run check:names -- --strict` failed with 216 official-name hits.
  - The strict scanner cannot cover Swedish or WSL names because it reads only `src/data/futbolx_data.json`; see `scripts/check_no_official_names.py:8`.
  - A separate built-output scan found 178 official terms across 181 checked terms and reported `dist/assets/index-DCT2H8MK.js`.
- Suggested fix: hide official names consistently in all WSL, Damallsvenskan and NWSL source data/UI paths, rebuild, and add Swedish/WSL names to the scanner's source set.

### HIGH

**2. WSL exists only as mock/CSV data and is absent from the local Supabase database.**

- File/line evidence:
  - `supabase/migrations/20261202000002_damallsvenskan_market.sql:14-100` inserts only Damallsvenskan.
  - `supabase/seed.sql` does not seed a WSL league or clubs.
  - `src/data/wslData.ts:42-44` adds WSL mock clubs.
- Evidence: local reset showed only `DAMALLSVENSKAN` and `NWSL` league rows; actual club counts were 14 and 16.
- Suggested fix: add and test a WSL migration/seed or explicitly remove WSL from browseable/tradable UI until database-backed parity exists.

**3. Cron scheduling is not active locally.**

- File/line evidence:
  - `supabase/migrations/20261122000002_trading.sql:108-109`
  - `supabase/migrations/20261129000001_history.sql:212-218`
- Evidence: the schedules are commented examples; `cron.job` does not exist locally.
- Suggested fix: schedule tick, rollup, snapshot and prune jobs on hosted Supabase and ensure rollup runs before nightly prune.

**4. App and scanner brand/official-name controls are incomplete.**

- File/line evidence:
  - `src/config.ts:14` has `HIDE_OFFICIAL_CLUB_NAMES = true`.
  - `scripts/check_no_official_names.py:8` reads NWSL-only private JSON terms.
- Evidence: normal check passed; strict built-output check found official names; Swedish/WSL coverage is missing.
- Suggested fix: centralize official-name data sources and make strict build scanning cover every active league.

### MEDIUM

**5. Every Damallsvenskan club has null capacity.**

- File/line evidence:
  - `supabase/migrations/20261202000002_damallsvenskan_market.sql:84-94`
- Evidence: all 14 seeded Swedish rows have `capacity=null`; the UI or owner may expect attendance/capacity detail.
- Suggested fix: add a verified capacity for every club or mark capacity explicitly unavailable in UI instead of leaving a null.

**6. The About screen describes WSL as upcoming.**

- File/line evidence:
  - `src/screens/AboutScreen.tsx:43`
  - `src/data/mockData.ts:8-10`
- Evidence: WSL is browseable as mock data, while About copy says it is forthcoming.
- Suggested fix: update the copy to describe WSL accurately or remove it from browseable mock mode.

**7. Swedish/WSL CSV and standings sources use mixed levels of provenance.**

- File/line evidence:
  - `data/clubs_se_2027.csv`
  - `data/standings_se_2026.csv`
  - `data/clubs_wsl_2027.csv`
- Evidence: Swedish revenue/notes and WSL valuation fields contain nulls; standings and club files use names/tickers differently.
- Suggested fix: add one canonical club-ID/ticker map and explicitly label or suppress unavailable fields.

### LOW

**8. Lint warning remains.**

- File/line evidence:
  - `src/state/AppContext.tsx:627`
- Evidence: `react-refresh/only-export-components` warning, no errors.
- Suggested fix: split shared exports from the React Fast Refresh module if lint cleanliness is a release requirement.

**9. Built bundle is not official-name clean.**

- File/line evidence:
  - `dist/assets/index-DCT2H8MK.js`
- Evidence: official terms survive the build despite normal source-only name check.
- Suggested fix: rebuild and rescan after official-name hiding.

## Files inventory table

| File | Status | Purpose |
|---|---|---|
| `data/clubs_se_2027.csv` | Added in Swedish commit | Swedish 2027 club/valuation/stadium source |
| `data/standings_se_2026.csv` | Added in Swedish commit | Swedish 2026 standings source |
| `data/clubs_wsl_2027.csv` | Added/modified | WSL 2027 club source |
| `src/data/damallsvenskanData.ts` | Added | Swedish in-memory club data |
| `src/data/damallsvenskanData.test.ts` | Added | Swedish data tests |
| `src/data/wslData.ts` | Added/modified | WSL in-memory club data |
| `src/data/wslData.test.ts` | Added/modified | WSL data tests |
| `src/data/mockData.ts` | Modified | Combined mock leagues/clubs |
| `supabase/migrations/20261202000002_damallsvenskan_market.sql` | Added | Swedish local seed |
| `supabase/tests/damallsvenskan_market.sql` | Added | Swedish migration test |
| `supabase/seed.sql` | Modified | NWSL/Swedish seed data |
| `supabase/migrations/20261202000001_rename_tickers.sql` | Added | AC/GTH rename migration |
| `src/state/AppContext.tsx` | Modified | League, ticker and cross-league app state |
| `src/screens/LeagueHomeScreen.tsx` | Modified | League standings/market switch |
| `src/screens/ClubDetailScreen.tsx` | Modified | Club detail/valuation rendering |
| `src/screens/ClubNameRender.test.tsx` | Modified | Official-name and Swedish rendering tests |
| `src/screens/HowToUseScreen.tsx` | Modified | Pricing/how-to copy |
| `src/data/glossary.ts` | Modified | Valuation, float, position and impact copy |
| `README.md` | Modified | Swedish and brand documentation |
| `CONTEXT.md` | Modified | Futfex project context |
| `index.html` | Modified | Futfex brand metadata |

## Manual owner checklist for phone browser

- [ ] Futfex is visibly displayed on splash, landing, league home, club detail, portfolio, profile and about/disclaimer screens.
- [ ] The Futfex tagline reads correctly and the footer is not clipped.
- [ ] Each club card shows ticker plus city label.
- [ ] No official club name is visible.
- [ ] No official stadium, sponsor or player name is visible.
- [ ] Swedish city/stadium text renders å, ä, ö correctly.
- [ ] A Swedish club buy works and the holding appears.
- [ ] A Swedish club sell works and the cash/holding reconcile.
- [ ] Chart ranges 1D, 1W, 1M, 3M and ALL render and update.
- [ ] Dark mode has sufficient contrast on all main screens.
- [ ] NWSL and Damallsvenskan switch correctly.
- [ ] Switching leagues never shows another league's standings or clubs.
- [ ] WSL is not described or treated as tradable until its database/seed parity is confirmed.

## What is not done yet

- The hosted Supabase project was not accessed or changed.
- Visual appearance on an actual phone browser was not judged.
- WSL has no hosted/local database league or club seed.
- The WSL and Swedish name sets are not fully covered by the official-name scanner.
- Cron schedules are documented examples only, not active local jobs.
- Swedish club capacities remain null.
- WSL, Swedish and NWSL official-name leakage in the built bundle remains to be removed.
- Stale About copy says WSL is upcoming while the mock UI makes it browseable.
