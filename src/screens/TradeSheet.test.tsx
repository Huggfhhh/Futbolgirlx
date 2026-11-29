import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const app = vi.hoisted(() => ({
  portfolio: { cash: 100, holdings: [] as Array<{ kind: 'club'; refId: string; shares: number; avgBuyPrice: number }> },
  executeTradeByShares: vi.fn(async (_side: string, _kind: string, _id: string, shares: number) => ({
    ok: true, shares, price: 10, total: shares * 10, newCash: 0,
  })),
  executeSupabaseTrade: vi.fn(),
  marketSpread: 0.002,
  marketSupplyDepth: 5000,
  marketImpactCap: 0.05,
  uiMode: 'simple' as 'simple' | 'advanced',
  setUiMode: vi.fn((mode: 'simple' | 'advanced') => { app.uiMode = mode; }),
  pushToast: vi.fn(),
  navigate: vi.fn(),
}));

vi.mock('../state/AppContext', () => ({ useApp: () => app }));
vi.mock('../state/AuthContext', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('../config', async () => ({
  ...await vi.importActual<typeof import('../config')>('../config'),
  USE_SUPABASE: false,
}));

import { TradeSheet } from './TradeSheet';

const entity = {
  kind: 'club' as const,
  id: 'KC',
  name: 'KC',
  shortName: 'KC',
  abbr: 'KC',
  brandColor: '#123456',
  brandColor2: '#654321',
  basePrice: 10,
  initialPrice: 10,
  anchorPrice: 10,
  currentPrice: 10,
  totalShares: 1000,
  sharesAvailable: 1000,
  performanceScore: 0.5,
  priceHistory: [],
  buzz: 50,
};

function renderSheet(side: 'buy' | 'sell' = 'buy') {
  return render(<TradeSheet open side={side} entity={entity} onClose={vi.fn()} />);
}

describe('TradeSheet quantity stepper', () => {
  beforeEach(() => {
    cleanup();
    vi.clearAllMocks();
    app.portfolio.cash = 100;
    app.portfolio.holdings = [];
    app.uiMode = 'simple';
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('steps one share and supports keyboard page increments', () => {
    app.portfolio.cash = 1000;
    renderSheet();
    const input = screen.getByRole('spinbutton', { name: 'Shares' });
    fireEvent.click(screen.getByRole('button', { name: 'Increase shares' }));
    expect((input as HTMLInputElement).value).toBe('2');
    fireEvent.keyDown(input, { key: 'PageUp' });
    expect((input as HTMLInputElement).value).toBe('12');
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect((input as HTMLInputElement).value).toBe('11');
    fireEvent.keyDown(input, { key: 'PageDown' });
    expect((input as HTMLInputElement).value).toBe('1');
  });

  it('rejects non-whole input and clamps values above the affordable maximum', () => {
    renderSheet();
    const input = screen.getByRole('spinbutton', { name: 'Shares' });
    fireEvent.change(input, { target: { value: '2.5' } });
    expect((input as HTMLInputElement).value).toBe('1');
    expect(screen.getByRole('status').textContent).toContain('whole number');
    fireEvent.change(input, { target: { value: '-3' } });
    expect((input as HTMLInputElement).value).toBe('1');
    fireEvent.change(input, { target: { value: 'letters' } });
    expect((input as HTMLInputElement).value).toBe('1');
    fireEvent.change(input, { target: { value: '100' } });
    expect((input as HTMLInputElement).value).toBe('9');
    expect(screen.getByRole('status').textContent).toContain('Maximum is 9 shares.');
  });

  it('repeats while held and accelerates after the hold delay', () => {
    vi.useFakeTimers();
    renderSheet();
    const plus = screen.getByRole('button', { name: 'Increase shares' });
    fireEvent.pointerDown(plus);
    act(() => { vi.advanceTimersByTime(700); });
    fireEvent.pointerUp(plus);
    fireEvent.click(plus);
    expect(Number((screen.getByRole('spinbutton', { name: 'Shares' }) as HTMLInputElement).value)).toBeGreaterThan(2);
  });

  it('calculates the buy maximum from cash at estimated ask and uses it on submit', async () => {
    app.portfolio.cash = 100;
    renderSheet('buy');
    const input = screen.getByRole('spinbutton', { name: 'Shares' });
    fireEvent.change(input, { target: { value: '99' } });
    expect((input as HTMLInputElement).value).toBe('9');
    fireEvent.click(screen.getByRole('button', { name: 'Buy 9 shares' }));
    await act(async () => {});
    expect(app.executeTradeByShares).toHaveBeenCalledWith('buy', 'club', 'KC', 9);
  });

  it('clamps sells to owned shares and submits the holding maximum', async () => {
    app.portfolio.holdings = [{ kind: 'club', refId: 'KC', shares: 7, avgBuyPrice: 10 }];
    renderSheet('sell');
    const input = screen.getByRole('spinbutton', { name: 'Shares' });
    fireEvent.change(input, { target: { value: '99' } });
    expect((input as HTMLInputElement).value).toBe('7');
    fireEvent.click(screen.getByRole('button', { name: 'Confirm sell' }));
    await act(async () => {});
    expect(app.executeTradeByShares).toHaveBeenCalledWith('sell', 'club', 'KC', 7);
  });

  it('disables controls at quantity bounds, exposes labels, and shows estimates', () => {
    app.uiMode = 'advanced';
    renderSheet();
    const decrease = screen.getByRole('button', { name: 'Decrease shares' });
    const increase = screen.getByRole('button', { name: 'Increase shares' });
    const input = screen.getByRole('spinbutton', { name: 'Shares' });
    expect((decrease as HTMLButtonElement).disabled).toBe(true);
    expect((increase as HTMLButtonElement).disabled).toBe(false);
    expect(screen.getByText('Estimated total')).toBeTruthy();
    expect(screen.getByText('Estimated price impact')).toBeTruthy();
    expect(screen.getByText('0.02%')).toBeTruthy();
    fireEvent.change(input, { target: { value: '9' } });
    expect((increase as HTMLButtonElement).disabled).toBe(true);
    expect((decrease as HTMLButtonElement).disabled).toBe(false);
  });

  it('estimates instant impact from configured supply depth and cap', () => {
    app.portfolio.cash = 1000;
    app.marketSupplyDepth = 1000;
    app.marketImpactCap = 0.03;
    app.uiMode = 'advanced';
    renderSheet();
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Shares' }), { target: { value: '10' } });
    expect(screen.getByText('1.00%')).toBeTruthy();
  });

  it('shows accessible mode and side controls and hides advanced estimates in simple mode', () => {
    renderSheet();
    expect(screen.getByRole('radiogroup', { name: 'Trading mode' })).toBeTruthy();
    expect(screen.getByRole('radiogroup', { name: 'Order side' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Simple' }).getAttribute('aria-checked')).toBe('true');
    expect(screen.queryByText('Estimated price impact')).toBeNull();
    expect(screen.getByText('Instant trade at the quoted price. No buyer needed.')).toBeTruthy();

    fireEvent.click(screen.getByRole('radio', { name: 'Advanced' }));
    expect(app.setUiMode).toHaveBeenCalledWith('advanced');
  });

  it('keeps entered shares when switching modes', () => {
    app.portfolio.cash = 1000;
    renderSheet();
    const quantity = screen.getByRole('spinbutton', { name: 'Shares' });
    fireEvent.change(quantity, { target: { value: '5' } });
    fireEvent.click(screen.getByRole('radio', { name: 'Advanced' }));
    expect((quantity as HTMLInputElement).value).toBe('5');
  });
});
