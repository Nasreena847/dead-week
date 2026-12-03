import type { Reagent } from '../utils/reagents';
import { availableStock, canAddReagent, type RuneSlotValue } from '../utils/cauldron';
import '../styles/reagentPantry.css';

export interface ReagentPantryProps {
  reagents: readonly Reagent[];
  stockById: ReadonlyMap<string, number>; // raw total stock, pre-slot-deduction
  slots: readonly RuneSlotValue[];
  onAdd(reagentId: string): void;
}

/** Arcane Reagents Pantry: header with total available count and a grid of reagent cards. */
export function ReagentPantry({ reagents, stockById, slots, onAdd }: ReagentPantryProps) {
  const rows = reagents.map((reagent) => {
    const total = stockById.get(reagent.id) ?? 0;
    const available = availableStock(total, slots, reagent.id);
    const canAdd = canAddReagent(total, slots, reagent.id);
    // Out of stock takes precedence over "slots full" as the stated reason.
    const reason = canAdd ? null : available === 0 ? 'Out of stock' : 'All 3 rune slots are filled';
    return { reagent, available, canAdd, reason };
  });
  const availableTotal = rows.reduce((sum, r) => sum + r.available, 0);

  return (
    <section className="reagent-pantry" aria-labelledby="reagent-pantry-title">
      <header className="reagent-pantry__header">
        <h2 id="reagent-pantry-title" className="reagent-pantry__title">
          Arcane Reagents Pantry
        </h2>
        <span className="reagent-pantry__count">{`${availableTotal} Available`}</span>
      </header>
      <ul className="reagent-pantry__grid">
        {rows.map(({ reagent, available, canAdd, reason }) => {
          const reasonId = `reagent-reason-${reagent.id}`;
          return (
            <li key={reagent.id} className="reagent-card">
              <h3 className="reagent-card__name">{reagent.name}</h3>
              <p className="reagent-card__effect">{reagent.effect}</p>
              <div className="reagent-card__footer">
                <span className="reagent-card__stock">{`Stock: ${available}`}</span>
                <button
                  type="button"
                  className="reagent-card__add"
                  aria-label={`Add ${reagent.name} to cauldron`}
                  aria-describedby={reason ? reasonId : undefined}
                  disabled={!canAdd}
                  onClick={() => onAdd(reagent.id)}
                >
                  <span aria-hidden="true">+</span>
                </button>
              </div>
              {reason && (
                <p id={reasonId} className="reagent-card__reason">
                  {reason}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default ReagentPantry;
