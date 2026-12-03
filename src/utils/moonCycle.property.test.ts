import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { MOON_PHASES, DAY_THEMES, moonPhase, dayTheme } from './moonCycle';

// Feature: witching-hour-page, Property 4: Moon phase and day theme are deterministic and bounded
describe('moonCycle property', () => {
  it('moonPhase and dayTheme are deterministic and bounded', () => {
    // **Validates: Requirements 4.4, 4.9**
    fc.assert(
      fc.property(
        fc.date({ min: new Date('1900-01-01'), max: new Date('2200-01-01'), noInvalidDate: true }),
        (date) => {
          const phase = moonPhase(date);
          const theme = dayTheme(date);

          expect(moonPhase(new Date(date.getTime()))).toBe(phase);
          expect(dayTheme(new Date(date.getTime()))).toEqual(theme);

          expect(MOON_PHASES as readonly string[]).toContain(phase);
          expect(DAY_THEMES).toContainEqual(theme);

          expect(phase.length).toBeGreaterThan(0);
          expect(theme.title.length).toBeGreaterThan(0);
          expect(theme.vigilLabel.length).toBeGreaterThan(0);
        },
      ),
      { numRuns: 100 },
    );
  });
});
