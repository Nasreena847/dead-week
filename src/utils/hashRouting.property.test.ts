import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { hashForPage, pageFromHash } from './hashRouting';
import type { PageId } from '../types';

const ALL_PAGES: PageId[] = ['grimoire', 'tombstones', 'cauldron', 'witching', 'coven'];

// Feature: cauldron-page, Property 1: Hash-to-page mapping is total and exact
// **Validates: Requirements 1.3, 1.4**
describe('hash routing property', () => {
  it('maps the two known hashes exactly and every other string to grimoire', () => {
    expect(pageFromHash('#/cauldron')).toBe('cauldron');
    expect(pageFromHash('#/tombstones')).toBe('tombstones');
    expect(pageFromHash('#/witching')).toBe('witching');
    expect(pageFromHash('#/coven')).toBe('coven');
    for (const h of ['', '#', '#/x']) expect(pageFromHash(h)).toBe('grimoire');

    fc.assert(
      fc.property(
        fc.oneof(fc.string(), fc.string().map((s) => `#/${s}`), fc.string().map((s) => `#${s}`)),
        (hash) => {
          const expected =
            hash === '#/cauldron'
              ? 'cauldron'
              : hash === '#/tombstones'
                ? 'tombstones'
                : hash === '#/witching'
                  ? 'witching'
                  : hash === '#/coven'
                    ? 'coven'
                    : 'grimoire';
          expect(pageFromHash(hash)).toBe(expected);
        },
      ),
      { numRuns: 200 },
    );
  });

  it('round-trips: pageFromHash(hashForPage(p)) === p', () => {
    fc.assert(
      fc.property(fc.constantFrom(...ALL_PAGES), (page) => {
        expect(pageFromHash(hashForPage(page))).toBe(page);
      }),
      { numRuns: 100 },
    );
  });
});
