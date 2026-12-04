import { useState, useEffect } from 'react';
import { Settings, Terminal, Bookmark as BookmarkIcon } from 'lucide-react';

import { Category, Bookmark, StartpageSettings, ThemeType } from './types';
import { THEME_CONFIGS } from './themeConfig';
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS } from './defaultData';
import { createRecordId, normalizeHomepageData } from './dataMigration';

import ClockWidget from './components/ClockWidget';
import SearchWidget from './components/SearchWidget';
import DashboardWidgets from './components/DashboardWidgets';
import BookmarksGrid from './components/BookmarksGrid';
import SettingsPanel from './components/SettingsPanel';
import BookmarkManager from './components/BookmarkManager';
import { CategoryModal, BookmarkModal } from './components/DialogModals';

import TerminalLayout from './components/TerminalLayout';
import ZenLayout from './components/ZenLayout';
import HudLayout from './components/HudLayout';
import BentoLayout from './components/BentoLayout';

export default function App() {
  // ----------------------------------------------------
  // State Initialization (Local Storage backed)
  // ----------------------------------------------------
  const [categories, setCategories] = useState<Category[]>(() => {
    try {
      const stored = localStorage.getItem('homepageData');
      return stored ? normalizeHomepageData(JSON.parse(stored)) : DEFAULT_CATEGORIES;
    } catch {
      return DEFAULT_CATEGORIES;
    }
  });

  const [settings, setSettings] = useState<StartpageSettings>(() => {
    try {
      const stored = localStorage.getItem('homepageSettings');
      return stored ? { ...DEFAULT_SETTINGS, ...JSON.parse(stored) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  // Settings Panel State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isBookmarkManagerOpen, setIsBookmarkManagerOpen] = useState(false);

  // Category Modal States
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [catModalTitle, setCatModalTitle] = useState('Add New');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);

  // Bookmark Modal States
  const [bmModalOpen, setBmModalOpen] = useState(false);
  const [bmModalTitle, setBmModalTitle] = useState('Add New');
  const [bmCategoryId, setBmCategoryId] = useState<string | null>(null);
  const [editingBm, setEditingBm] = useState<Bookmark | null>(null);

  // Active theme configuration
  const activeTheme = THEME_CONFIGS[settings.theme] || THEME_CONFIGS['cyberpunk-dark'];

  // Save changes to localStorage on any state modification
  useEffect(() => {
    localStorage.setItem('homepageData', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('homepageSettings', JSON.stringify(settings));
  }, [settings]);

  // Apply visual theme background class directly to document body
  useEffect(() => {
    document.body.className = `${activeTheme.backgroundClass} min-h-screen text-slate-200 transition-all duration-500 overflow-x-hidden relative`;
  }, [settings.theme, activeTheme]);

  // ----------------------------------------------------
  // Handler Routines: Categories
  // ----------------------------------------------------
  const handleToggleCategory = (id: string) => {
    setCategories(prev =>
      prev.map(cat => (cat.id === id ? { ...cat, isOpen: !cat.isOpen } : cat))
    );
  };

  const handleOpenAddCategory = () => {
    setEditingCatId(null);
    setCatModalTitle('Add New');
    setCatModalOpen(true);
  };

  const handleOpenEditCategory = (id: string, currentTitle: string) => {
    setEditingCatId(id);
    setCatModalTitle('Edit');
    setCatModalOpen(true);
  };

  const handleSaveCategory = (title: string) => {
    if (editingCatId) {
      // Edit existing
      setCategories(prev =>
        prev.map(cat => (cat.id === editingCatId ? { ...cat, title } : cat))
      );
    } else {
      // Create new
      const newCat: Category = {
        id: createRecordId('cat'),
        title,
        isOpen: true,
        bookmarks: [],
      };
      setCategories(prev => [...prev, newCat]);
    }
    setCatModalOpen(false);
  };

  const handleDeleteCategory = (id: string) => {
    const target = categories.find(c => c.id === id);
    if (!target) return;
    if (window.confirm(`Are you sure you want to delete category "${target.title}"?`)) {
      setCategories(prev => prev.filter(cat => cat.id !== id));
    }
  };

  const handleSwapCategoryOrder = (idx1: number, idx2: number) => {
    if (idx1 < 0 || idx1 >= categories.length || idx2 < 0 || idx2 >= categories.length) return;
    setCategories(prev => {
      const copy = [...prev];
      const temp = copy[idx1];
      copy[idx1] = copy[idx2];
      copy[idx2] = temp;
      return copy;
    });
  };

  // ----------------------------------------------------
  // Handler Routines: Bookmarks
  // ----------------------------------------------------
  const handleOpenAddBookmark = (categoryId: string) => {
    setBmCategoryId(categoryId);
    setEditingBm(null);
    setBmModalTitle('Add New');
    setBmModalOpen(true);
  };

  const handleOpenEditBookmark = (categoryId: string, bookmark: Bookmark) => {
    setBmCategoryId(categoryId);
    setEditingBm(bookmark);
    setBmModalTitle('Edit');
    setBmModalOpen(true);
  };

  const handleSaveBookmark = (name: string, url: string) => {
    if (!bmCategoryId) return;

    setCategories(prev =>
      prev.map(cat => {
        if (cat.id !== bmCategoryId) return cat;

        if (editingBm) {
          // Edit existing bookmark
          return {
            ...cat,
            bookmarks: cat.bookmarks.map(bm =>
              bm.id === editingBm.id ? { ...bm, name, url } : bm
            ),
          };
        } else {
          // Add new bookmark
          const newBm: Bookmark = {
            id: createRecordId('bm'),
            name,
            url,
          };
          return {
            ...cat,
            bookmarks: [...cat.bookmarks, newBm],
          };
        }
      })
    );
    setBmModalOpen(false);
  };

  const handleDeleteBookmark = (categoryId: string, bookmarkId: string) => {
    setCategories(prev =>
      prev.map(cat => {
        if (cat.id !== categoryId) return cat;
        return {
          ...cat,
          bookmarks: cat.bookmarks.filter(bm => bm.id !== bookmarkId),
        };
      })
    );
  };

  const handleMoveBookmark = (fromCategoryId: string, bookmarkId: string, toCategoryId: string) => {
    if (fromCategoryId === toCategoryId) return;
    setCategories(prev => {
      const source = prev.find(cat => cat.id === fromCategoryId);
      const bookmark = source?.bookmarks.find(bm => bm.id === bookmarkId);
      if (!bookmark || !prev.some(cat => cat.id === toCategoryId)) return prev;
      return prev.map(cat => {
        if (cat.id === fromCategoryId) {
          return { ...cat, bookmarks: cat.bookmarks.filter(bm => bm.id !== bookmarkId) };
        }
        if (cat.id === toCategoryId) {
          return { ...cat, bookmarks: [...cat.bookmarks, bookmark] };
        }
        return cat;
      });
    });
  };

  const handleSwapBookmarkOrder = (categoryId: string, idx1: number, idx2: number) => {
    setCategories(prev =>
      prev.map(cat => {
        if (cat.id !== categoryId) return cat;
        if (idx1 < 0 || idx1 >= cat.bookmarks.length || idx2 < 0 || idx2 >= cat.bookmarks.length) {
          return cat;
        }
        const copy = [...cat.bookmarks];
        const temp = copy[idx1];
        copy[idx1] = copy[idx2];
        copy[idx2] = temp;
        return {
          ...cat,
          bookmarks: copy,
        };
      })
    );
  };

  // ----------------------------------------------------
  // Handler Routines: Global Settings & Backups
  // ----------------------------------------------------
  const handleUpdateSettings = (updater: Partial<StartpageSettings>) => {
    setSettings(prev => ({ ...prev, ...updater }));
  };

  const handleResetData = () => {
    if (window.confirm('WARNING: Reset all categories, bookmarks, and customization settings to default? This cannot be undone!')) {
      localStorage.removeItem('homepageData');
      localStorage.removeItem('homepageSettings');
      localStorage.removeItem('cyberNote');
      setCategories(DEFAULT_CATEGORIES);
      setSettings(DEFAULT_SETTINGS);
      setIsSettingsOpen(false);
    }
  };

  const handleExportData = () => {
    const dataToExport = {
      homepageData: categories,
      settings: settings,
      note: localStorage.getItem('cyberNote') || '',
    };
    const dataStr = JSON.stringify(dataToExport, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cyberpunk_startpage_backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportData = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (imported.homepageData && Array.isArray(imported.homepageData)) {
          setCategories(normalizeHomepageData(imported.homepageData));
          if (imported.settings) {
            setSettings(prev => ({ ...prev, ...imported.settings }));
          }
          if (imported.note) {
            localStorage.setItem('cyberNote', imported.note);
          }
          alert('System restore complete. All data streams successfully integrated.');
          setIsSettingsOpen(false);
        } else if (Array.isArray(imported)) {
          setCategories(normalizeHomepageData(imported));
          alert('System restore complete. Category arrays loaded successfully.');
          setIsSettingsOpen(false);
        } else {
          throw new Error('Invalid format signature.');
        }
      } catch (err: any) {
        alert('Failed to parse backup packet. Ensure it is a valid cyberpunk backup. ' + err.message);
      }
    };
    reader.readAsText(file);
  };

  const handleUpdateRssUrl = (url: string) => {
    handleUpdateSettings({ rssFeedUrl: url });
  };

  // ----------------------------------------------------
  // Terminal Command Interceptor Logic
  // ----------------------------------------------------
  const handleTriggerCommand = (cmd: string): string | null => {
    const args = cmd.trim().split(/\s+/);
    if (args.length === 0) return null;

    const action = args[0].toLowerCase();

    switch (action) {
      case 'help':
        return 'Active Routines: [theme <id>], [add cat <name>], [seconds], [layout <type>], [greet <name>], [color <hex>], [reset]';

      case 'theme': {
        if (args.length < 2) return 'Syntax: theme [id]. e.g., theme neon-purple';
        const targetTheme = args[1].toLowerCase() as ThemeType;
        if (THEME_CONFIGS[targetTheme]) {
          const config = THEME_CONFIGS[targetTheme];
          setSettings(prev => ({ ...prev, theme: targetTheme, accentColor: config.accentColor }));
          return `Palette successfully altered to: ${config.name}`;
        }
        return `Theme ID "${args[1]}" not recognized. Try "toxic-green", "neon-purple" or "sunset-orange".`;
      }

      case 'add': {
        if (args.length < 3 || args[1].toLowerCase() !== 'cat') {
          return 'Syntax: add cat [Category Name]. e.g., add cat Security Tools';
        }
        const name = args.slice(2).join(' ');
        const newCat: Category = {
          id: createRecordId('cat'),
          title: name,
          isOpen: true,
          bookmarks: [],
        };
        setCategories(prev => [...prev, newCat]);
        return `Integrated new neural node category: "${name}"`;
      }

      case 'seconds':
        setSettings(prev => ({ ...prev, showSeconds: !prev.showSeconds }));
        return `Clock seconds precision toggled.`;

      case 'layout': {
        if (args.length < 2) return 'Syntax: layout [default/grid/horizontal]';
        const targetLayout = args[1].toLowerCase();
        if (targetLayout === 'default' || targetLayout === 'grid' || targetLayout === 'horizontal') {
          setSettings(prev => ({ ...prev, layout: targetLayout as any }));
          return `Matrix display rewritten to: ${targetLayout}`;
        }
        return 'Syntax Error. Use: default, grid, or horizontal.';
      }

      case 'greet': {
        if (args.length < 2) return 'Syntax: greet [Your Name]';
        const name = args.slice(1).join(' ');
        setSettings(prev => ({ ...prev, customGreeting: name }));
        return `Terminal greeting signature updated to: "${name}"`;
      }

      case 'color': {
        if (args.length < 2) return 'Syntax: color [hex]. e.g., color #ff007f';
        const hex = args[1];
        if (/^#([0-9A-F]{3}){1,2}$/i.test(hex)) {
          setSettings(prev => ({ ...prev, accentColor: hex }));
          return `Dynamic laser accent color initialized: ${hex}`;
        }
        return 'Syntax Error. Please input a valid hex code (e.g. #00ffcc).';
      }

      case 'reset':
        handleResetData();
        return 'Factory reset executed.';

      default:
        return `Sub-routine "${action}" is unrecognized. Type "help" for active directories.`;
    }
  };

  const handleAddBookmarkFromTerminal = (categoryTitle: string, name: string, url: string) => {
    setCategories((prev) => {
      const catIndex = prev.findIndex((c) => c.title.toLowerCase() === categoryTitle.toLowerCase());
      const newBm: Bookmark = {
        id: createRecordId('bm'),
        name,
        url,
      };

      if (catIndex > -1) {
        return prev.map((cat, idx) => {
          if (idx !== catIndex) return cat;
          return {
            ...cat,
            bookmarks: [...cat.bookmarks, newBm],
          };
        });
      } else {
        const newCat: Category = {
          id: createRecordId('cat'),
          title: categoryTitle,
          isOpen: true,
          bookmarks: [newBm],
        };
        return [...prev, newCat];
      }
    });
  };

  return (
    <div className="w-full relative py-6 md:py-12 px-4 flex flex-col justify-between min-h-screen">
      {/* Laser accent color global style injector */}
      <style>{`
        :root {
          --accent-color: ${settings.accentColor};
          --accent-glow: ${settings.accentColor}44;
          --accent-shadow: ${settings.accentColor}88;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
          height: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.1);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: ${settings.accentColor}55;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: ${settings.accentColor};
        }
      `}</style>

      {/* Main Container */}
      <div className="flex-1">
        
        {/* TOP BANNER ACCENT BAR */}
        <div 
          className="h-[2px] w-full max-w-7xl mx-auto mb-6 rounded-full transition-all duration-300"
          style={{ 
            backgroundColor: settings.accentColor,
            boxShadow: `0 0 10px ${settings.accentColor}`
          }}
        />

        {settings.layout === 'terminal' ? (
          <TerminalLayout
            categories={categories}
            settings={settings}
            theme={activeTheme}
            onUpdateSettings={handleUpdateSettings}
            onAddBookmark={handleAddBookmarkFromTerminal}
          />
        ) : settings.layout === 'zen' ? (
          <ZenLayout
            categories={categories}
            settings={settings}
            theme={activeTheme}
          />
        ) : settings.layout === 'hud' ? (
          <HudLayout
            categories={categories}
            settings={settings}
            theme={activeTheme}
          />
        ) : settings.layout === 'bento' ? (
          <BentoLayout
            categories={categories}
            settings={settings}
            theme={activeTheme}
            onUpdateRssUrl={handleUpdateRssUrl}
          />
        ) : (
          <>
            {/* CLOCK & GREETING */}
            <ClockWidget settings={settings} theme={activeTheme} />

            {/* SEARCH PORT */}
            <SearchWidget 
              settings={settings} 
              theme={activeTheme} 
              categories={categories}
              onTriggerCommand={handleTriggerCommand}
            />

            {/* DASHBOARD TELEMETRY WIDGETS */}
            <DashboardWidgets 
              settings={settings} 
              theme={activeTheme} 
              onUpdateRssUrl={handleUpdateRssUrl}
            />

            {/* DECK GRID BOOKMARKS SECTION */}
            <BookmarksGrid
              categories={categories}
              settings={settings}
              theme={activeTheme}
              onToggleCategory={handleToggleCategory}
              onAddCategory={handleOpenAddCategory}
              onEditCategory={handleOpenEditCategory}
              onDeleteCategory={handleDeleteCategory}
              onAddBookmark={handleOpenAddBookmark}
              onEditBookmark={handleOpenEditBookmark}
              onDeleteBookmark={handleDeleteBookmark}
              onSwapCategoryOrder={handleSwapCategoryOrder}
              onSwapBookmarkOrder={handleSwapBookmarkOrder}
            />
          </>
        )}
      </div>

      {/* SYSTEM CONTROLS FOOTER PANEL */}
      <div className="w-full max-w-7xl mx-auto flex justify-between items-center mt-12 pt-6 border-t border-white/5 text-[10px] font-mono opacity-50">
        <div className="flex items-center gap-2">
          <Terminal size={12} style={{ color: settings.accentColor }} />
          <span>CYBERPUNK CONSOLE HOST // WITNESS ACTIVE</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden sm:inline">ACCENT_COORDS: {settings.accentColor}</span>
          <span className="hidden sm:inline">MATRIX_LAYOUT: {settings.layout.toUpperCase()}</span>
          <span>THEME: {activeTheme.name.toUpperCase()}</span>
        </div>
      </div>

      {/* FIXED BOOKMARK MANAGER BUTTON - available in every layout */}
      <button
        onClick={() => setIsBookmarkManagerOpen(true)}
        className="fixed bottom-6 left-6 sm:left-[5.25rem] w-12 h-12 rounded-full border flex items-center justify-center transition-all duration-300 group shadow-lg z-50 cursor-pointer text-white"
        style={{
          borderColor: `${settings.accentColor}44`,
          backgroundColor: 'rgba(10, 10, 15, 0.8)',
          boxShadow: `0 0 10px ${settings.accentColor}22`
        }}
        title="Open Bookmark Manager"
        aria-label="Open Bookmark Manager"
      >
        <BookmarkIcon size={19} style={{ color: settings.accentColor }} />
      </button>

      {/* FIXED SETTINGS TOGGLE BUTTON */}
      <button
        onClick={() => setIsSettingsOpen(true)}
        className="fixed bottom-6 left-6 w-12 h-12 rounded-full border flex items-center justify-center transition-all duration-300 group shadow-lg z-50 cursor-pointer text-white"
        style={{ 
          borderColor: `${settings.accentColor}44`,
          backgroundColor: 'rgba(10, 10, 15, 0.8)',
          boxShadow: `0 0 10px ${settings.accentColor}22`
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = settings.accentColor;
          e.currentTarget.style.color = '#000';
          e.currentTarget.style.boxShadow = `0 0 20px ${settings.accentColor}`;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'rgba(10, 10, 15, 0.8)';
          e.currentTarget.style.color = '#fff';
          e.currentTarget.style.boxShadow = `0 0 10px ${settings.accentColor}22`;
        }}
        title="Open Settings Dashboard"
      >
        <Settings className="group-hover:rotate-90 transition-transform duration-500" size={20} />
      </button>

      <BookmarkManager
        isOpen={isBookmarkManagerOpen}
        onClose={() => setIsBookmarkManagerOpen(false)}
        categories={categories}
        theme={activeTheme}
        onAddCategory={handleOpenAddCategory}
        onEditCategory={handleOpenEditCategory}
        onDeleteCategory={handleDeleteCategory}
        onAddBookmark={handleOpenAddBookmark}
        onEditBookmark={handleOpenEditBookmark}
        onDeleteBookmark={handleDeleteBookmark}
        onMoveBookmark={handleMoveBookmark}
      />

      {/* SETTINGS PANEL COMPONENT */}
      <SettingsPanel
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onResetData={handleResetData}
        onExportData={handleExportData}
        onImportData={handleImportData}
        theme={activeTheme}
      />

      {/* MODALS PANEL */}
      <CategoryModal
        isOpen={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        onSave={handleSaveCategory}
        titleText={catModalTitle}
        initialValue={editingCatId ? categories.find(c => c.id === editingCatId)?.title : ''}
        theme={activeTheme}
      />

      <BookmarkModal
        isOpen={bmModalOpen}
        onClose={() => setBmModalOpen(false)}
        onSave={handleSaveBookmark}
        titleText={bmModalTitle}
        initialBookmark={editingBm}
        theme={activeTheme}
      />
    </div>
  );
}
