// About (Section 5 of the spec).

import { Shield, Sparkles, Users } from 'lucide-react';
import { ContentPage, Section, P, UL, LI } from './ContentPage';
import { LogoMark } from '../components/Logo';

export function AboutScreen() {
  return (
    <ContentPage title="About" subtitle="What futbolgirlx is">
      <div className="flex items-center gap-3 p-4 rounded-2xl bg-grad-brand-soft border border-primary-200/50 dark:border-primary-800/40">
        <LogoMark size={44} />
        <div>
          <p className="font-display font-extrabold text-lg">
            <span className="text-gradient">futbol</span><span className="text-ink-900 dark:text-white">girl</span><span className="text-secondary-500">x</span>
          </p>
          <p className="text-xs text-ink-500 dark:text-ink-400">Trade shares in women's football clubs.</p>
        </div>
      </div>

      <Section>
        <P>
          <strong>futbolgirlx</strong> is a market-style game that lets you buy and sell virtual "shares" in women's football clubs \u2014 starting with the NWSL. A club's valuation, final regular-season position, and player-held shares shape its price.
        </P>
        <P>
          It's a game with virtual shares and virtual cash. Prices reflect final regular-season position, how many shares players hold, trades, and small minute-by-minute changes. No real money changes hands.
        </P>
      </Section>

      <Section title="Why we built it">
        <P>
          Women's football fans are deeply engaged, and futbolgirlx offers a playful way to compare clubs in a virtual market without real money changing hands.
        </P>
      </Section>

      <Section title="What makes it different">
        <UL>
          <LI><Sparkles size={15} className="inline mr-1.5 text-primary-500" />Final regular-season position sets a club's base price level; playoffs do not count.</LI>
          <LI><Users size={15} className="inline mr-1.5 text-secondary-500" />The number of shares players hold raises or lowers the club's long-run price level.</LI>
          <LI><Shield size={15} className="inline mr-1.5 text-success-500" />Trades move prices straight away, while small random moves happen each minute.</LI>
        </UL>
      </Section>

      <Section title="What's next">
        <P>
          We're starting with the NWSL and expanding to more leagues soon \u2014 the WSL, UWCL, Liga MX Femenil, and cross-league tournaments. Same model, more clubs to trade.
        </P>
      </Section>
    </ContentPage>
  );
}
