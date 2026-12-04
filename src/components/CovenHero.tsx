import { formatCount } from '../utils/formatCount';
import { TranceCard } from './TranceCard';
import type { TranceCardProps } from './TranceCard';
import '../styles/covenPage.css';
import '../styles/covenHero.css';

export interface CovenHeroProps {
  karma: number;
  soundOn: boolean;
  onToggleSound(): void;
  trance: TranceCardProps;
}

/** Hero card: chips, page h1, intro text, Soundscape and Karma pills, and the trance card. */
export function CovenHero({ karma, soundOn, onToggleSound, trance }: CovenHeroProps) {
  return (
    <section className="coven-hero" aria-labelledby="coven-page-title">
      <div className="coven-hero__text">
        <div className="coven-hero__chips">
          <span className="coven-chip">
            <span className="coven-dot" aria-hidden="true" />
            142 Spectral Scholars Online
          </span>
          <span className="coven-chip coven-chip--muted">COVEN SESSION #09 • FINALS WEEK</span>
        </div>
        <h1 id="coven-page-title" className="coven-hero__title" tabIndex={-1}>
          Coven Study Hub
        </h1>
        <p className="coven-hero__lead">
          Synchronize your focus with fellow night-owls. Enter a séance chamber, brew collective Soul Power, and
          banish Dead Week dread together.
        </p>
        <div className="coven-hero__pills">
          <button type="button" className="coven-pill coven-pill--button" aria-pressed={soundOn} onClick={onToggleSound}>
            <span aria-hidden="true">🌧️ </span>
            Crypt Rain &amp; Whispers: {soundOn ? 'ON' : 'OFF'}
          </button>
          <span className="coven-pill coven-pill--karma">
            <span aria-hidden="true">✨ </span>
            Collective Karma: {formatCount(karma)}
          </span>
        </div>
      </div>
      <TranceCard {...trance} />
    </section>
  );
}

export default CovenHero;
