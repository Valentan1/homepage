import { useMemo, useState } from 'react';
import { Bookmark, Category, ThemeConfig } from '../types';
import { Plus, Pencil, Trash2, FolderPlus, ExternalLink, X } from 'lucide-react';

interface BookmarkManagerProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  theme: ThemeConfig;
  onAddCategory: () => void;
  onEditCategory: (id: string, title: string) => void;
  onDeleteCategory: (id: string) => void;
  onAddBookmark: (categoryId: string) => void;
  onEditBookmark: (categoryId: string, bookmark: Bookmark) => void;
  onDeleteBookmark: (categoryId: string, bookmarkId: string) => void;
  onMoveBookmark: (fromCategoryId: string, bookmarkId: string, toCategoryId: string) => void;
}

export default function BookmarkManager({
  isOpen, onClose, categories, theme, onAddCategory, onEditCategory,
  onDeleteCategory, onAddBookmark, onEditBookmark, onDeleteBookmark, onMoveBookmark,
}: BookmarkManagerProps) {
  const [filter, setFilter] = useState('');
  const total = useMemo(() => categories.reduce((sum, cat) => sum + cat.bookmarks.length, 0), [categories]);

  if (!isOpen) return null;

  const normalizedFilter = filter.trim().toLowerCase();

  return (
    <div className="fixed inset-0 z-[900] bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Bookmark Manager"
        className={`w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl border ${theme.cardBg} flex flex-col`}
        style={{ borderColor: `${theme.accentColor}55`, boxShadow: `0 0 35px ${theme.accentColor}22` }}
      >
        <header className="flex items-center justify-between gap-3 p-5 border-b border-white/10">
          <div>
            <h2 className="text-sm font-mono font-bold tracking-widest text-white uppercase">Bookmark Manager</h2>
            <p className="text-[10px] font-mono opacity-50 mt-1">{categories.length} categories // {total} bookmarks</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close bookmark manager" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white">
            <X size={18} />
          </button>
        </header>

        <div className="p-4 sm:p-5 border-b border-white/10 flex flex-col sm:flex-row gap-3">
          <input
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder="Filter categories or bookmarks..."
            className={`flex-1 min-w-0 rounded-lg border px-3 py-2 text-xs font-mono outline-none ${theme.inputBg} ${theme.textNormal}`}
            style={{ borderColor: `${theme.accentColor}33` }}
          />
          <button type="button" onClick={onAddCategory} className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-mono font-bold text-black" style={{ backgroundColor: theme.accentColor }}>
            <FolderPlus size={14} /> Add Category
          </button>
        </div>

        <div className="overflow-y-auto custom-scrollbar p-4 sm:p-5 space-y-4">
          {categories.filter(cat => !normalizedFilter || cat.title.toLowerCase().includes(normalizedFilter) || cat.bookmarks.some(bm => bm.name.toLowerCase().includes(normalizedFilter) || bm.url.toLowerCase().includes(normalizedFilter))).map(category => (
            <article key={category.id} className="rounded-xl border border-white/10 bg-black/20 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-white/5">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-white">{category.title} <span className="opacity-40">({category.bookmarks.length})</span></h3>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => onAddBookmark(category.id)} title="Add bookmark" className="p-2 rounded-lg hover:bg-white/10" style={{ color: theme.accentColor }}><Plus size={16} /></button>
                  <button type="button" onClick={() => onEditCategory(category.id, category.title)} title="Rename category" className="p-2 rounded-lg text-white/60 hover:bg-white/10 hover:text-white"><Pencil size={14} /></button>
                  <button type="button" onClick={() => onDeleteCategory(category.id)} title="Delete category" className="p-2 rounded-lg text-red-300/70 hover:bg-red-500/10 hover:text-red-300"><Trash2 size={14} /></button>
                </div>
              </div>

              {category.bookmarks.length === 0 ? (
                <p className="px-4 py-4 text-[11px] font-mono opacity-40 italic">No bookmarks in this category yet.</p>
              ) : (
                <div className="divide-y divide-white/5">
                  {category.bookmarks.filter(bm => !normalizedFilter || category.title.toLowerCase().includes(normalizedFilter) || bm.name.toLowerCase().includes(normalizedFilter) || bm.url.toLowerCase().includes(normalizedFilter)).map(bookmark => (
                    <div key={bookmark.id} className="flex flex-col sm:flex-row sm:items-center gap-2 px-4 py-3">
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-mono text-white truncate">{bookmark.name}</div>
                        <a href={bookmark.url} target="_blank" rel="noopener noreferrer" className="text-[10px] font-mono opacity-50 hover:opacity-100 truncate inline-flex items-center gap-1 max-w-full">
                          {bookmark.url} <ExternalLink size={10} />
                        </a>
                      </div>
                      <div className="flex items-center gap-1 flex-wrap">
                        {categories.length > 1 && (
                          <select
                            aria-label={`Move ${bookmark.name} to another category`}
                            value={category.id}
                            onChange={(event) => onMoveBookmark(category.id, bookmark.id, event.target.value)}
                            className="max-w-[150px] rounded-md border border-white/10 bg-black/40 px-2 py-1.5 text-[10px] font-mono text-white"
                          >
                            {categories.map(target => <option key={target.id} value={target.id} disabled={target.id === category.id}>{target.title}</option>)}
                          </select>
                        )}
                        <button type="button" onClick={() => onEditBookmark(category.id, bookmark)} title="Edit bookmark" className="p-2 rounded-lg text-white/60 hover:bg-white/10 hover:text-white"><Pencil size={14} /></button>
                        <button type="button" onClick={() => { if (window.confirm(`Delete bookmark "${bookmark.name}"?`)) onDeleteBookmark(category.id, bookmark.id); }} title="Delete bookmark" className="p-2 rounded-lg text-red-300/70 hover:bg-red-500/10 hover:text-red-300"><Trash2 size={14} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </article>
          ))}
          {categories.length === 0 && <p className="text-center py-12 text-xs font-mono opacity-50">No categories yet. Add one to get started.</p>}
        </div>
        <footer className="p-3 border-t border-white/10 text-[10px] font-mono opacity-40 text-center">Changes are saved automatically in this browser.</footer>
      </section>
    </div>
  );
}
