/** Maximum length (after trimming) of a subject name or topic chip. */
const MAX_LENGTH = 100;

/**
 * Validates a topic chip against the current chips.
 * Input is trimmed; duplicates are detected ignoring case.
 *
 * @returns An error message, or `null` when the chip is acceptable.
 */
export function validateChip(
  text: string,
  chips: readonly string[],
): string | null {
  const trimmed = text.trim();
  if (trimmed.length === 0) return 'Topic name cannot be empty.';
  if (trimmed.length > MAX_LENGTH) return 'Topic name cannot exceed 100 characters.';
  const lower = trimmed.toLowerCase();
  if (chips.some((c) => c.trim().toLowerCase() === lower)) {
    return 'A topic with that name already exists.';
  }
  return null;
}

/**
 * Returns a new list with the trimmed text appended, or `null` if rejected.
 */
export function addChip(
  chips: readonly string[],
  text: string,
): string[] | null {
  if (validateChip(text, chips) !== null) return null;
  return [...chips, text.trim()];
}

/** Returns a new list without the chip at `index`; out-of-range indexes change nothing. */
export function removeChipAt(
  chips: readonly string[],
  index: number,
): string[] {
  if (!Number.isInteger(index) || index < 0 || index >= chips.length) {
    return [...chips];
  }
  return chips.filter((_, i) => i !== index);
}

/** Validates a subject name: trimmed length must be 1 to 100. */
export function validateSubjectName(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length === 0) return 'Subject name cannot be empty.';
  if (trimmed.length > MAX_LENGTH) return 'Subject name cannot exceed 100 characters.';
  return null;
}

/** Validates an exam date: must be a real calendar date in `YYYY-MM-DD` form. */
export function validateExamDate(value: string): string | null {
  const message = 'Enter a valid exam date (YYYY-MM-DD).';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return message;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  // Build via setUTCFullYear so years 0-99 are not remapped to 1900-1999;
  // then check the date did not roll over (e.g. 2024-02-30 -> March 1).
  const d = new Date(0);
  d.setUTCFullYear(year, month - 1, day);
  const real =
    d.getUTCFullYear() === year &&
    d.getUTCMonth() === month - 1 &&
    d.getUTCDate() === day;
  return real ? null : message;
}
