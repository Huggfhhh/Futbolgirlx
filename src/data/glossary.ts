export const GLOSSARY = {
  valuation: {
    text: 'An estimate of what a club is worth, used to set its starting price. Published figures are labelled Forbes 2026; other estimates use Futfex valuation.',
    level: 'basic',
  },
  demand: {
    text: 'The FXD value of shares players hold in a club raises its long-run price level. Selling lowers it; equal FXD values affect every club by the same percentage.',
    level: 'basic',
  },
  float: {
    text: 'The total number of shares a club has in the game. Every club has 10,000,000 shares.',
    level: 'basic',
  },
  price_impact: {
    text: 'Your trade moves the price straight away based on the FXD value of its shares, up to 5% per order. The long-run level adjusts to the FXD value of shares held.',
    level: 'basic',
  },
  league_position: {
    text: "A club's base price level reflects its final regular-season position. Playoffs do not count.",
    level: 'basic',
  },
  order_preview: {
    text: 'An estimate of what your trade will cost and how it will change your holding, shown before you confirm.',
    level: 'advanced',
  },
  estimated_fill: {
    text: 'The estimated price per share for your trade before you confirm.',
    level: 'advanced',
  },
  spread_cost: {
    text: 'The estimated difference between the middle market price and your quoted trade price.',
    level: 'advanced',
  },
  position_size: {
    text: 'How many shares, or how much FXD, you put into one trade.',
    level: 'advanced',
  },
  cost_basis: {
    text: 'What you paid in total for the shares you hold.',
    level: 'advanced',
  },
  realized_pl: {
    text: 'The gain or loss you lock in when you sell.',
    level: 'advanced',
  },
  bailout_packs: {
    text: 'FXD is virtual game currency. Purchased packs cannot be withdrawn, transferred, or exchanged for cash.',
    level: 'basic',
  },
  paid_feature: {
    text: 'Optional paid game feature. The displayed GBP price is not a securities investment. Checkout is not active yet.',
    level: 'basic',
  },
  price_orders: {
    text: 'A limit buy can trigger at or below your target price. A limit sell triggers at or above its target. A stop-loss sell triggers at or below its stop price. Orders execute at the next market tick price, not necessarily at the target.',
    level: 'basic',
  },
  advanced_mode: {
    text: 'Shows extra detail and tools. Your account and holdings are the same in both modes.',
    level: 'advanced',
  },
} as const;

export type GlossaryId = keyof typeof GLOSSARY;
export type GlossaryLevel = 'basic' | 'advanced';
