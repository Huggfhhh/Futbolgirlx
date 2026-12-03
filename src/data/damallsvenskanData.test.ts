import { describe, expect, it } from 'vitest';
import { DAMALLSVENSKAN_CLUBS } from './damallsvenskanData';
import { NWSL_CLUBS } from './nwslData';
import { WSL_CLUBS } from './wslData';

describe('Damallsvenskan market data', () => {
  it('seeds 14 uniquely ticked clubs at valuation divided by ten million shares', () => {
    expect(DAMALLSVENSKAN_CLUBS).toHaveLength(14);
    expect(new Set(DAMALLSVENSKAN_CLUBS.map((club) => club.id)).size).toBe(14);

    for (const club of DAMALLSVENSKAN_CLUBS) {
      expect(club.totalShares).toBe(10_000_000);
      expect(club.initialPrice).toBe(Math.round((club.valuationUsd! / 10_000_000) * 1_000_000) / 1_000_000);
      expect(club.valuationSource).toBe('Futfex valuation');
      expect(club.data?.source).toBe('Supplied by project owner');
    }
  });

  it('uses 2026 table ranks for returning clubs and neutral anchors for promotions', () => {
    const ranked = DAMALLSVENSKAN_CLUBS.filter((club) => club.finalRank !== null);
    const promoted = DAMALLSVENSKAN_CLUBS.filter((club) => club.finalRank === null);

    expect(ranked).toHaveLength(12);
    expect(promoted.map((club) => club.id).sort()).toEqual(['BRS', 'GOT']);
    expect(promoted.every((club) => club.anchorPrice === club.initialPrice)).toBe(true);
    const firstPlace = DAMALLSVENSKAN_CLUBS.find((club) => club.id === 'HIS');
    const twelfthPlace = DAMALLSVENSKAN_CLUBS.find((club) => club.id === 'ROS');
    expect(firstPlace?.anchorPrice).toBeGreaterThan(firstPlace?.initialPrice ?? 0);
    expect(twelfthPlace?.anchorPrice).toBeLessThan(twelfthPlace?.initialPrice ?? Infinity);
  });

  it('retains the owner-supplied financial details alongside market records', () => {
    expect(DAMALLSVENSKAN_CLUBS.find((club) => club.id === 'HIS')?.data).toMatchObject({
      financials2025Tkr: {
        womensRevenue: 43518,
        womensResult: -1130,
      },
      valuationUsdPerSek: 0.097761,
    });
  });

  it('keeps all 44 league tickers unique and valid', () => {
    const tickers = [...NWSL_CLUBS, ...WSL_CLUBS, ...DAMALLSVENSKAN_CLUBS].map((club) => club.id);
    expect(tickers).toHaveLength(44);
    expect(new Set(tickers).size).toBe(44);
    expect(tickers.every((ticker) => /^[A-Z0-9]{2,5}$/.test(ticker))).toBe(true);
  });
});
