import { render } from '@testing-library/react';
import { useEffect } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { AppProvider, useApp } from '../state/AppContext';
import { AuthProvider } from '../state/AuthContext';
import { LeagueHomeScreen } from './LeagueHomeScreen';
import { ClubDetailScreen } from './ClubDetailScreen';
import { PortfolioScreen } from './PortfolioScreen';
import rawData from '../data/futbolx_data.json';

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
    auth: {
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      getSession: async () => ({ data: { session: null }, error: null }),
    },
  }),
}));

function Navigate({ screen }: { screen: 'league-home' | 'club-detail' | 'portfolio' }) {
  const app = useApp();
  useEffect(() => {
    if (screen === 'club-detail' && app.selectedClubId !== 'LA') app.navigate('club-detail', { clubId: 'LA' });
    if (screen === 'league-home' && app.screen !== 'league-home') app.navigate('league-home');
    if (screen === 'portfolio' && app.screen !== 'portfolio') app.navigate('portfolio');
  }, [app, screen]);
  return screen === 'league-home'
    ? <LeagueHomeScreen />
    : screen === 'club-detail'
      ? <ClubDetailScreen />
      : <PortfolioScreen />;
}

describe('official club name hiding', () => {
  it('shows no official club name in club, stadium or sponsor text on club detail', () => {
    localStorage.clear();
    const view = render(<AuthProvider><AppProvider><Navigate screen="club-detail" /></AppProvider></AuthProvider>);
    for (const club of rawData.clubs) {
      expect(view.container.textContent).not.toContain(club.name);
    }
    view.unmount();
  });

  it('shows no official club name on market, club, or portfolio screens', () => {
    localStorage.clear();
    for (const screen of ['league-home', 'club-detail', 'portfolio'] as const) {
      const view = render(<AuthProvider><AppProvider><Navigate screen={screen} /></AppProvider></AuthProvider>);
      for (const club of rawData.clubs) {
        expect(view.container.textContent).not.toContain(club.name);
      }
      view.unmount();
    }
  });
});
