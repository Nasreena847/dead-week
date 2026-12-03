import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { subjectCode, nextUnstudiedTopic } from './subjectCode';
import type { Topic } from '../types';

const topic = (name: string, studied: boolean): Topic => ({ id: name, name, studied });

describe('subjectCode', () => {
  it('handles names without digits', () => {
    expect(subjectCode('Biology')).toBe('BIO');
  });
  it('uses the first digit run when there are several', () => {
    expect(subjectCode('Calc 2 and 101')).toBe('CAL2');
  });
  it('handles fewer than 3 letters', () => {
    expect(subjectCode('Ab 7')).toBe('AB7');
  });
  it('ignores non-ASCII letters', () => {
    expect(subjectCode('Éco Ñu 3')).toBe('COU3');
  });
});

describe('nextUnstudiedTopic', () => {
  it('returns "All rites performed" for an empty list', () => {
    expect(nextUnstudiedTopic([])).toBe('All rites performed');
  });
  it('returns the first unstudied topic', () => {
    expect(nextUnstudiedTopic([topic('a', true), topic('b', false), topic('c', false)])).toBe('b');
  });
});

describe('Feature: grimoire-dashboard, Property 10: subject code derivation is deterministic and bounded', () => {
  it('is deterministic and matches /^[A-Z]{0,3}[0-9]*$/ (Validates: Requirements 5.3, 5.8)', () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 100 }), (name) => {
        const code = subjectCode(name);
        expect(subjectCode(name)).toBe(code);
        expect(code).toMatch(/^[A-Z]{0,3}[0-9]*$/);
      }),
      { numRuns: 100 },
    );
  });
});

describe('Feature: grimoire-dashboard, Property 11: next-ritual selection matches the first unstudied topic', () => {
  it('returns first unstudied name or "All rites performed" (Validates: Requirements 5.9)', () => {
    fc.assert(
      fc.property(
        fc.array(fc.record({ id: fc.uuid(), name: fc.string({ minLength: 1, maxLength: 20 }), studied: fc.boolean() }), {
          maxLength: 20,
        }),
        (topics) => {
          const first = topics.find((t) => !t.studied);
          expect(nextUnstudiedTopic(topics)).toBe(first ? first.name : 'All rites performed');
        },
      ),
      { numRuns: 100 },
    );
  });
});
