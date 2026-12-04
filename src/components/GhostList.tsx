import type { Ghost, GhostId } from '../utils/covenData';
import { GhostRow } from './GhostRow';
import '../styles/covenPage.css';
import '../styles/covenGhosts.css';

export interface GhostListProps {
  ghosts: readonly Ghost[];
  whispered: readonly GhostId[];
  onWhisper(id: GhostId): void;
}

/** Section 02: live ghosts that can receive whispers. */
export function GhostList({ ghosts, whispered, onWhisper }: GhostListProps) {
  return (
    <section className="coven-section" aria-labelledby="coven-ghosts-title">
      <header className="coven-section__head">
        <div>
          <p className="coven-eyebrow">02 / SPECTRAL PRESENCE</p>
          <h2 id="coven-ghosts-title" className="coven-section__title">
            Coven Live Ghosts
          </h2>
        </div>
        <p className="coven-hint-chip">Send whispers to boost Karma</p>
      </header>
      <ul className="ghost-list">
        {ghosts.map((g) => (
          <GhostRow key={g.id} ghost={g} sent={whispered.includes(g.id)} onWhisper={() => onWhisper(g.id)} />
        ))}
      </ul>
    </section>
  );
}

export default GhostList;
