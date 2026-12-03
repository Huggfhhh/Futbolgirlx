import { describe, expect, it } from 'vitest';
import { DAMALLSVENSKAN_CLUBS } from './damallsvenskanData';

describe('Damallsvenskan market data', () => {
  it('seeds 14 uniquely ticked clubs at valuation divided by ten million shares', () => {
    expect(DAMALLSVENSKAN_CLUBS).toHaveLength(14);
    expect(new Set(DAMALLSVENSKAN_CLUBS.map((club) => club.id)).size).toBe(14);

    for (const club of DAMALLSVENSKAN_CLUBS) {
      expect(club.totalShares).toBe(10_000_000);
      expect(club.initialPrice).toBe(Math.round((club.valuationUsd! / 10_000_000) * 1_000_000) / 1_000_000);
      expect(club.valuationSource).toBe('FutbolX valuation');
      expect(club.data?.source).toBe('Supplied by project owner');
    }
  });

  it('uses 2026 table ranks for returning clubs and neutral anchors for promotions', () => {
    const ranked = DAMALLSVENSKAN_CLUBS.filter((club) => club.finalRank !== null);
    const promoted = DAMALLSVENSKAN_CLUBS.filter((club) => club.finalRank === null);

    expect(ranked).toHaveLength(12);
    expect(promoted.map((club) => club.id).sort()).toEqual(['IFE', 'IFKG']);
    expect(promoted.every((club) => club.anchorPrice === club.initialPrice)).toBe(true);
    const firstPlace = DAMALLSVENSKAN_CLUBS.find((club) => club.id === 'BKH');
    const twelfthPlace = DAMALLSVENSKAN_CLUBS.find((club) => club.id === 'FCR');
    expect(firstPlace?.anchorPrice).toBeGreaterThan(firstPlace?.initialPrice ?? 0);
    expect(twelfthPlace?.anchorPrice).toBeLessThan(twelfthPlace?.initialPrice ?? Infinity);
  });

  it('retains the owner-supplied financial details alongside market records', () => {
    expect(DAMALLSVENSKAN_CLUBS.find((club) => club.id === 'BKH')?.data).toMatchObject({
      financials2025Tkr: {
        womensRevenue: 43518,
        womensResult: -1130,
      },
      valuationUsdPerSek: 0.097761,
    });
  });
});
