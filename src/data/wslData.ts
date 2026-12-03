import type { Club } from '../types';

const SHARE_COUNT = 10_000_000;
const USD_PER_GBP = 1.28;
const REVENUE_VALUATION_MULTIPLE = 5;
const RANK_ADJUSTMENT = 0.06;
const ENTRY_FLOOR_USD: Record<number, number> = {
  8: 45_000_000,
  9: 40_000_000,
  14: 30_000_000,
};

interface WslClubSource {
  id: string;
  name: string;
  city: string;
  stadium: string;
  stadiumCapacity: number;
  stadiumOwner: string;
  stadiumStatus: 'owned' | 'leased';
  sharedWith: string;
  ownershipStructure: string;
  menClubLink: string;
  minorityInvestors: string;
  rank: number | null;
  points: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  priorRank: number | null;
  priorPoints: number | null;
  titles: number;
  promoted: boolean;
  revenueGbp: number | null;
  wageBillGbp: number | null;
  netResultGbp: number | null;
  valuationUsd: number | null;
  valuationMethod: string;
  notes: string;
}

const clubs: WslClubSource[] = [
  { id:'FUL', name:'Chelsea', city:'London (Fulham)', stadium:'Stamford Bridge', stadiumCapacity:40044, stadiumOwner:'Chelsea Pitch Owners / BlueCo', stadiumStatus:'owned', sharedWith:"Chelsea men's team", ownershipStructure:'Limited Company', menClubLink:"runs Chelsea men's team", minorityInvestors:'Alexis Ohanian bought 10% in May 2025', rank:1, points:27, wins:8, draws:3, losses:0, goalsFor:24, goalsAgainst:0, priorRank:3, priorPoints:49, titles:8, promoted:false, revenueGbp:21_310_000, wageBillGbp:14_520_000, netResultGbp:-17_100_000, valuationUsd:256_000_000, valuationMethod:'Published minority-stake valuation: £200m for 100%, converted at £1 = $1.28', notes:'Moved league games to Stamford Bridge; Kingsmeadow purchased for £12.08m.' },
  { id:'BRD', name:'Manchester City', city:'Manchester (Bradford)', stadium:'Joie Stadium', stadiumCapacity:7000, stadiumOwner:'City Football Group', stadiumStatus:'owned', sharedWith:'Elite Development Squad / academy', ownershipStructure:'Limited Company', menClubLink:"runs Manchester City's men's team", minorityInvestors:'Integrated subsidiary', rank:2, points:25, wins:8, draws:1, losses:2, goalsFor:14, goalsAgainst:0, priorRank:1, priorPoints:55, titles:2, promoted:false, revenueGbp:10_620_000, wageBillGbp:8_490_000, netResultGbp:-2_830_000, valuationUsd:null, valuationMethod:'5x disclosed 2024–25 standalone revenue; valuation not yet published', notes:'Purpose-built senior venue.' },
  { id:'BRM', name:'London City Lionesses', city:'London (Bromley)', stadium:'Hayes Lane', stadiumCapacity:5000, stadiumOwner:'Bromley FC', stadiumStatus:'leased', sharedWith:"Bromley men's team", ownershipStructure:'Limited Company', menClubLink:'Independent — no men’s club', minorityInvestors:'Michele Kang / Kynisca', rank:3, points:23, wins:7, draws:2, losses:2, goalsFor:17, goalsAgainst:0, priorRank:6, priorPoints:27, titles:0, promoted:true, revenueGbp:902_000, wageBillGbp:null, netResultGbp:-10_600_000, valuationUsd:null, valuationMethod:'5x disclosed WSL 2 revenue; valuation not yet published', notes:'Promoted for 2026–27.' },
  { id:'LEI', name:'Manchester United', city:'Leigh / Manchester', stadium:'Progress With Unity Stadium', stadiumCapacity:12000, stadiumOwner:'Wigan Metropolitan Borough Council', stadiumStatus:'leased', sharedWith:'Leigh Leopards and Manchester United reserves', ownershipStructure:'Public Limited Company', menClubLink:"runs Manchester United men's team", minorityInvestors:'Integrated subsidiary', rank:4, points:21, wins:6, draws:3, losses:2, goalsFor:2, goalsAgainst:0, priorRank:4, priorPoints:43, titles:0, promoted:false, revenueGbp:10_740_000, wageBillGbp:5_880_000, netResultGbp:397_000, valuationUsd:null, valuationMethod:'5x disclosed 2024–25 standalone revenue; valuation not yet published', notes:'' },
  { id:'LEY', name:'Tottenham Hotspur', city:'London (Leyton / Tottenham)', stadium:'Brisbane Road', stadiumCapacity:9271, stadiumOwner:'Leyton Orient FC', stadiumStatus:'leased', sharedWith:"Leyton Orient men's team", ownershipStructure:'Limited Company', menClubLink:"runs Tottenham Hotspur men's team", minorityInvestors:'Integrated subsidiary', rank:5, points:20, wins:6, draws:2, losses:3, goalsFor:9, goalsAgainst:0, priorRank:5, priorPoints:36, titles:0, promoted:false, revenueGbp:4_410_000, wageBillGbp:4_300_000, netResultGbp:-2_830_000, valuationUsd:null, valuationMethod:'5x disclosed 2024–25 standalone revenue; valuation not yet published', notes:'' },
  { id:'HOL', name:'Arsenal', city:'London (Holloway)', stadium:'Emirates Stadium', stadiumCapacity:60704, stadiumOwner:'Arsenal Holdings Ltd', stadiumStatus:'owned', sharedWith:"Arsenal men's team", ownershipStructure:'Limited Company', menClubLink:"runs Arsenal men's team", minorityInvestors:'Integrated subsidiary', rank:6, points:15, wins:3, draws:6, losses:2, goalsFor:0, goalsAgainst:0, priorRank:2, priorPoints:51, titles:3, promoted:false, revenueGbp:21_540_000, wageBillGbp:11_320_000, netResultGbp:22_000, valuationUsd:null, valuationMethod:'5x disclosed 2024–25 standalone revenue; valuation not yet published', notes:'' },
  { id:'CRW', name:'Brighton & Hove Albion', city:'Crawley', stadium:'Broadfield Stadium', stadiumCapacity:6134, stadiumOwner:'Crawley Borough Council / Crawley Town FC', stadiumStatus:'leased', sharedWith:"Crawley Town men's team", ownershipStructure:'Limited Company', menClubLink:"runs Brighton men's team", minorityInvestors:'Tony Bloom funding', rank:7, points:14, wins:4, draws:2, losses:5, goalsFor:1, goalsAgainst:0, priorRank:7, priorPoints:26, titles:0, promoted:false, revenueGbp:1_340_000, wageBillGbp:5_000_000, netResultGbp:-7_290_000, valuationUsd:null, valuationMethod:'5x disclosed 2024–25 standalone revenue; valuation not yet published', notes:'' },
  { id:'AST', name:'Aston Villa', city:'Birmingham (Aston)', stadium:'Villa Park', stadiumCapacity:42640, stadiumOwner:'V Sports', stadiumStatus:'owned', sharedWith:"Aston Villa men's team", ownershipStructure:'Limited Company', menClubLink:"runs Aston Villa men's team", minorityInvestors:'Marc Zahr minority investment', rank:8, points:14, wins:3, draws:5, losses:3, goalsFor:-5, goalsAgainst:0, priorRank:9, priorPoints:20, titles:0, promoted:false, revenueGbp:null, wageBillGbp:7_650_000, netResultGbp:null, valuationUsd:null, valuationMethod:'No standalone valuation or revenue disclosed', notes:'Revenue is consolidated in the group accounts.' },
  { id:'DAG', name:'West Ham United', city:'London (Dagenham)', stadium:'Victoria Road', stadiumCapacity:6078, stadiumOwner:'Dagenham & Redbridge FC', stadiumStatus:'leased', sharedWith:"Dagenham & Redbridge men's team", ownershipStructure:'Limited Company', menClubLink:"runs West Ham men's team", minorityInvestors:'Monarch Collective discussions', rank:9, points:13, wins:4, draws:1, losses:6, goalsFor:-8, goalsAgainst:0, priorRank:10, priorPoints:19, titles:0, promoted:false, revenueGbp:null, wageBillGbp:null, netResultGbp:null, valuationUsd:null, valuationMethod:'Companies House parent exemption; no standalone valuation or revenue disclosed', notes:'' },
  { id:'SHL', name:'Liverpool', city:'St Helens', stadium:'BrewDog Stadium', stadiumCapacity:18000, stadiumOwner:'St Helens R.F.C.', stadiumStatus:'leased', sharedWith:"St Helens men's and women's rugby league", ownershipStructure:'Limited Company', menClubLink:"runs Liverpool men's team", minorityInvestors:'Integrated subsidiary', rank:10, points:12, wins:3, draws:3, losses:5, goalsFor:1, goalsAgainst:0, priorRank:11, priorPoints:17, titles:2, promoted:false, revenueGbp:6_130_000, wageBillGbp:3_120_000, netResultGbp:168_000, valuationUsd:null, valuationMethod:'5x disclosed 2024–25 standalone revenue; valuation not yet published', notes:'' },
  { id:'WAL', name:'Everton', city:'Liverpool (Walton)', stadium:'Goodison Park', stadiumCapacity:39414, stadiumOwner:'The Friedkin Group', stadiumStatus:'owned', sharedWith:'Dedicated senior home', ownershipStructure:'Limited Company', menClubLink:"runs Everton men's team", minorityInvestors:'Integrated subsidiary', rank:11, points:12, wins:3, draws:3, losses:5, goalsFor:-3, goalsAgainst:0, priorRank:8, priorPoints:23, titles:0, promoted:false, revenueGbp:2_930_000, wageBillGbp:2_870_000, netResultGbp:-1_280_000, valuationUsd:null, valuationMethod:'5x disclosed 2024–25 standalone revenue; valuation not yet published', notes:'Permanent Goodison Park move.' },
  { id:'BOR', name:'Birmingham City', city:'Birmingham (Bordesley)', stadium:"St Andrew's @ Knighthead Park", stadiumCapacity:29902, stadiumOwner:'Shelby Companies Ltd', stadiumStatus:'owned', sharedWith:"Birmingham City men's team", ownershipStructure:'Limited Company', menClubLink:"runs Birmingham City men's team", minorityInvestors:'Karen Carney and Kim Clijsters', rank:12, points:6, wins:1, draws:3, losses:7, goalsFor:-12, goalsAgainst:0, priorRank:null, priorPoints:null, titles:0, promoted:true, revenueGbp:6_100_000, wageBillGbp:2_470_000, netResultGbp:141_000, valuationUsd:null, valuationMethod:'5x disclosed WSL 2 revenue; valuation not yet published', notes:'2025–26 WSL 2 champions.' },
  { id:'SUT', name:'Crystal Palace', city:'London (Sutton)', stadium:'360 Engage Stadium', stadiumCapacity:7032, stadiumOwner:'Sutton United FC', stadiumStatus:'leased', sharedWith:"Sutton United men's team", ownershipStructure:'Limited Company', menClubLink:"runs Crystal Palace men's team", minorityInvestors:'Integrated subsidiary', rank:13, points:6, wins:2, draws:3, losses:6, goalsFor:-15, goalsAgainst:0, priorRank:null, priorPoints:null, titles:0, promoted:true, revenueGbp:1_320_000, wageBillGbp:null, netResultGbp:-1_990_000, valuationUsd:null, valuationMethod:'5x disclosed 2024–25 standalone revenue; valuation not yet published', notes:'2025–26 WSL 2 runners-up.' },
  { id:'CHA', name:'Charlton Athletic', city:'London (Charlton)', stadium:'The Valley', stadiumCapacity:27111, stadiumOwner:'Global Football Partners', stadiumStatus:'owned', sharedWith:"Charlton Athletic men's team", ownershipStructure:'Limited Company', menClubLink:"runs Charlton Athletic men's team", minorityInvestors:'Integrated subsidiary', rank:14, points:1, wins:0, draws:1, losses:10, goalsFor:-25, goalsAgainst:0, priorRank:null, priorPoints:null, titles:0, promoted:true, revenueGbp:null, wageBillGbp:null, netResultGbp:null, valuationUsd:null, valuationMethod:'No disclosed 2024–25 financial filing or valuation', notes:'2025–26 WSL 2 play-off winners.' },
];

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function round6(value: number): number {
  return Math.round(value * 1_000_000) / 1_000_000;
}

