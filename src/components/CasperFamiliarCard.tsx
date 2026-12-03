import type { Subject } from '../types';
import { nearestExamSubject } from '../utils/witchingHour';
import { tMinusLabel } from '../utils/countdownParts';
import { WispSprite } from './WispSprite';
import '../styles/casperFamiliarCard.css';

export interface CasperFamiliarCardProps {
  subjects: Subject[];
  now: Date;
  onToast: (message: string) => void;
}

// Mock content: quote template text and toast message are static; subject name and T-minus are real.
const NO_EXAM_QUOTE = 'No rites loom yet. Carve a tombstone and I shall watch the clock for you.';
const WARD_TOAST = '+5% Mana Ward granted (for show — nothing is saved)';

function buildQuote(subjects: Subject[], now: Date): string {
  const exam = nearestExamSubject(subjects, now);
  if (!exam) return NO_EXAM_QUOTE;
  // Same clamp as the countdown helpers: an exam dated today shows 0h 0m once midnight has passed.
  const ms = Math.max(0, Date.parse(exam.examDate) - now.getTime());
  return `The ${exam.name} rite looms — ${tMinusLabel(ms)} until the gate opens.`;
}

/** "Casper the Familiar" widget: wisp avatar, nearest-exam quote, and a show-only ward button. */
export function CasperFamiliarCard({ subjects, now, onToast }: CasperFamiliarCardProps) {
  return (
    <section className="casper-familiar" aria-labelledby="casper-familiar-title">
      <div className="casper-familiar__sprite">
        <WispSprite mood="calm" />
      </div>
      <div className="casper-familiar__body">
        <div className="casper-familiar__head">
          <h3 id="casper-familiar-title" className="casper-familiar__title">
            Casper the Familiar
          </h3>
          <span className="casper-familiar__tag">Grimoire Guide</span>
        </div>
        <p className="casper-familiar__quote" aria-live="polite">
          {buildQuote(subjects, now)}
        </p>
        <button
          type="button"
          className="casper-familiar__button"
          onClick={() => onToast(WARD_TOAST)}
        >
          Grant +5% Mana Ward
        </button>
      </div>
    </section>
  );
}
