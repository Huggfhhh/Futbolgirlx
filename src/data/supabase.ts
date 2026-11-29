import { MOCK_CLUBS_BY_ID } from './mockData';
import { getSupabaseClient } from '../lib/supabase';
import type { Club, Holding, Portfolio, PricePoint, TradeRecord } from '../types';

const CLUB_COLUMNS = 'id,league_id,display_name,city,capacity,founded,first_season,valuation_usd,valuation_confidence,float_shares,initial_price,anchor_price,final_rank,data';

interface SupabaseClubRow {
  id: string;
  league_id: string;
  display_name: string;
  city: string | null;
  capacity: number | null;
  founded: number | null;
  first_season: number | null;
  valuation_usd: number;
  valuation_confidence: string;
  float_shares: number;
  initial_price: number;
  anchor_price: number;
  final_rank: number | null;
  data: Record<string, unknown>;
}

interface LatestPriceRow {
  club_id: string;
  price: number;
  created_at: string;
}

export async function fetchClubsWithLatestPrices(): Promise<Club[]> {
  const supabase = getSupabaseClient();
  const [{ data: clubRows, error: clubsError }, { data: priceRows, error: pricesError }] = await Promise.all([
    supabase.from('clubs').select(CLUB_COLUMNS),
    supabase.from('latest_prices').select('club_id,price,created_at'),
  ]);
  if (clubsError) throw clubsError;
  if (pricesError) throw pricesError;

  const prices = new Map(
    ((priceRows ?? []) as LatestPriceRow[]).map((row) => [row.club_id, row]),
  );
  return ((clubRows ?? []) as SupabaseClubRow[]).map((row) => {
    const base = MOCK_CLUBS_BY_ID[row.id];
    const latest = prices.get(row.id);
    const price = Number(latest?.price ?? row.initial_price);
    const history: PricePoint[] = base?.priceHistory.slice(-29) ?? [];
    history.push({ t: latest ? Date.parse(latest.created_at) : Date.now(), p: price });

    return {
      ...base,
      kind: 'club',
      id: row.id,
      name: row.id,
      displayName: row.display_name,
      shortName: row.id,
      abbr: row.id,
      leagueId: row.league_id.toLowerCase() as Club['leagueId'],
      city: row.city ?? base?.city ?? 'n/a',
      stadium: base?.stadium ?? 'n/a',
      stadiumCapacity: row.capacity,
      stadiumAddress: base?.stadiumAddress ?? row.city ?? 'n/a',
      sponsor: base?.sponsor ?? 'n/a',
      foundedYear: row.founded,
      avgAttendance: base?.avgAttendance ?? null,
      statusNote: base?.statusNote ?? null,
      basePrice: Number(row.initial_price),
      initialPrice: Number(row.initial_price),
      anchorPrice: Number(row.anchor_price),
      currentPrice: price,
      totalShares: Number(row.float_shares),
      sharesAvailable: Number(row.float_shares),
      performanceScore: base?.performanceScore ?? 0.5,
      priceHistory: history,
      buzz: base?.buzz ?? 50,
      played: base?.played ?? 0,
      wins: base?.wins ?? 0,
      draws: base?.draws ?? 0,
      losses: base?.losses ?? 0,
      goalsFor: base?.goalsFor ?? 0,
      goalsAgainst: base?.goalsAgainst ?? 0,
      points: base?.points ?? 0,
      fixtures: base?.fixtures ?? [],
      keyPlayers: base?.keyPlayers ?? [],
      valuationUsd: Number(row.valuation_usd),
      valuationConfidence: row.valuation_confidence,
      firstSeason: row.first_season,
      finalRank: row.final_rank,
      data: row.data,
    };
  });
}

export async function fetchLatestPrices(): Promise<LatestPriceRow[]> {
  const { data, error } = await getSupabaseClient()
    .from('latest_prices')
    .select('club_id,price,created_at');
  if (error) throw error;
  return (data ?? []) as LatestPriceRow[];
}

export async function fetchMarketSpread(): Promise<number> {
  const { data, error } = await getSupabaseClient()
    .from('market_config')
    .select('value')
    .eq('key', 'spread')
    .single();
  if (error) throw error;
  const spread = Number(data?.value);
  if (!Number.isFinite(spread) || spread < 0) throw new Error('Market spread configuration is invalid.');
  return spread;
}

export async function fetchUserPortfolio(): Promise<{ portfolio: Portfolio; trades: TradeRecord[] }> {
  const supabase = getSupabaseClient();
  const [walletResult, holdingsResult, tradesResult] = await Promise.all([
    supabase.from('wallets').select('cash').maybeSingle(),
    supabase.from('holdings').select('club_id,qty,avg_cost'),
    supabase.from('trades').select('id,club_id,side,qty,price,total,created_at').order('created_at', { ascending: false }).limit(20),
  ]);
  if (walletResult.error) throw walletResult.error;
  if (holdingsResult.error) throw holdingsResult.error;
  if (tradesResult.error) throw tradesResult.error;
  if (!walletResult.data) throw new Error('Your wallet could not be found.');

  const holdings: Holding[] = (holdingsResult.data ?? []).map((row: { club_id: string; qty: number; avg_cost: number }) => ({
    kind: 'club',
    refId: row.club_id,
    shares: Number(row.qty),
    avgBuyPrice: Number(row.avg_cost),
  }));
  const trades: TradeRecord[] = (tradesResult.data ?? []).map((row: {
    id: number;
    club_id: string;
    side: 'buy' | 'sell';
    qty: number;
    price: number;
    total: number;
    created_at: string;
  }) => ({
    ...row,
    id: Number(row.id),
    qty: Number(row.qty),
    price: Number(row.price),
    total: Number(row.total),
  }));

  return {
    portfolio: { cash: Number(walletResult.data.cash), holdings },
    trades,
  };
}
