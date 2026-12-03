import type { Reagent } from '../utils/reagents';
import { canPurge, type RuneSlotValue } from '../utils/cauldron';
import '../styles/runeSlots.css';

export interface RuneSlotsProps {
  slots: readonly RuneSlotValue[]; // length 3
  reagentsById: ReadonlyMap<string, Reagent>;
  onRemove(index: number): void;
  onPurge(): void;
}

const SLOT_LABELS = ['Rune I', 'Rune II', 'Rune III'] as const;

export function RuneSlots({ slots, reagentsById, onRemove, onPurge }: RuneSlotsProps) {
  return (
    <section className="rune-slots" aria-labelledby="rune-slots-title">
      <div className="rune-slots__header">
        <h3 id="rune-slots-title" className="rune-slots__title">
          SELECTED REAGENT VESSELS
        </h3>
        <button
          type="button"
          className="rune-slots__purge"
          onClick={onPurge}
          disabled={!canPurge(slots)}
        >
          Purge Slots
        </button>
      </div>

      <ul className="rune-slots__list">
        {SLOT_LABELS.map((label, index) => {
          const id = slots[index] ?? null;
          // Fall back to the raw id if the reagent is unknown.
          const name = id === null ? null : (reagentsById.get(id)?.name ?? id);
          return (
            <li
              key={label}
              className={`rune-slots__slot${name === null ? '' : ' rune-slots__slot--filled'}`}
            >
              <span className="rune-slots__label">{label}</span>
              {name === null ? (
                <span className="rune-slots__empty">
                  <span className="rune-slots__glyph" aria-hidden="true">
                    ᛟ
                  </span>
                  <span className="rune-slots__empty-text">Empty</span>
                </span>
              ) : (
                <span className="rune-slots__filled">
                  <span className="rune-slots__name">{name}</span>
                  <button
                    type="button"
                    className="rune-slots__remove"
                    onClick={() => onRemove(index)}
                    aria-label={`Remove ${name} from ${label}`}
                  >
                    <span aria-hidden="true">×</span>
                  </button>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
