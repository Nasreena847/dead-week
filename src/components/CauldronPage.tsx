import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BrewRequest, BrewResult, IngredientKey } from '../utils/gameStore';
import {
  addReagentToSlots,
  canAddReagent,
  canBrew,
  decayStability,
  manaFor,
  purgeSlots,
  rankFor,
  remainingCaption,
  removeFromSlot,
  stirStability,
  type RuneSlotValue,
} from '../utils/cauldron';
import { DEMO_REAGENT_INITIAL_STOCK, REAGENTS } from '../utils/reagents';
import { FORMULAS } from '../utils/formulas';
import { useBreakTimer } from '../hooks/useBreakTimer';
import { useBubblingSound } from '../hooks/useBubblingSound';
import { BreakTimer } from './BreakTimer';
import { CasperAlchemistBubble } from './CasperAlchemistBubble';
import { HeatGauge } from './HeatGauge';
import CauldronScene from './CauldronScene';
import { RuneSlots } from './RuneSlots';
import FormulaPanel from './FormulaPanel';
import { ReagentPantry } from './ReagentPantry';
import BrewActionBar from './BrewActionBar';
import '../styles/cauldronPage.css';

export interface CauldronPageProps {
  xp: number;
  brewsDrunk: number;
  ingredients: Record<IngredientKey, number>;
  reducedMotion: boolean;
  onBrew(request: BrewRequest): BrewResult;
  onReturn(): void;
  onToast(message: string): void;
}

const INITIAL_STABILITY = 74;
const DECAY_INTERVAL_MS = 5000;
const BREW_XP = 150;
const REAGENTS_BY_ID: ReadonlyMap<string, (typeof REAGENTS)[number]> = new Map(
  REAGENTS.map((r) => [r.id, r]),
);

/** Fixed starting stock for every demo reagent (mock, local only). */
function initialDemoStock(): Record<string, number> {
  const stock: Record<string, number> = {};
  for (const r of REAGENTS) if (r.kind === 'demo') stock[r.id] = DEMO_REAGENT_INITIAL_STOCK;
  return stock;
}

/** "Hearth & Bubbling SFX" toggle chip. */
function HearthSfxToggle({ enabled, onToggle }: { enabled: boolean; onToggle(): void }) {
  return (
    <button
      type="button"
      className={`cauldron-page__sfx${enabled ? ' cauldron-page__sfx--on' : ''}`}
      aria-pressed={enabled}
      onClick={onToggle}
    >
      Hearth &amp; Bubbling SFX
    </button>
  );
}

