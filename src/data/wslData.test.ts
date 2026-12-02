import { describe, expect, it } from 'vitest';
import { WSL_CLUBS } from './wslData';

describe('WSL market data', () => {
  it('contains 14 uniquely ticked WSL clubs', () => {
    expect(WSL_CLUBS).toHaveLength(14);
    expect(new Set(WSL_CLUBS.map((club) => club.id)).size).toBe(14);
  });

  it('does not invent prices or history for undisclosed valuations', () => {
    for (const club of WSL_CLUBS) {
      expect(club.priceHistory).toEqual([]);
      if (club.valuationUsd === undefined) {
        expect(club.initialPrice).toBe(0);
        expect(club.valuationSource).toBeUndefined();
      }
    }
  });

  it('retains standing and financial provenance', () => {
    expect(WSL_CLUBS.find((club) => club.id === 'CHE')?.points).toBe(27);
    expect(WSL_CLUBS.find((club) => club.id === 'CHA')?.finalRank).toBe(14);
    expect(WSL_CLUBS.find((club) => club.id === 'ARS')?.data).toMatchObject({
      financials2024_25: { revenueGbp: 21540000 },
      asOfDate: '2026-12-02',
    });
  });
});
