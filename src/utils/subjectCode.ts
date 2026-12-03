import type { Topic } from '../types';

/** First 3 ASCII letters uppercased + first digit run, e.g. "Calc 2" -> "CAL2". */
export function subjectCode(name: string): string {
  const letters = (name.match(/[A-Za-z]/g) ?? []).slice(0, 3).join('').toUpperCase();
  const digits = name.match(/[0-9]+/);
  return letters + (digits ? digits[0] : '');
}

/** Name of the first unstudied topic, or "All rites performed" when none remain. */
export function nextUnstudiedTopic(topics: readonly Topic[]): string {
  const next = topics.find((t) => !t.studied);
  return next ? next.name : 'All rites performed';
}
