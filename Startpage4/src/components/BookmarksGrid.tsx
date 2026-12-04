import { useState } from 'react';
import { 
  FolderPlus, Plus, Edit2, Trash2, ChevronDown, ChevronUp, ChevronRight, 
  ArrowUp, ArrowDown, ArrowLeft, ArrowRight, ExternalLink, Move 
} from 'lucide-react';
import { Category, Bookmark, StartpageSettings, ThemeConfig } from '../types';

interface BookmarksGridProps {
  categories: Category[];
  settings: StartpageSettings;
  theme: ThemeConfig;
  onToggleCategory: (id: string) => void;
  onAddCategory: () => void;
  onEditCategory: (id: string, currentTitle: string) => void;
  onDeleteCategory: (id: string) => void;
  onAddBookmark: (categoryId: string) => void;
  onEditBookmark: (categoryId: string, bookmark: Bookmark) => void;
  onDeleteBookmark: (categoryId: string, bookmarkId: string) => void;
  onSwapCategoryOrder: (index1: number, index2: number) => void;
  onSwapBookmarkOrder: (categoryId: string, index1: number, index2: number) => void;
}

export default function BookmarksGrid({
  categories,
  settings,
  theme,
  onToggleCategory,
  onAddCategory,
  onEditCategory,
  onDeleteCategory,
  onAddBookmark,
  onEditBookmark,
  onDeleteBookmark,
  onSwapCategoryOrder,
  onSwapBookmarkOrder,
}: BookmarksGridProps) {
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [hoveredBookmark, setHoveredBookmark] = useState<string | null>(null);

  // Helper to format bookmark URLs display
  const cleanUrl = (url: string) => {
    try {
      const hostname = new URL(url).hostname;
      return hostname.replace('www.', '');
    } catch {
      return url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
    }
  };

  const isLight = theme.id === 'clean-light' || theme.id === 'solarized-light';

  // 1. HORIZONTAL BAND LAYOUT RENDERER
  if (settings.layout === 'horizontal') {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 mb-12">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-sm font-mono font-bold uppercase tracking-widest text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: theme.accentColor }}></span>
            Bookmarks Deck
          </h2>
          <button
            onClick={onAddCategory}
            className="px-3.5 py-1.5 rounded-lg border text-xs font-mono flex items-center gap-1.5 transition-all duration-300 hover:scale-105 cursor-pointer text-white"
            style={{ 
              borderColor: `${theme.accentColor}44`,
              backgroundColor: `${theme.accentColor}11`
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = theme.accentColor;
              e.currentTarget.style.color = '#000';
              e.currentTarget.style.boxShadow = `0 0 15px ${theme.accentColor}`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = `${theme.accentColor}11`;
              e.currentTarget.style.color = '#fff';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            <FolderPlus size={13} /> Add Category
          </button>
        </div>

        {/* Scrollable container */}
        <div className="flex overflow-x-auto pb-4 gap-6 scrollbar-thin snap-x custom-scrollbar select-none">
          {categories.map((category, catIdx) => (
            <div
              key={category.id}
              className={`flex-shrink-0 w-[300px] p-5 rounded-2xl border transition-all duration-300 ${theme.cardBg} flex flex-col justify-between`}
              style={{ borderColor: `${theme.accentColor}22` }}
              onMouseEnter={() => setHoveredCategory(category.id)}
              onMouseLeave={() => setHoveredCategory(null)}
            >
              <div>
                {/* Header Row */}
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/5">
                  <div className="flex items-center gap-2 max-w-[180px]">
                    <span 
                      className="font-mono text-xs font-bold uppercase truncate tracking-wide"
                      style={{ color: theme.id === 'clean-light' ? '#0f172a' : '#ffffff' }}
                    >
                      {category.title}
                    </span>
                  </div>

                  {/* Reordering / Edit buttons */}
                  {hoveredCategory === category.id && (
                    <div className="flex items-center gap-1 opacity-80">
                      {catIdx > 0 && (
                        <button 
                          onClick={() => onSwapCategoryOrder(catIdx, catIdx - 1)}
                          className="p-1 rounded bg-white/5 hover:bg-white/10 transition-colors"
                          title="Move Left"
                        >
                          <ArrowLeft size={10} style={{ color: theme.accentColor }} />
                        </button>
                      )}
                      {catIdx < categories.length - 1 && (
                        <button 
                          onClick={() => onSwapCategoryOrder(catIdx, catIdx + 1)}
                          className="p-1 rounded bg-white/5 hover:bg-white/10 transition-colors"
                          title="Move Right"
                        >
                          <ArrowRight size={10} style={{ color: theme.accentColor }} />
                        </button>
                      )}
                      <button 
                        onClick={() => onEditCategory(category.id, category.title)}
                        className="p-1 rounded bg-white/5 hover:bg-white/10 transition-colors"
                        title="Rename"
                      >
                        <Edit2 size={10} style={{ color: theme.accentColor }} />
                      </button>
                      <button 
                        onClick={() => onDeleteCategory(category.id)}
                        className="p-1 rounded bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                        title="Delete Category"
                      >
                        <Trash2 size={10} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Bookmark lists */}
                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1 custom-scrollbar">
                  {category.bookmarks.map((bm, bmIdx) => (
                    <div
                      key={bm.id}
                      className="flex items-center justify-between p-2 rounded-lg bg-black/10 hover:bg-black/30 border border-white/5 transition-all group"
                      onMouseEnter={() => setHoveredBookmark(bm.id)}
                      onMouseLeave={() => setHoveredBookmark(null)}
                    >
                      <a
                        href={bm.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-mono truncate max-w-[180px] hover:underline"
                        style={{ color: theme.id === 'clean-light' ? '#334155' : '#cfcfff' }}
                      >
                        {bm.name}
                      </a>

                      {/* Bookmark Controls */}
                      {hoveredBookmark === bm.id ? (
                        <div className="flex items-center gap-1">
                          {bmIdx > 0 && (
                            <button
                              onClick={() => onSwapBookmarkOrder(category.id, bmIdx, bmIdx - 1)}
                              className="p-0.5 rounded bg-white/5 text-white/60 hover:text-white"
                            >
                              <ChevronUp size={10} />
                            </button>
                          )}
                          {bmIdx < category.bookmarks.length - 1 && (
                            <button
                              onClick={() => onSwapBookmarkOrder(category.id, bmIdx, bmIdx + 1)}
                              className="p-0.5 rounded bg-white/5 text-white/60 hover:text-white"
                            >
                              <ChevronDown size={10} />
                            </button>
                          )}
                          <button
                            onClick={() => onEditBookmark(category.id, bm)}
                            className="p-0.5 rounded bg-white/5 text-blue-400"
                          >
                            <Edit2 size={10} />
                          </button>
                          <button
                            onClick={() => onDeleteBookmark(category.id, bm.id)}
                            className="p-0.5 rounded bg-white/5 text-red-400"
                          >
                            <Trash2 size={10} />
                          </button>
                        </div>
                      ) : (
                        <ExternalLink size={10} className="opacity-30 group-hover:opacity-60 transition-opacity" />
                      )}
                    </div>
                  ))}
                  {category.bookmarks.length === 0 && (
                    <span className="text-[10px] font-mono opacity-40 italic block text-center py-2">No bookmarks loaded.</span>
                  )}
                </div>
              </div>

              {/* Add Bookmark Row */}
              <button
                onClick={() => onAddBookmark(category.id)}
                className="w-full mt-4 py-1.5 rounded-lg border border-dashed text-[10px] font-mono transition-colors hover:bg-white/5 flex items-center justify-center gap-1 cursor-pointer"
                style={{ borderColor: `${theme.accentColor}33`, color: theme.accentColor }}
              >
                <Plus size={10} /> Add Bookmark
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 2. DEFAULT & GRID LAYOUT RENDERER
  return (
    <div className="w-full max-w-7xl mx-auto px-4 mb-12">
      {/* Category header controls */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-white flex items-center gap-2">
          <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: theme.accentColor }}></span>
          Neural Bookmarks Deck
        </h2>
        <button
          onClick={onAddCategory}
          className="px-3.5 py-1.5 rounded-lg border text-xs font-mono flex items-center gap-1.5 transition-all duration-300 hover:scale-105 cursor-pointer text-white"
          style={{ 
            borderColor: `${theme.accentColor}44`,
            backgroundColor: `${theme.accentColor}11`
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = theme.accentColor;
            e.currentTarget.style.color = '#000';
            e.currentTarget.style.boxShadow = `0 0 15px ${theme.accentColor}`;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = `${theme.accentColor}11`;
            e.currentTarget.style.color = '#fff';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          <FolderPlus size={13} /> Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {categories.map((category, catIdx) => (
          <div
            key={category.id}
            className={`p-5 rounded-2xl border transition-all duration-300 relative ${theme.cardBg} ${theme.cardBorder}`}
            style={{ 
              boxShadow: hoveredCategory === category.id ? `0 0 20px ${theme.accentColor}1a` : 'none'
            }}
            onMouseEnter={() => setHoveredCategory(category.id)}
            onMouseLeave={() => setHoveredCategory(null)}
          >
            {/* Header section */}
            <div 
              className="flex items-center justify-between mb-3 border-b border-white/5 pb-2 cursor-pointer select-none"
              onClick={() => onToggleCategory(category.id)}
            >
              <div className="flex items-center gap-1.5 max-w-[170px]">
                {category.isOpen ? (
                  <ChevronDown size={14} style={{ color: theme.accentColor }} />
                ) : (
                  <ChevronRight size={14} style={{ color: theme.accentColor }} />
                )}
                <span 
                  className="font-mono text-xs font-bold uppercase tracking-wide truncate"
                  style={{ color: theme.id === 'clean-light' ? '#0f172a' : '#ffffff' }}
                >
                  {category.title}
                </span>
              </div>

              {/* Category Controls on hover */}
              {hoveredCategory === category.id && (
                <div 
                  className="flex items-center gap-1 opacity-80 animate-fadeIn"
                  onClick={(e) => e.stopPropagation()}
                >
                  {catIdx > 0 && (
                    <button 
                      onClick={() => onSwapCategoryOrder(catIdx, catIdx - 1)}
                      className="p-1 rounded bg-white/5 hover:bg-white/10 transition-colors"
                      title="Move Up"
                    >
                      <ChevronUp size={11} style={{ color: theme.accentColor }} />
                    </button>
                  )}
                  {catIdx < categories.length - 1 && (
                    <button 
                      onClick={() => onSwapCategoryOrder(catIdx, catIdx + 1)}
                      className="p-1 rounded bg-white/5 hover:bg-white/10 transition-colors"
                      title="Move Down"
                    >
                      <ChevronDown size={11} style={{ color: theme.accentColor }} />
                    </button>
                  )}
                  <button 
                    onClick={() => onEditCategory(category.id, category.title)}
                    className="p-1 rounded bg-white/5 hover:bg-white/10 transition-colors"
                    title="Rename"
                  >
                    <Edit2 size={10} style={{ color: theme.accentColor }} />
                  </button>
                  <button 
                    onClick={() => onDeleteCategory(category.id)}
                    className="p-1 rounded bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                    title="Delete Category"
                  >
                    <Trash2 size={10} />
                  </button>
                </div>
              )}
            </div>

            {/* Bookmarks container */}
            {category.isOpen && (
              <div className="animate-fadeIn">
                <div className={settings.layout === 'grid' ? "grid grid-cols-2 gap-2" : "space-y-1.5"}>
                  {category.bookmarks.map((bm, bmIdx) => (
                    <div
                      key={bm.id}
                      className={`flex items-center justify-between p-2 rounded-lg bg-black/15 hover:bg-black/35 border border-white/5 transition-all group relative`}
                      onMouseEnter={() => setHoveredBookmark(bm.id)}
                      onMouseLeave={() => setHoveredBookmark(null)}
                    >
                      <div className="flex flex-col truncate flex-1 mr-1">
                        <a
                          href={bm.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-mono font-semibold truncate hover:underline"
                          style={{ color: isLight ? '#1e293b' : '#dfdfe0' }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.color = theme.accentColor;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.color = isLight ? '#1e293b' : '#dfdfe0';
                          }}
                        >
                          {bm.name}
                        </a>
                        <span className="text-[9px] font-mono opacity-40 truncate">
                          {cleanUrl(bm.url)}
                        </span>
                      </div>

                      {/* Reordering and bookmark actions */}
                      {hoveredBookmark === bm.id ? (
                        <div className="flex items-center gap-0.5 animate-fadeIn bg-neutral-900/95 p-1 rounded-md border border-white/10 absolute right-1">
                          {bmIdx > 0 && (
                            <button
                              onClick={() => onSwapBookmarkOrder(category.id, bmIdx, bmIdx - 1)}
                              className="p-0.5 rounded hover:bg-white/10 text-white/70"
                              title="Move Up"
                            >
                              <ChevronUp size={10} />
                            </button>
                          )}
                          {bmIdx < category.bookmarks.length - 1 && (
                            <button
                              onClick={() => onSwapBookmarkOrder(category.id, bmIdx, bmIdx + 1)}
                              className="p-0.5 rounded hover:bg-white/10 text-white/70"
                              title="Move Down"
                            >
                              <ChevronDown size={10} />
                            </button>
                          )}
                          <button
                            onClick={() => onEditBookmark(category.id, bm)}
                            className="p-0.5 rounded hover:bg-white/10 text-blue-400"
                            title="Edit URL"
                          >
                            <Edit2 size={9} />
                          </button>
                          <button
                            onClick={() => onDeleteBookmark(category.id, bm.id)}
                            className="p-0.5 rounded hover:bg-red-500/20 text-red-400"
                            title="Delete"
                          >
                            <Trash2 size={9} />
                          </button>
                        </div>
                      ) : (
                        <ExternalLink size={10} className="opacity-25 group-hover:opacity-50 transition-opacity ml-1.5 flex-shrink-0" />
                      )}
                    </div>
                  ))}

                  {category.bookmarks.length === 0 && (
                    <span className="text-[10px] font-mono opacity-45 italic block text-center py-4">
                      Empty segment grid.
                    </span>
                  )}
                </div>

                {/* Add custom bookmark link inside category */}
                <button
                  onClick={() => onAddBookmark(category.id)}
                  className="w-full mt-3 py-1.5 rounded-lg border border-dashed text-[10px] font-mono transition-colors hover:bg-white/5 flex items-center justify-center gap-1 cursor-pointer"
                  style={{ borderColor: `${theme.accentColor}33`, color: theme.accentColor }}
                >
                  <Plus size={10} /> Add Bookmark
                </button>
              </div>
            )}

            {!category.isOpen && (
              <div 
                className="text-[10px] font-mono opacity-40 text-center py-1 cursor-pointer hover:opacity-75"
                onClick={() => onToggleCategory(category.id)}
              >
                {category.bookmarks.length} nodes cataloged. Click to open.
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
