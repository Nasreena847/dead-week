export interface CountdownParts {
  days: number;
  hours: number;
  mins: number;
  secs: number;
}

const SEC_MS = 1000;
const MIN_MS = 60 * SEC_MS;
const HOUR_MS = 60 * MIN_MS;
const DAY_MS = 24 * HOUR_MS;

/**
 * Splits a millisecond duration into days/hours/mins/secs (whole units, floored).
 * null, NaN, or <= 0 yields all zeros. Days are unbounded; the rest are below their modulus.
 */
export function countdownParts(msRemaining: number | null): CountdownParts {
  if (msRemaining === null || !Number.isFinite(msRemaining) || msRemaining <= 0) {
    return { days: 0, hours: 0, mins: 0, secs: 0 };
  }
  const days = Math.floor(msRemaining / DAY_MS);
  const hours = Math.floor((msRemaining % DAY_MS) / HOUR_MS);
  const mins = Math.floor((msRemaining % HOUR_MS) / MIN_MS);
  const secs = Math.floor((msRemaining % MIN_MS) / SEC_MS);
  return { days, hours, mins, secs };
}

/** "T-minus Xh Ym": X is total whole hours (days folded in), Y is remaining minutes. */
export function tMinusLabel(msRemaining: number): string {
  const { days, hours, mins } = countdownParts(msRemaining);
  return `T-minus ${days * 24 + hours}h ${mins}m`;
}