/** The Haunted Cauldron page. All brewing state is local and never persisted. */
export default function CauldronPage({
  xp,
  brewsDrunk,
  ingredients,
  reducedMotion,
  onBrew,
  onReturn,
  onToast,
}: CauldronPageProps) {
  const [stability, setStability] = useState(INITIAL_STABILITY);
  const [slots, setSlots] = useState<RuneSlotValue[]>([null, null, null]);
  const [demoStock, setDemoStock] = useState<Record<string, number>>(initialDemoStock);
  const [activeFormulaId, setActiveFormulaId] = useState(FORMULAS[0].id);
  const [stirKey, setStirKey] = useState(0);

  const timer = useBreakTimer({ onComplete: () => onToast('Break over! Back to the grimoire.') });
  const sound = useBubblingSound({ onError: onToast });

  // Slow stability decay: -1 every 5s while mounted.
  useEffect(() => {
    const id = setInterval(() => setStability(decayStability), DECAY_INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  /** Total stock per reagent id: real from the store, demo from local state. */
  const stockById = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of REAGENTS) {
      map.set(r.id, r.kind === 'real' && r.ingredientKey ? ingredients[r.ingredientKey] : (demoStock[r.id] ?? 0));
    }
    return map;
  }, [ingredients, demoStock]);

  const filledCount = slots.filter((s) => s !== null).length;
  const mana = manaFor(xp, brewsDrunk);
  const rank = rankFor(mana);

  const handleStir = useCallback(() => {
    setStability(stirStability);
    setStirKey((k) => k + 1);
  }, []);

  const handleAdd = useCallback(
    (reagentId: string) => {
      setSlots((prev) =>
        canAddReagent(stockById.get(reagentId) ?? 0, prev, reagentId)
          ? addReagentToSlots(prev, reagentId)
          : prev,
      );
    },
    [stockById],
  );

  const handleRemove = useCallback((index: number) => setSlots((prev) => removeFromSlot(prev, index)), []);
  const handlePurge = useCallback(() => setSlots((prev) => purgeSlots(prev)), []);

  const handleBrew = useCallback(() => {
    if (!canBrew(filledCount, stability).ok) return;
    // One unit per filled real-reagent slot; demo reagents never touch the store.
    const consume: Partial<Record<IngredientKey, number>> = {};
    const demoUsed: Record<string, number> = {};
    for (const id of slots) {
      if (id === null) continue;
      const reagent = REAGENTS_BY_ID.get(id);
      if (!reagent) continue;
      if (reagent.kind === 'real' && reagent.ingredientKey) {
        consume[reagent.ingredientKey] = (consume[reagent.ingredientKey] ?? 0) + 1;
      } else {
        demoUsed[id] = (demoUsed[id] ?? 0) + 1;
      }
    }
    const result = onBrew({ consume, xpAward: BREW_XP });
    if (result.ok) {
      setDemoStock((prev) => {
        const next = { ...prev };
        for (const [id, n] of Object.entries(demoUsed)) next[id] = Math.max(0, (next[id] ?? 0) - n);
        return next;
      });
      setSlots((prev) => purgeSlots(prev));
      onToast(`Brewed! +${BREW_XP} Focus XP.`);
    } else {
      const missing = REAGENTS.find((r) => r.ingredientKey === result.missingIngredientKey);
      onToast(`Brew failed: not enough ${missing?.name ?? 'reagents'}.`);
    }
  }, [filledCount, stability, slots, onBrew, onToast]);

  return (
    <div className="cauldron-page">
      <h1 id="cauldron-page-title" className="cauldron-page__title" tabIndex={-1}>
        Haunted Cauldron
      </h1>

      <div className="cauldron-page__header-row">
        <BreakTimer label={timer.label} running={timer.running} onToggle={timer.toggle} onReset={timer.reset} />
        <HearthSfxToggle enabled={sound.enabled} onToggle={sound.toggle} />
        <div className="cauldron-page__mana">
          <span className="cauldron-page__mana-value">{mana}</span>
          <span className="cauldron-page__mana-label">Mana</span>
          <span className="cauldron-page__rank">
            Rank {rank.number} {rank.title}
          </span>
        </div>
        <CasperAlchemistBubble filledCount={filledCount} />
      </div>

      <div className="cauldron-page__columns">
        <div className="cauldron-page__col cauldron-page__col--left">
          <HeatGauge stability={stability} onStir={handleStir} />
          <section className="cauldron-page__scene-panel" aria-label="Cauldron">
            <CauldronScene stability={stability} stirKey={stirKey} reducedMotion={reducedMotion} />
            <p className="cauldron-page__caption" role="status" aria-live="polite">
              {remainingCaption(3 - filledCount)}
            </p>
          </section>
          <RuneSlots slots={slots} reagentsById={REAGENTS_BY_ID} onRemove={handleRemove} onPurge={handlePurge} />
        </div>
        <div className="cauldron-page__col cauldron-page__col--right">
          <FormulaPanel activeFormulaId={activeFormulaId} onSelect={setActiveFormulaId} />
          <ReagentPantry reagents={REAGENTS} stockById={stockById} slots={slots} onAdd={handleAdd} />
        </div>
      </div>

      <BrewActionBar filledCount={filledCount} stability={stability} onBrew={handleBrew} onReturn={onReturn} />
    </div>
  );
}