function revenueValuation(revenueGbp: number): number {
  return Math.round(revenueGbp * REVENUE_VALUATION_MULTIPLE * USD_PER_GBP);
}

function positionAdjustment(rank: number | null): number {
  if (rank === null) return 0;
  return Math.round((RANK_ADJUSTMENT * (13 - (rank - 1) * 2)) / 13 * 100_000) / 100_000;
}

export const WSL_CLUBS: Club[] = clubs.map((club) => {
  const valuationUsd = club.valuationUsd
    ?? (club.revenueGbp ? revenueValuation(club.revenueGbp) : null)
    ?? (club.rank ? ENTRY_FLOOR_USD[club.rank] ?? 35_000_000 : null);
  const valuationMethod = club.valuationUsd || club.revenueGbp
    ? club.valuationMethod
    : `FutbolX game valuation at $${(valuationUsd ?? 0) / 1_000_000}m; no published standalone valuation or sufficient revenue filing was supplied`;
  const basePrice = valuationUsd ? round6(valuationUsd / SHARE_COUNT) : 0;
  const adjustment = positionAdjustment(club.rank);
  return {
    kind:'club',
    id:club.id,
    name:club.name,
    displayName:club.city,
    shortName:club.id,
    abbr:club.id,
    leagueId:'wsl',
    city:club.city,
    cityPopulation:undefined,
    stadiumCityPopulation:undefined,
    stadium:club.stadium,
    stadiumCapacity:club.stadiumCapacity,
    stadiumAddress:club.city,
    sponsor:'n/a',
    foundedYear:null,
    avgAttendance:null,
    statusNote:`${club.stadiumStatus}; ${club.stadiumOwner}. Shared with ${club.sharedWith}.`,
    brandColor:'#063B9D',
    brandColor2:'#FFFFFF',
    basePrice,
    initialPrice:basePrice,
    anchorPrice:basePrice ? round2(basePrice * (1 + adjustment)) : 0,
    currentPrice:basePrice,
    totalShares:SHARE_COUNT,
    sharesAvailable:SHARE_COUNT,
    sharesHeld:0,
    performanceScore:club.points / 27,
    priceHistory:[],
    buzz:0,
    played:11,
    wins:club.wins,
    draws:club.draws,
    losses:club.losses,
    goalsFor:club.goalsFor,
    goalsAgainst:club.goalsAgainst,
    points:club.points,
    fixtures:[],
    keyPlayers:[],
    valuationUsd:valuationUsd ?? undefined,
    valuationSource:valuationUsd ? 'FutbolX valuation' : undefined,
    finalRank:club.rank,
    data:{
      stadiumStatus:club.stadiumStatus,
      stadiumOwner:club.stadiumOwner,
      ownershipStructure:club.ownershipStructure,
      menClubLink:club.menClubLink,
      minorityInvestors:club.minorityInvestors,
      promoted:club.promoted,
      priorRank:club.priorRank,
      priorPoints:club.priorPoints,
      titles:club.titles,
      financials2024_25:{
        revenueGbp:club.revenueGbp,
        wageBillGbp:club.wageBillGbp,
        netResultGbp:club.netResultGbp,
      },
      valuationMethod,
      usdPerGbp:USD_PER_GBP,
      source:'Supplied by project owner',
      asOfDate:'2026-12-02',
      notes:club.notes,
    },
  };
});

export const WSL_CLUBS_BY_ID: Record<string, Club> = Object.fromEntries(
  WSL_CLUBS.map((club) => [club.id, club]),
);
