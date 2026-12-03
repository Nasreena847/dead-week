import { useRef } from 'react';
import type { KeyboardEvent } from 'react';
import { FORMULAS } from '../utils/formulas';
import { moveTabIndex } from '../utils/tabNav';
import '../styles/formulaPanel.css';

export interface FormulaPanelProps {
  activeFormulaId: string;
  onSelect(formulaId: string): void;
}

type NavKey = 'ArrowLeft' | 'ArrowRight' | 'Home' | 'End';
const NAV_KEYS: readonly string[] = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];

/** "Ancient Formula Target" panel: WAI-ARIA tabs with roving tabindex. */
export default function FormulaPanel({ activeFormulaId, onSelect }: FormulaPanelProps) {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const found = FORMULAS.findIndex((f) => f.id === activeFormulaId);
  const activeIndex = found >= 0 ? found : 0;
  const formula = FORMULAS[activeIndex];

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!NAV_KEYS.includes(e.key)) return;
    e.preventDefault();
    const next = moveTabIndex(activeIndex, e.key as NavKey, FORMULAS.length);
    onSelect(FORMULAS[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <section className="formula-panel" aria-labelledby="formula-panel-title">
      <header className="formula-panel__header">
        <h2 id="formula-panel-title" className="formula-panel__title">
          ANCIENT FORMULA TARGET
        </h2>
        <span className="formula-panel__chip">+150 Focus XP</span>
      </header>

      <div className="formula-panel__tabs" role="tablist" aria-label="Ancient formulas">
        {FORMULAS.map((f, i) => {
          const selected = i === activeIndex;
          return (
            <button
              key={f.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`formula-tab-${f.id}`}
              aria-selected={selected}
              aria-controls="formula-tabpanel"
              tabIndex={selected ? 0 : -1}
              className={`formula-panel__tab${selected ? ' formula-panel__tab--active' : ''}`}
              onClick={() => onSelect(f.id)}
              onKeyDown={handleKeyDown}
            >
              {f.tabLabel}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id="formula-tabpanel"
        aria-labelledby={`formula-tab-${formula.id}`}
        className="formula-panel__card"
      >
        <h3 className="formula-panel__name">
          {formula.name} (Rank {formula.rank})
        </h3>
        <p className="formula-panel__desc">{formula.description}</p>
        <p className="formula-panel__optimal">{formula.optimalLine}</p>
      </div>
    </section>
  );
}
