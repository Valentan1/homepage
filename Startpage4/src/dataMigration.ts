import { Bookmark, Category } from './types';

/** Upgrade V3/legacy bookmark records to Startpage4's ID-based data shape. */
export function createRecordId(prefix: 'cat' | 'bm'): string {
  const randomPart =
    typeof globalThis.crypto !== 'undefined' &&
    typeof globalThis.crypto.randomUUID === 'function'
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  return `${prefix}-${randomPart}`;
}

export function normalizeHomepageData(value: unknown): Category[] {
  if (!Array.isArray(value)) return [];

  const categoryIds = new Set<string>();
  const bookmarkIds = new Set<string>();

  return value
    .filter((item): item is Record<string, unknown> => !!item && typeof item === 'object' && !Array.isArray(item))
    .map((rawCategory): Category => {
      let id = typeof rawCategory.id === 'string' ? rawCategory.id.trim() : '';
      if (!id || categoryIds.has(id)) {
        do { id = createRecordId('cat'); } while (categoryIds.has(id));
      }
      categoryIds.add(id);

      const rawBookmarks = Array.isArray(rawCategory.bookmarks) ? rawCategory.bookmarks : [];
      const bookmarks = rawBookmarks
        .filter((item): item is Record<string, unknown> => !!item && typeof item === 'object' && !Array.isArray(item))
        .map((rawBookmark): Bookmark | null => {
          const name = typeof rawBookmark.name === 'string' ? rawBookmark.name.trim()
            : typeof rawBookmark.title === 'string' ? rawBookmark.title.trim() : '';
          const url = typeof rawBookmark.url === 'string' ? rawBookmark.url.trim()
            : typeof rawBookmark.href === 'string' ? rawBookmark.href.trim() : '';
          if (!name || !url) return null;

          let bookmarkId = typeof rawBookmark.id === 'string' ? rawBookmark.id.trim() : '';
          if (!bookmarkId || bookmarkIds.has(bookmarkId)) {
            do { bookmarkId = createRecordId('bm'); } while (bookmarkIds.has(bookmarkId));
          }
          bookmarkIds.add(bookmarkId);
          return { ...rawBookmark, id: bookmarkId, name, url } as Bookmark;
        })
        .filter((bookmark): bookmark is Bookmark => bookmark !== null);

      return {
        ...rawCategory,
        id,
        title: typeof rawCategory.title === 'string' ? rawCategory.title
          : typeof rawCategory.name === 'string' ? rawCategory.name : 'Untitled Category',
        isOpen: typeof rawCategory.isOpen === 'boolean' ? rawCategory.isOpen : true,
        bookmarks,
      } as Category;
    });
}
