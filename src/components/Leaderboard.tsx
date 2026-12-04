import type { RankedRow } from '../utils/leaderboard';
import { formatCount } from '../utils/formatCount';
import '../styles/covenPage.css';
import '../styles/covenLeaderboard.css';

export interface LeaderboardProps {
  rows: readonly RankedRow[];
}

/** Section 03: weekly leaderboard with orange XP bars. */
export function Leaderboard({ rows }: LeaderboardProps) {
  return (
    <section className="coven-board" aria-labelledby="coven-board-title">
      <header className="coven-board__head">
        <div>
          <p className="coven-eyebrow">03 / WEEKLY SOUL POWER</p>
          <h2 id="coven-board-title" className="coven-section__title">
            Coven Leaderboard
          </h2>
        </div>
        <svg className="coven-board__trophy" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path
            d="M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8 20h8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </header>
      <ol className="coven-board__list">
        {rows.map((row) => (
          <li key={row.id} className={`coven-board__row${row.isPlayer ? ' coven-board__row--you' : ''}`}>
            <span className="coven-board__rank">{row.rank}</span>
            <div className="coven-board__main">
              <div className="coven-board__line">
                <span className="coven-board__name">{row.name}</span>
                <span className="coven-board__xp">{formatCount(row.xp)} XP</span>
              </div>
              <div className="coven-board__bar" aria-hidden="true">
                <div className="coven-board__fill" style={{ width: `${row.barPercent}%` }} />
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default Leaderboard;
