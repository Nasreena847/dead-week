import type { Ingredients } from '../utils/gameStore';
import '../styles/cauldron.css';

export interface HauntedCauldronProps {
  ingredients: Ingredients;
  onDrink(): void;
}

const SHELF: ReadonlyArray<{ key: keyof Ingredients; label: string; icon: string }> = [
  { key: 'eyeOfNewt', label: 'Eye of Newt', icon: '👁' },
  { key: 'coldBrew', label: 'Cold Brew', icon: '☕' },
  { key: 'pumpkinAsh', label: 'Pumpkin Ash', icon: '🎃' },
];

export function HauntedCauldron({ ingredients, onDrink }: HauntedCauldronProps) {
  // Derived here so the button state can never disagree with the counts.
  const missing = SHELF.filter((i) => ingredients[i.key] < 1).map((i) => i.label);
  const canDrink = missing.length === 0;

  return (
    <section id="cauldron" className="cauldron" aria-labelledby="cauldron-title">
      <h2 id="cauldron-title" className="cauldron__title">
        Haunted Cauldron
      </h2>
      <p className="cauldron__subtitle">Brew cognitive potions for study breaks</p>

      <div className="cauldron__panel">
        <span className="cauldron__label">ACTIVE CONCOCTION</span>
        <span className="cauldron__elixir">Elixir of Focus +15% retention</span>
      </div>

      <div>
        <span className="cauldron__label">INGREDIENT SHELF</span>
        <ul className="cauldron__shelf">
          {SHELF.map((i) => (
            <li key={i.key} className="cauldron__tile">
              <span className="cauldron__icon" aria-hidden="true">
                {i.icon}
              </span>
              <span className="cauldron__name">{i.label}</span>
              <span className="cauldron__count">x{ingredients[i.key]}</span>
            </li>
          ))}
        </ul>
      </div>

      <button
        type="button"
        className="cauldron__btn"
        disabled={!canDrink}
        aria-describedby={canDrink ? undefined : 'cauldron-missing'}
        onClick={onDrink}
      >
        Stir Cauldron &amp; Drink (+10 min trance)
      </button>
      {!canDrink && (
        <p id="cauldron-missing" className="cauldron__missing">
          Missing: {missing.join(', ')}
        </p>
      )}
    </section>
  );
}
