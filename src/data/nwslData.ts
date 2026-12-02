import rawData from './futbolx_data.json';
import type { Club, KeyPlayer, Player, PricePoint } from '../types';

interface RawSeason {
  s: number;
  played: number;
  w: number;
  d: number;
  l: number;
  gf: number;
  ga: number;
  pts: number;
  rank: number;
  po: string;
}

interface RawPlayer {
  name: string;
  pos: string;
  nat: string;
  note: string;
}

interface RawClub {
  id: string;
  name: string;
  city: string;
  stadium: string;
  cap: number | null;
  founded: number | null;
  att: number | null;
  shirt: string;
  price: number;
  floatShares: number;
  seasons: RawSeason[];
  statusNote: string | null;
  capFull: number | null;
  players: RawPlayer[];
}

const data = rawData as unknown as { clubs: RawClub[] };

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function makeHistory(basePrice: number, seed: number): PricePoint[] {
  const out: PricePoint[] = [];
  let price = basePrice;
  const now = Date.now();
  for (let i = 29; i >= 0; i--) {
    const wave = Math.sin(seed * 0.7 + (30 - i) * 0.55);
    price = basePrice * (1 + wave * 0.025);
    out.push({ t: now - i * 24 * 60 * 60 * 1000, p: round2(price) });
  }
  out[out.length - 1].p = round2(basePrice);
  return out;
}

const DISPLAY_NAMES: Record<string, string> = {
  LA: 'Los Angeles',
  BAY: 'Bay Area',
  BOS: 'Greater Boston',
  CHI: 'Chicago',
  DEN: 'Denver',
  NYNJ: 'New York / New Jersey',
  HOU: 'Houston',
  KC: 'Kansas City',
  NC: 'North Carolina',
  ORL: 'Orlando',
  POR: 'Portland',
  LOU: 'Louisville',
  SD: 'San Diego',
  SEA: 'Seattle',
  UTA: 'Utah',
  WAS: 'Washington',
};

export const NWSL_CLUBS: Club[] = data.clubs.map((raw, index) => {
  const latest = raw.seasons[raw.seasons.length - 1];
  const performanceScore = latest
    ? Math.max(0, Math.min(1, latest.pts / 65))
    : 0.5;
  const keyPlayers: KeyPlayer[] = raw.players.map((player, playerIndex) => ({
    id: `${raw.id}-p${playerIndex}`,
    name: player.name,
    position: player.pos,
    number: playerIndex + 1,
    rating: 0,
  }));

  return {
    kind: 'club',
    id: raw.id,
    name: raw.name,
    displayName: DISPLAY_NAMES[raw.id] || raw.id,
    shortName: raw.id,
    abbr: raw.id,
    leagueId: 'nwsl',
    city: raw.city || 'n/a',
    stadium: raw.stadium || 'n/a',
    stadiumCapacity: raw.cap,
    stadiumAddress: raw.city || 'n/a',
    sponsor: raw.shirt || 'n/a',
    foundedYear: raw.founded,
    avgAttendance: raw.att,
    statusNote: raw.statusNote,
    brandColor: '#ec4899',
    brandColor2: '#7c3aed',
    basePrice: raw.price,
    initialPrice: raw.price,
    anchorPrice: round2(raw.price * (1 + 0.06 * (8.5 - (latest?.rank ?? 8.5)) / 7.5)),
    currentPrice: raw.price,
    totalShares: raw.floatShares,
    sharesAvailable: raw.floatShares,
    performanceScore,
    priceHistory: makeHistory(raw.price, index + 1),
    buzz: 50,
    played: latest?.played ?? 0,
    wins: latest?.w ?? 0,
    draws: latest?.d ?? 0,
    losses: latest?.l ?? 0,
    goalsFor: latest?.gf ?? 0,
    goalsAgainst: latest?.ga ?? 0,
    points: latest?.pts ?? 0,
    fixtures: [],
    keyPlayers,
  };
});

export const NWSL_CLUBS_BY_ID: Record<string, Club> = Object.fromEntries(
  NWSL_CLUBS.map((club) => [club.id, club]),
);

export const NWSL_PLAYERS: Player[] = data.clubs.flatMap((raw) =>
  raw.players.map((player, index) => ({
    kind: 'player',
    id: `${raw.id}-p${index}`,
    clubId: raw.id,
    name: player.name,
    shortName: player.name,
    abbr: player.name.split(/\s+/).map((word) => word[0]).join('').slice(0, 2).toUpperCase(),
    brandColor: '#ec4899',
    brandColor2: '#7c3aed',
    basePrice: 1,
    initialPrice: 1,
    anchorPrice: 1,
    currentPrice: 1,
    totalShares: 100000,
    sharesAvailable: 100000,
    performanceScore: 0.5,
    priceHistory: [{ t: Date.now(), p: 1 }],
    buzz: 50,
    position: player.pos,
    number: index + 1,
    age: 0,
    nationality: player.nat,
    season: '2026',
    goals: 0,
    assists: 0,
    minutes: 0,
    appearances: raw.seasons[raw.seasons.length - 1]?.played ?? 0,
  })),
);

export const NWSL_PLAYERS_BY_ID: Record<string, Player> = Object.fromEntries(
  NWSL_PLAYERS.map((player) => [player.id, player]),
);
