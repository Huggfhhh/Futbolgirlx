import { describe, expect, it } from 'vitest';
import { applyTradeImpact, askPrice, bidPrice, boundPrice, priceImpact, tickMarket } from './market';
import { NWSL_CLUBS } from '../data/nwslData';

function club() {
  return NWSL_CLUBS[0];
}

describe('market engine', () => {
  it('buys at ask and sells at bid', () => {
    const entity = club();
    expect(askPrice(entity)).toBeGreaterThan(entity.currentPrice ?? entity.initialPrice);
    expect(bidPrice(entity)).toBeLessThan(entity.currentPrice ?? entity.initialPrice);
  });

  it('applies price impact and caps it at 5%', () => {
    expect(priceImpact(100)).toBe(0.02);
    expect(priceImpact(75_000)).toBe(0.05);
    expect(priceImpact(150_000)).toBe(0.05);
    expect(priceImpact(300_000)).toBe(0.05);
  });

  it('moves the local anchor with held shares and restores it when they are sold', () => {
    const entity = { ...club(), sharesHeld: 0, baseAnchorPrice: club().anchorPrice };
    const bought = applyTradeImpact(entity, 100, 'buy');
    const sold = applyTradeImpact({ ...entity, sharesHeld: 100 }, 100, 'sell');
    expect(bought.anchor).toBeGreaterThan(entity.baseAnchorPrice);
    expect(sold.anchor).toBe(entity.baseAnchorPrice);
  });

  it('keeps price and anchor within 0.5x and 2x initial', () => {
    const entity = club();
    const impact = applyTradeImpact(entity, 1_000_000, 'buy');
    expect(impact.price).toBeGreaterThanOrEqual(entity.initialPrice * 0.5);
    expect(impact.price).toBeLessThanOrEqual(entity.initialPrice * 2);
    expect(impact.anchor).toBeGreaterThanOrEqual(entity.initialPrice * 0.5);
    expect(impact.anchor).toBeLessThanOrEqual(entity.initialPrice * 2);

    const noisy = tickMarket({ ...entity, currentPrice: entity.initialPrice * 10, anchorPrice: entity.initialPrice * 10 }, () => 0);
    expect(noisy.price).toBeLessThanOrEqual(entity.initialPrice * 2);
  });

  it('loads all 16 clubs with unique tickers and positive prices', () => {
    expect(NWSL_CLUBS).toHaveLength(16);
    expect(new Set(NWSL_CLUBS.map((club) => club.id)).size).toBe(16);
    expect(NWSL_CLUBS.every((club) => club.basePrice > 0 && (club.currentPrice ?? 0) > 0)).toBe(true);
    expect(NWSL_CLUBS.every((club) => club.totalShares === 10_000_000)).toBe(true);
    expect(NWSL_CLUBS.every((club) => club.valuationUsd === club.initialPrice * 10_000_000)).toBe(true);
  });

  it('bounds arbitrary prices', () => {
    expect(boundPrice(1, 100)).toBe(50);
    expect(boundPrice(300, 100)).toBe(200);
  });
});
