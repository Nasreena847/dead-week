import { useId } from 'react';
import { useSoundscape } from '../hooks/useSoundscape';
import '../styles/perpetualCandelabra.css';

export interface PerpetualCandelabraProps {
  reducedMotion: boolean;
  onToast(message: string): void;
}

// Heights differ per candle; the sizes live in the stylesheet as modifier classes.
const CANDLES = [
  { label: 'Focus', modifier: 'tall' },
  { label: 'Solitude', modifier: 'mid' },
  { label: 'Calm', modifier: 'short' },
] as const;

/** Optional ambient soundscape widget with three candles. Off by default. */
export function PerpetualCandelabra({ reducedMotion, onToast }: PerpetualCandelabraProps) {
  const { enabled, toggle } = useSoundscape({ onError: onToast });
  const titleId = useId();

  // The flicker class is only present when motion is allowed.
  const rootClass = `perpetual-candelabra${reducedMotion ? '' : ' perpetual-candelabra--flicker'}`;

  return (
    <section className={rootClass} aria-labelledby={titleId}>
      <header className="perpetual-candelabra__header">
        <h2 className="perpetual-candelabra__title" id={titleId}>
          Perpetual Candelabra
        </h2>
        <button
          type="button"
          className={`perpetual-candelabra__chip${enabled ? ' perpetual-candelabra__chip--on' : ''}`}
          aria-pressed={enabled}
          onClick={toggle}
        >
          {enabled ? 'Soundscape On' : 'Soundscape Off'}
        </button>
      </header>

      <ul className="perpetual-candelabra__candles">
        {CANDLES.map(({ label, modifier }) => (
          <li
            key={label}
            className={`perpetual-candelabra__candle perpetual-candelabra__candle--${modifier}`}
          >
            <span className="perpetual-candelabra__flame" aria-hidden="true" />
            <span className="perpetual-candelabra__wax" aria-hidden="true" />
            <span className="perpetual-candelabra__candle-label">{label}</span>
          </li>
        ))}
      </ul>

      <p className="perpetual-candelabra__caption">Catacombs Rain &amp; Hearth Echoes</p>
      <p className="perpetual-candelabra__frequency">432Hz Spell Frequency</p>
    </section>
  );
}

export default PerpetualCandelabra;
