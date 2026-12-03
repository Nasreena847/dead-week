const MS_PER_DAY = 86_400_000;

/** Index of `now`'s UTC calendar day within the week, or -1 if it is not in it. */
export function nowCardIndex(week: readonly Date[], now: Date): number {
  const today = Math.floor(now.getTime() / MS_PER_DAY);
  return week.findIndex((d) => Math.floor(d.getTime() / MS_PER_DAY) === today);
}
