import type { Subject } from '../types';

export interface BurdenStats {
  percent: number;
  purged: number;
  milestonesLeft: number;
}

// MOCK: shown when there are no topics at all.
const MOCK_STATS: BurdenStats = { percent: 64, purged: 9, milestonesLeft: 5 };

/** Overall progress across all subjects. Falls back to mock values with 0 topics. */
export function burdenStats(subjects: readonly Subject[]): BurdenStats {
  let total = 0;
  let studied = 0;
  let milestonesLeft = 0;
  for (const s of subjects) {
    let hasUnstudied = false;
    for (const t of s.topics) {
      total += 1;
      if (t.studied) studied += 1;
      else hasUnstudied = true;
    }
    if (hasUnstudied) milestonesLeft += 1;
  }
  if (total === 0) return { ...MOCK_STATS };
  return {
    percent: Math.round((100 * studied) / total),
    purged: studied,
    milestonesLeft,
  };
}
