import { useState } from 'react';
import { Badge, Button, InfoTip } from '../components/ui';
import { Shell, ScreenHeader } from '../components/Shell';
import { useApp } from '../state/AppContext';
import { COMING_SOON_FEATURES, type FeatureInterestKey } from '../data/featureStore';
import { recordFeatureInterest } from '../data/supabase';

const packs = [
  { amount: '5,000 FXD', price: '£1.99' },
  { amount: '15,000 FXD', price: '£4.99' },
  { amount: '100,000 FXD', price: '£19.99' },
];

const features = [
  {
    name: 'Portfolio Reset',
    detail: 'One-time reset of your game portfolio and negative P&L history back to your starting 10,000 FXD.',
    price: '£2.99',
    cadence: 'One-time',
  },
  {
    name: 'Margin / Leverage Pass',
    detail: 'Choose 2x or 5x buying power for a single matchday weekend.',
    price: '£4.99',
    cadence: 'Consumable',
  },
  {
    name: 'Short-Selling Unlock',
    detail: 'One-time unlock to bet against overvalued clubs with short-selling game features.',
    price: '£3.99',
    cadence: 'One-time',
  },
  {
    name: 'Overdraft Protection',
    detail: 'A single-use buffer against forced liquidation if a leveraged position dips during a match.',
    price: '£1.99',
    cadence: 'Per use',
  },
];

export function FeatureStoreScreen() {
  const { navigate, pushToast } = useApp();
  const [pendingFeatureKey, setPendingFeatureKey] = useState<FeatureInterestKey | null>(null);
  const [recordedFeatureKeys, setRecordedFeatureKeys] = useState<Set<FeatureInterestKey>>(() => new Set());

  async function handleNotifyMe(featureKey: FeatureInterestKey) {
    if (pendingFeatureKey || recordedFeatureKeys.has(featureKey)) return;
    setPendingFeatureKey(featureKey);
    try {
      await recordFeatureInterest(featureKey);
      setRecordedFeatureKeys((current) => new Set(current).add(featureKey));
      pushToast({
        tone: 'success',
        title: 'Interest recorded',
        body: 'Your interest was recorded anonymously. Notifications are not available yet.',
      });
    } catch (error) {
      pushToast({
        tone: 'error',
        title: 'Unable to record interest',
        body: error instanceof Error ? error.message : 'Please try again.',
      });
    } finally {
      setPendingFeatureKey(null);
    }
  }

  return (
    <Shell>
      <ScreenHeader title="Feature Store" subtitle="Optional purchases for the free-to-play game" />
      <div className="px-4 pt-4 pb-24 space-y-4">
        <section className="card p-4 border border-warning-300 dark:border-warning-700" aria-label="Checkout status">
          <Badge tone="warning">Checkout not active</Badge>
          <p className="mt-2 text-sm text-ink-600 dark:text-ink-300">
            Prices are shown in GBP. Purchases are unavailable until Stripe checkout is configured.
            FXD and game features cannot be withdrawn or exchanged for cash.
          </p>
        </section>

        <section className="card p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display font-bold">FXD Bailout Packs</h2>
            <InfoTip id="bailout_packs" />
          </div>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
            Add virtual currency to your game wallet.
          </p>
          <div className="mt-3 space-y-2">
            {packs.map((pack) => (
              <div key={pack.amount} className="flex items-center justify-between gap-3 rounded-xl bg-ink-50 dark:bg-ink-800/60 p-3">
                <span className="font-semibold">{pack.amount}</span>
                <div className="flex items-center gap-2">
                  <span className="tabular text-sm">{pack.price}</span>
                  <Button size="sm" variant="outline" disabled title="Stripe checkout is not active yet">Unavailable</Button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3" aria-label="Game features">
          {features.map((feature) => (
            <article key={feature.name} className="card p-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-bold">{feature.name}</h2>
                <InfoTip id="paid_feature" />
              </div>
              <p className="mt-2 text-sm text-ink-500 dark:text-ink-400">{feature.detail}</p>
              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-xs text-ink-400">{feature.cadence}</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold tabular">{feature.price}</span>
                  <Button size="sm" variant="outline" disabled title="Stripe checkout is not active yet">Unavailable</Button>
                </div>
              </div>
            </article>
          ))}
        </section>

        <section className="space-y-3" aria-label="Coming soon features">
          <div>
            <h2 className="font-display font-bold">Coming Soon</h2>
            <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
              Notify Me records anonymous interest only; notifications are not available yet.
            </p>
          </div>
          {COMING_SOON_FEATURES.map((feature) => {
            const recorded = recordedFeatureKeys.has(feature.key);
            const pending = pendingFeatureKey === feature.key;
            return (
              <article key={feature.key} className="card p-4 opacity-75">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display font-bold">{feature.name}</h3>
                  <Badge>Coming Soon</Badge>
                </div>
                <div className="mt-3 flex items-center justify-end">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={pendingFeatureKey !== null || recorded}
                    aria-label={recorded ? `Interest recorded for ${feature.name}` : `Notify Me about ${feature.name}`}
                    onClick={() => void handleNotifyMe(feature.key)}
                  >
                    {pending ? 'Recording...' : recorded ? 'Interest recorded' : 'Notify Me'}
                  </Button>
                </div>
              </article>
            );
          })}
        </section>

        <section className="card p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display font-bold">Price-trigger orders</h2>
            <InfoTip id="price_orders" />
          </div>
          <p className="mt-2 text-sm text-ink-500 dark:text-ink-400">
            Create limit-buy, limit-sell, and stop-loss orders from a club page or manage them in your profile.
          </p>
          <Button className="mt-3" block variant="outline" onClick={() => navigate('profile')}>
            Manage orders in profile
          </Button>
        </section>
      </div>
    </Shell>
  );
}
