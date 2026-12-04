const FORMATTER = new Intl.NumberFormat('en-US');

/** Formats a number with thousands separators: 1280 -> "1,280". */
export function formatCount(n: number): string {
  return FORMATTER.format(Number.isFinite(n) ? n : 0);
}
