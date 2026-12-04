import type { PageId } from '../types';

// Map (not a plain object) so inherited keys like 'valueOf' or '__proto__' never match.
const HASH_TO_PAGE = new Map<string, PageId>([
  ['#/tombstones', 'tombstones'],
  ['#/cauldron', 'cauldron'],
  ['#/witching', 'witching'],
  ['#/coven', 'coven'],
]);

/** Any unrecognized hash (including '') resolves to the Grimoire page. */
export function pageFromHash(hash: string): PageId {
  return HASH_TO_PAGE.get(hash) ?? 'grimoire';
}

/** Hash for a page; the Grimoire uses an empty hash. */
export function hashForPage(page: PageId): string {
  if (page === 'tombstones') return '#/tombstones';
  if (page === 'cauldron') return '#/cauldron';
  if (page === 'witching') return '#/witching';
  if (page === 'coven') return '#/coven';
  return '';
}
