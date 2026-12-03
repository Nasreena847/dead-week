import { formatDaysLeft } from '../utils/formatDaysLeft';

interface DaysLeftChipProps {
  examDate: string; // YYYY-MM-DD
}

/** Small pill showing how many days remain until the exam. */
export function DaysLeftChip({ examDate }: DaysLeftChipProps) {
  return <span className="days-left-chip">{formatDaysLeft(examDate)}</span>;
}
