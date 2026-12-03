/** Formats hours with one decimal, e.g. 6 -> "6.0 hrs". */
export function formatHours(hours: number): string {
  return `${hours.toFixed(1)} hrs`;
}
