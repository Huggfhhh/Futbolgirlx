import { describe, expect, it } from 'vitest';
import { WSL_CLUBS } from './wslData';

describe('WSL market data', () => {
  it('contains 14 uniquely ticked WSL clubs', () => {
    expect(WSL_CLUBS).toHaveLength(14);
    expect(new Set(WSL_CLUBS.map((club) => club.id)).size).toBe(14);
  });

  it('gives every WSL club a starting price and leaves history empty', () => {
    for (const club of WSL_CLUBS) {
      expect(club.priceHistory).toEqual([]);
      expect(club.initialPrice).toBeGreaterThan(0);
      expect(club.valuationUsd).toBeGreaterThan(0);
      expect(club.totalShares).toBe(10_000_000);
      expect(club.initialPrice).toBe(Math.round((club.valuationUsd! / 10_000_000) * 1_000_000) / 1_000_000);
    }
  });

  it('retains standing and financial provenance', () => {
    expect(WSL_CLUBS.find((club) => club.id === 'FUL')?.points).toBe(27);
    expect(WSL_CLUBS.find((club) => club.id === 'CHA')?.finalRank).toBe(14);
    expect(WSL_CLUBS.find((club) => club.id === 'HOL')?.data).toMatchObject({
      financials2024_25: { revenueGbp: 21540000 },
      asOfDate: '2026-12-02',
    });
  });

  it('prices valued WSL clubs above the Swedish market scale', () => {
    const valued = WSL_CLUBS.filter((club) => club.initialPrice > 0);
    expect(valued.length).toBeGreaterThan(0);
    expect(Math.max(...valued.map((club) => club.initialPrice))).toBeGreaterThan(20);
    expect(WSL_CLUBS.find((club) => club.id === 'HOL')?.initialPrice).toBe(13.7856);
  });
});
