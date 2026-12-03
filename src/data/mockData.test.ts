import { describe, expect, it } from 'vitest';
import { LEAGUES, MOCK_CLUBS, leaguesForClubLeagueIds } from './mockData';

describe('mock league availability', () => {
  it('lists only leagues with club data', () => {
    const clubLeagueIds = new Set(MOCK_CLUBS.map((club) => club.leagueId));

    expect(LEAGUES.length).toBe(clubLeagueIds.size);
    expect(LEAGUES.every((league) => clubLeagueIds.has(league.id))).toBe(true);
    expect(LEAGUES.some((league) => league.id === 'wsl')).toBe(false);
    expect(MOCK_CLUBS.some((club) => club.leagueId === 'wsl')).toBe(false);
  });

  it('makes WSL selectable only when database club rows include it', () => {
    const availableLeagues = leaguesForClubLeagueIds(['nwsl', 'damallsvenskan', 'wsl']);
    expect(availableLeagues.map((league) => league.id)).toContain('wsl');
    expect(LEAGUES.map((league) => league.id)).not.toContain('wsl');
  });
});
