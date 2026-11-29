import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GLOSSARY } from '../data/glossary';
import { HowToUseScreen } from './HowToUseScreen';

vi.mock('../state/AppContext', () => ({
  useApp: () => ({ navigate: vi.fn() }),
}));

afterEach(cleanup);

describe('market glossary and explanation', () => {
  it('defines demand, float, price impact, and league position', () => {
    expect(GLOSSARY).toEqual({
      demand: 'The more shares players hold in a club, the higher its price tends to be. When players sell, the price comes back down.',
      float: 'The total number of shares a club has in the game.',
      price_impact: 'Your trade moves the price straight away, and the price then settles at a level that reflects how many shares players hold. Bigger orders move it more, up to 5% per trade.',
      league_position: "A club's base price level reflects its final regular-season position. Playoffs do not count.",
    });

    render(<HowToUseScreen />);
    for (const [term, definition] of Object.entries(GLOSSARY)) {
      expect(screen.getByText(term.replace(/_/g, ' '))).toBeTruthy();
      expect(screen.getByText(definition)).toBeTruthy();
    }
  });

  it('explains the current price factors and one-way risk', () => {
    render(<HowToUseScreen />);
    expect(screen.getByText(/Valuation sets the starting price; final league position sets the base price level/)).toBeTruthy();
    expect(screen.getByText(/This is a game with virtual shares and virtual cash/)).toBeTruthy();
  });
});
