// How to Use (Section 6 of the spec).

import { Search, ArrowUpCircle, ArrowDownCircle, TrendingUp, Wallet, Info } from 'lucide-react';
import { ContentPage, Section, P, UL, LI } from './ContentPage';
import { GLOSSARY } from '../data/glossary';

export function HowToUseScreen() {
  return (
    <ContentPage title="How to Use" subtitle="From signup to your first trade">
      <Section>
        <P>
          Here's the 60-second version of how futbolgirlx works, from the moment you open the app to your first trade.
        </P>
        <P>
          This is a game with virtual shares and virtual cash. No real money changes hands.
        </P>
      </Section>

      <Section title="1. Pick a league">
        <P>
          After the quick walkthrough you'll land on the league picker. The NWSL is live now; other leagues are marked "Coming Soon." Tap the NWSL to enter.
        </P>
      </Section>

      <Section title="2. Browse clubs">
        <P>
          The League Home shows a standings table and a scrollable list of club cards. Each card shows the club's current share price and 24h change. Use the Standings / Market tabs to switch views, and the search bar to find a specific club.
        </P>
        <UL>
          <LI><Search size={14} className="inline mr-1.5 text-ink-400" />Tap any club to open its detail page.</LI>
        </UL>
      </Section>

      <Section title="3. Read a club's page">
        <P>
          The Club Detail page is where you decide whether to buy. You'll see:
        </P>
        <UL>
          <LI>A 30-day price history chart.</LI>
          <LI>A "shares available" bar showing how many shares from the club's total float remain available.</LI>
          <LI>The number of shares held by players and what percentage that is of the float.</LI>
          <LI>Upcoming fixtures and a short list of key players.</LI>
          <LI>A fan buzz index.</LI>
          <LI><Info size={14} className="inline mr-1.5 text-primary-500" />The "How is this valued?" button explains exactly how the price is calculated.</LI>
        </UL>
      </Section>

      <Section title="4. Buy shares">
        <P>
          Tap <span className="inline-flex items-center gap-1 font-semibold text-success-600"><ArrowUpCircle size={14} /> Buy</span> at the bottom. Enter a dollar amount \u2014 you'll see the number of shares that buys at the current price, plus the estimated new price after your order. Confirm to execute. Your cash balance drops and the shares land in your portfolio.
        </P>
      </Section>

      <Section title="5. Sell shares">
        <P>
          Tap <span className="inline-flex items-center gap-1 font-semibold text-error-600"><ArrowDownCircle size={14} /> Sell</span> to offload shares you own. You'll see your current holding and can sell some or all of it. Selling returns shares to the market and adds cash back to your balance.
        </P>
      </Section>

      <Section title="6. Why prices move">
        <P>
          Valuation sets the starting price; final league position sets the base price level; how many shares players hold raises or lowers it; trades move it straight away; small random moves happen each minute.
        </P>
        <UL>
          <LI><TrendingUp size={14} className="inline mr-1.5 text-primary-500" />Bigger orders move the price more, up to 5% per trade.</LI>
          <LI>Prices can move up or down; there is no guaranteed outcome.</LI>
        </UL>
      </Section>

      <Section title="Glossary">
        <dl className="space-y-3">
          {Object.entries(GLOSSARY).map(([term, definition]) => (
            <div key={term}>
              <dt className="font-semibold">{term.replace(/_/g, ' ')}</dt>
              <dd className="text-sm text-ink-500 dark:text-ink-400">{definition}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section title="7. Track your portfolio">
        <P>
          <Wallet size={14} className="inline mr-1.5 text-secondary-500" />The Portfolio tab shows your cash balance, every club you hold shares in, the current value, and your gain or loss since you bought. The total at the top is cash + holdings combined.
        </P>
      </Section>

      <Section title="Tips">
        <UL>
          <LI>Review the share price and player-held share count to understand current market demand.</LI>
          <LI>Prices can move up or down as trades and minute-by-minute changes affect the market.</LI>
        </UL>
      </Section>
    </ContentPage>
  );
}
