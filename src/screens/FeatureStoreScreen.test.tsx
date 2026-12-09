import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BottomNav } from '../components/BottomNav';
import { FeatureStoreScreen } from './FeatureStoreScreen';

const { navigate } = vi.hoisted(() => ({ navigate: vi.fn() }));

vi.mock('../state/AppContext', () => ({
  useApp: () => ({
    screen: 'landing',
    navigate,
    dark: false,
    toggleDark: vi.fn(),
  }),
}));

describe('feature store', () => {
  it('lists the supplied features and explains that checkout is unavailable', () => {
    render(<FeatureStoreScreen />);

    expect(screen.getByText('Checkout not active')).toBeTruthy();
    expect(screen.getByText('5,000 FXD')).toBeTruthy();
    expect(screen.getByText('15,000 FXD')).toBeTruthy();
    expect(screen.getByText('100,000 FXD')).toBeTruthy();
    expect(screen.getByText('Portfolio Reset')).toBeTruthy();
    expect(screen.getByText('Margin / Leverage Pass')).toBeTruthy();
    expect(screen.getByText('Short-Selling Unlock')).toBeTruthy();
    expect(screen.getByText('Overdraft Protection')).toBeTruthy();
    expect(screen.getByText('£19.99')).toBeTruthy();
    expect(screen.getAllByRole('button', { name: 'Unavailable' }).every((button) => (button as HTMLButtonElement).disabled)).toBe(true);
  });

  it('opens from the TV-icon Store navigation item', () => {
    render(<BottomNav />);

    fireEvent.click(screen.getByRole('button', { name: 'Store' }));

    expect(navigate).toHaveBeenCalledWith('feature-store');
  });
});
