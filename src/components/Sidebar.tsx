import '../styles/sidebar.css';
import type { NavTarget, PageId } from '../types';

export type { NavTarget, PageId };

export const NAV_ITEMS = [
  { id: 'grimoire', label: 'Grimoire', target: { page: 'grimoire' } },
  { id: 'tombstones', label: 'Tombstones', target: { page: 'tombstones' } },
  { id: 'cauldron', label: 'Haunted Cauldron', target: { page: 'cauldron' } },
  { id: 'witching', label: 'Witching Hour', target: { page: 'grimoire', sectionId: 'witching' } },
  { id: 'coven', label: 'Coven Study Hub', target: { page: 'grimoire', sectionId: 'coven' } },
] as const satisfies readonly { id: string; label: string; target: NavTarget }[];

export type SectionId = (typeof NAV_ITEMS)[number]['id'];

export interface SidebarProps {
  level: number;
  rankTitle: string;
  activeSection: SectionId;
  cursedSurge: boolean;
  ambientSoundOn: boolean;
  onNavigate(sectionId: SectionId): void;
  onToggleCursedSurge(): void;
  onToggleAmbientSound(): void;
  /** Extra class, e.g. `sidebar--permanent` for the desktop instance. */
  className?: string;
}

/** Left navigation panel: logo, user card, nav, Cursed Surge switch, footer. */
export function Sidebar({
  level,
  rankTitle,
  activeSection,
  cursedSurge,
  ambientSoundOn,
  onNavigate,
  onToggleCursedSurge,
  onToggleAmbientSound,
  className,
}: SidebarProps) {
  return (
    <aside className={`sidebar ${className ?? ''}`.trim()} aria-label="Sidebar">
      <div className="sidebar__logo">
        <span className="sidebar__logo-badge" aria-hidden="true">
          ☠
        </span>
        <div>
          <p className="sidebar__logo-title">Dead Week</p>
          <p className="sidebar__label">FINALS GRIMOIRE</p>
        </div>
      </div>

      <div className="sidebar__user">
        <span className="sidebar__avatar" aria-hidden="true">
          👻
        </span>
        <div>
          <p className="sidebar__user-name">Spectral Scholar</p>
          <p className="sidebar__label">
            Lv. {level} · {rankTitle}
          </p>
          <p className="sidebar__quote">“The dead never skip revision.”</p>
        </div>
      </div>

      <nav aria-label="Sections">
        <ul className="sidebar__nav">
          {NAV_ITEMS.map((item) => {
            const active = item.id === activeSection;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className={`sidebar__nav-item${active ? ' sidebar__nav-item--active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onNavigate(item.id)}
                >
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="sidebar__footer">
        <div className="sidebar__surge">
          <span id="cursed-surge-label" className="sidebar__surge-label">
            Cursed Surge <span className="sidebar__surge-bonus">+25% XP</span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={cursedSurge}
            aria-labelledby="cursed-surge-label"
            className={`sidebar__switch${cursedSurge ? ' sidebar__switch--on' : ''}`}
            onClick={onToggleCursedSurge}
          >
            <span className="sidebar__switch-knob" aria-hidden="true" />
          </button>
        </div>
        <div className="sidebar__surge">
          <span id="ambient-audio-label" className="sidebar__surge-label">
            Ambient Audio
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={ambientSoundOn}
            aria-labelledby="ambient-audio-label"
            className={`sidebar__switch${ambientSoundOn ? ' sidebar__switch--on' : ''}`}
            onClick={onToggleAmbientSound}
          >
            <span className="sidebar__switch-knob" aria-hidden="true" />
          </button>
        </div>
        <div className="sidebar__version">
          <span className="sidebar__label">v2.8.3-HEX</span>
          <button type="button" className="sidebar__help" aria-label="Help">
            ?
          </button>
        </div>
      </div>
    </aside>
  );
}
