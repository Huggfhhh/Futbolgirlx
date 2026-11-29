import { act, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppProvider, useApp } from './AppContext';
import { AuthProvider } from './AuthContext';
import { askPrice, bidPrice } from '../lib/market';

vi.mock('../config', async (importOriginal) => ({
  ...await importOriginal<typeof import('../config')>(),
  USE_SUPABASE: false,
}));

vi.mock('../lib/supabase', () => ({
  getSupabaseClient: () => ({
    from: (table: string) => {
      const result = { data: table === 'clubs' || table === 'latest_prices' ? [] : null, error: null };
      const query = {
        select: () => query,
        eq: () => query,
        maybeSingle: async () => ({ data: null, error: null }),
        single: async () => ({ data: { value: 0.002 }, error: null }),
        then: (resolve: (value: typeof result) => unknown, reject?: (reason: unknown) => unknown) => Promise.resolve(result).then(resolve, reject),
      };
      return query;
    },
    channel: () => {
      const channel = { on: () => channel, subscribe: () => channel };
      return channel;
    },
    removeChannel: async () => 'ok',
  }),
}));

function capture(setApp: (app: ReturnType<typeof useApp>) => void) {
  return function Capture() {
    setApp(useApp());
    return null;
  };
}

describe('AppProvider trading state', () => {
  it('buys at ask, sells at bid, rejects cash and oversell, and persists holdings', () => {
    localStorage.clear();
    let app!: ReturnType<typeof useApp>;
    const Capture = capture((value) => { app = value; });
    const first = render(<AuthProvider><AppProvider><Capture /></AppProvider></AuthProvider>);

    const club = app.clubs.find((entry) => entry.id === 'AC')!;
    let result: ReturnType<typeof app.executeTradeByShares>;
    act(() => {
      result = app.executeTradeByShares('buy', 'club', 'AC', 100);
    });
    expect(result!.price).toBe(askPrice(club));
    expect(result!.ok).toBe(true);

    act(() => {
      const current = app.clubs.find((entry) => entry.id === 'AC')!;
      const sell = app.executeTradeByShares('sell', 'club', 'AC', 50);
      expect(sell.price).toBe(bidPrice(current));
    });

    act(() => {
      expect(app.executeTradeByShares('buy', 'club', 'AC', 1000).ok).toBe(false);
      expect(app.executeTradeByShares('sell', 'club', 'BAY', 1).message).toContain('do not own');
      expect(app.executeTradeByShares('buy', 'player', 'AC-p0', 1).ok).toBe(false);
    });

    act(() => {});
    first.unmount();

    let reloaded!: ReturnType<typeof useApp>;
    const ReloadCapture = capture((value) => { reloaded = value; });
    render(<AuthProvider><AppProvider><ReloadCapture /></AppProvider></AuthProvider>);
    expect(reloaded.portfolio.holdings.find((holding) => holding.kind === 'club' && holding.refId === 'AC')?.shares).toBe(50);

    const reloadedClub = reloaded.clubs.find((entry) => entry.id === 'AC')!;
    const holding = reloaded.portfolio.holdings.find((entry) => entry.kind === 'club' && entry.refId === 'AC')!;
    const netWorth = reloaded.portfolio.cash + bidPrice(reloadedClub) * holding.shares;
    expect(netWorth).toBeGreaterThan(0);
  });

  it('ignores unversioned localStorage keys and uses fx2 storage', () => {
    localStorage.clear();
    localStorage.setItem('fx_screen', JSON.stringify('portfolio'));
    localStorage.setItem('fx_onboarded', JSON.stringify(true));
    localStorage.setItem('fx_dark', JSON.stringify(true));
    localStorage.setItem('fx_portfolio', JSON.stringify({
      cash: 1,
      holdings: [{ kind: 'player', refId: 'AC-p0', shares: 999, avgBuyPrice: 1 }],
    }));

    let app!: ReturnType<typeof useApp>;
    const Capture = capture((value) => { app = value; });
    render(<AuthProvider><AppProvider><Capture /></AppProvider></AuthProvider>);

    expect(app.screen).toBe('splash');
    expect(app.onboarded).toBe(false);
    expect(app.dark).toBe(false);
    expect(app.portfolio.cash).toBe(10000);
    expect(app.portfolio.holdings).toEqual([]);
  });

  it('persists the selected UI mode under fx2_ui_mode', () => {
    localStorage.clear();
    localStorage.setItem('fx2_ui_mode', 'advanced');
    let app!: ReturnType<typeof useApp>;
    const Capture = capture((value) => { app = value; });
    const view = render(<AuthProvider><AppProvider><Capture /></AppProvider></AuthProvider>);
    expect(app.uiMode).toBe('advanced');

    act(() => app.setUiMode('simple'));
    expect(localStorage.getItem('fx2_ui_mode')).toBe('simple');
    view.unmount();

    let reloaded!: ReturnType<typeof useApp>;
    const ReloadCapture = capture((value) => { reloaded = value; });
    render(<AuthProvider><AppProvider><ReloadCapture /></AppProvider></AuthProvider>);
    expect(reloaded.uiMode).toBe('simple');
  });
});
