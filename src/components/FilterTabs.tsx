import { useRef } from 'react';
import type { KeyboardEvent } from 'react';
import type { FilterId } from '../utils/tombstoneFilter';
import '../styles/filterTabs.css';

export interface FilterTabsProps {
  counts: Record<FilterId, number>;
  active: FilterId;
  onChange: (id: FilterId) => void;
}

const TABS: readonly { id: FilterId; label: string }[] = [
  { id: 'all', label: 'All Epitaphs' },
  { id: 'imminent', label: 'Imminent Peril' },
  { id: 'cursed', label: 'Cursed Rites' },
  { id: 'exorcised', label: 'Exorcised' },
];

/** Panel id the parent page must give to the element showing the filtered list. */
export const TOMBSTONE_PANEL_ID = 'tombstone-panel';
export const tabDomId = (id: FilterId): string => `tombstone-tab-${id}`;

export function FilterTabs({ counts, active, onChange }: FilterTabsProps) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Move focus and selection together (automatic activation).
  const select = (index: number) => {
    const next = TABS[index];
    onChange(next.id);
    refs.current[next.id]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = TABS.length - 1;
    let target: number;
    switch (e.key) {
      case 'ArrowRight': target = index === last ? 0 : index + 1; break;
      case 'ArrowLeft': target = index === 0 ? last : index - 1; break;
      case 'Home': target = 0; break;
      case 'End': target = last; break;
      default: return;
    }
    e.preventDefault();
    select(target);
  };

  return (
    <div className="filter-tabs">
      <div className="filter-tabs__list" role="tablist" aria-label="Filter tombstones">
        {TABS.map((t, i) => {
          const selected = t.id === active;
          return (
            <button
              key={t.id}
              ref={el => { refs.current[t.id] = el; }}
              type="button"
              role="tab"
              id={tabDomId(t.id)}
              aria-selected={selected}
              aria-controls={TOMBSTONE_PANEL_ID}
              tabIndex={selected ? 0 : -1}
              className={`filter-tabs__tab${selected ? ' filter-tabs__tab--active' : ''}`}
              onClick={() => onChange(t.id)}
              onKeyDown={e => onKeyDown(e, i)}
            >
              {`${t.label} (${counts[t.id]})`}
            </button>
          );
        })}
      </div>
      <p className="filter-tabs__sort">Sorted by Death Date Proximity</p>
    </div>
  );
}
