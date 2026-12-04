import { useState, useEffect, useRef, KeyboardEvent } from 'react';
import { Search, Terminal, Globe, ArrowRight, HelpCircle } from 'lucide-react';
import { StartpageSettings, ThemeConfig, Category, Bookmark } from '../types';

interface SearchWidgetProps {
  settings: StartpageSettings;
  theme: ThemeConfig;
  categories: Category[];
  onTriggerCommand: (cmd: string) => string | null; // Returns success message or error description
}

const SEARCH_ENGINES: Record<string, { name: string; url: string; placeholder: string }> = {
  brave: { name: 'Brave', url: 'https://search.brave.com/search?q=%s', placeholder: 'Search with Brave...' },
  google: { name: 'Google', url: 'https://www.google.com/search?q=%s', placeholder: 'Search with Google...' },
  duckduckgo: { name: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=%s', placeholder: 'Search with DuckDuckGo...' },
  ecosia: { name: 'Ecosia', url: 'https://www.ecosia.org/search?q=%s', placeholder: 'Search with Ecosia...' },
  bing: { name: 'Bing', url: 'https://www.bing.com/search?q=%s', placeholder: 'Search with Bing...' },
  youtube: { name: 'YouTube', url: 'https://www.youtube.com/results?search_query=%s', placeholder: 'Search YouTube...' },
  wikipedia: { name: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Special:Search?search=%s', placeholder: 'Search Wikipedia...' },
};

export default function SearchWidget({ settings, theme, categories, onTriggerCommand }: SearchWidgetProps) {
  const [query, setQuery] = useState('');
  const [matchingBookmarks, setMatchingBookmarks] = useState<Bookmark[]>([]);
  const [showCheatsheet, setShowCheatsheet] = useState(false);
  const [commandFeedback, setCommandFeedback] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Filter bookmarks on search change
  useEffect(() => {
    if (!query.trim()) {
      setMatchingBookmarks([]);
      return;
    }

    // Skip bookmark suggestions if it starts with a command trigger '/'
    if (query.startsWith('/') || settings.terminalMode) {
      setMatchingBookmarks([]);
      return;
    }

    const allBookmarks: Bookmark[] = [];
    categories.forEach((cat) => {
      cat.bookmarks.forEach((bm) => {
        allBookmarks.push(bm);
      });
    });

    const filtered = allBookmarks.filter(
      (bm) =>
        bm.name.toLowerCase().includes(query.toLowerCase()) ||
        bm.url.toLowerCase().includes(query.toLowerCase())
    );

    setMatchingBookmarks(filtered.slice(0, 5));
  }, [query, categories, settings.terminalMode]);

  // Execute actual search or run terminal command
  const executeSearch = (searchTerm: string) => {
    const trimmed = searchTerm.trim();
    if (!trimmed) return;

    // Terminal or manual command check (e.g. commands starting with '/')
    if (trimmed.startsWith('/') || settings.terminalMode) {
      const commandText = trimmed.startsWith('/') ? trimmed.substring(1) : trimmed;
      const result = onTriggerCommand(commandText);
      if (result) {
        setCommandFeedback(result);
        setTimeout(() => setCommandFeedback(null), 4000);
      }
      setQuery('');
      return;
    }

    // Standard Web Search
    let searchUrl = '';
    const engine = settings.searchEngine;

    if (engine === 'other' && settings.customSearchUrl) {
      searchUrl = settings.customSearchUrl;
    } else {
      const engineConfig = SEARCH_ENGINES[engine] || SEARCH_ENGINES.google;
      searchUrl = engineConfig.url;
    }

    let finalUrl = '';
    if (searchUrl.includes('%s')) {
      finalUrl = searchUrl.replace('%s', encodeURIComponent(trimmed));
    } else {
      const separator = searchUrl.includes('?') ? '&' : '?';
      finalUrl = `${searchUrl}${separator}q=${encodeURIComponent(trimmed)}`;
    }

    window.open(finalUrl, '_blank', 'noopener,noreferrer');
    setQuery('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      executeSearch(query);
    }
  };

  // Autocomplete select
  const handleSelectBookmark = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
    setQuery('');
  };

  const activePlaceholder = settings.terminalMode
    ? 'Enter system command (e.g., help, theme, greeting)...'
    : SEARCH_ENGINES[settings.searchEngine]?.placeholder || 'Search the web or type / for commands...';

  return (
    <div className="w-full max-w-2xl mx-auto px-4 mb-6 relative">
      <div className="relative flex items-center">
        {/* Leading icon changes based on mode */}
        <div className="absolute left-4 opacity-70">
          {settings.terminalMode ? (
            <Terminal size={18} style={{ color: theme.accentColor }} />
          ) : (
            <Search size={18} style={{ color: theme.accentColor }} />
          )}
        </div>

        {/* The glowing search box */}
        <input
          ref={inputRef}
          type="text"
          className={`w-full py-3.5 pl-12 pr-12 rounded-xl text-sm font-mono border transition-all duration-300 focus:outline-none focus:ring-0 ${theme.cardBg} ${theme.textNormal}`}
          style={{
            borderColor: `${theme.accentColor}33`,
            boxShadow: query ? `0 0 15px ${theme.accentColor}33` : 'none',
          }}
          placeholder={activePlaceholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (inputRef.current) {
              inputRef.current.style.borderColor = theme.accentColor;
              inputRef.current.style.boxShadow = `0 0 20px ${theme.accentColor}44, inset 0 0 8px ${theme.accentColor}22`;
            }
          }}
          onBlur={() => {
            if (inputRef.current) {
              inputRef.current.style.borderColor = `${theme.accentColor}33`;
              inputRef.current.style.boxShadow = 'none';
            }
          }}
        />

        {/* Action Button */}
        <button
          onClick={() => executeSearch(query)}
          className="absolute right-4 p-1.5 rounded-lg transition-all duration-200 cursor-pointer opacity-80 hover:opacity-100"
          style={{ color: theme.accentColor }}
          title="Execute query"
        >
          <ArrowRight size={16} />
        </button>
      </div>

      {/* Cheatsheet activator help pill */}
      <div className="flex justify-between items-center mt-2 px-2 text-[10px] font-mono opacity-60">
        <div>
          {settings.terminalMode ? (
            <span>Terminal state active. Type <span className="underline cursor-pointer" onClick={() => setQuery('help')}>help</span> for diagnostics.</span>
          ) : (
            <span>Type <span className="opacity-80">/command</span> or click Help to view console commands.</span>
          )}
        </div>
        <button
          onClick={() => setShowCheatsheet(!showCheatsheet)}
          className="hover:opacity-100 transition-opacity flex items-center gap-1 cursor-pointer"
          style={{ color: theme.accentColor }}
        >
          <HelpCircle size={11} />
          {showCheatsheet ? 'Hide Console Help' : 'System Cheatsheet'}
        </button>
      </div>

      {/* Terminal Command Execution Feedback message */}
      {commandFeedback && (
        <div 
          className="mt-3 px-4 py-2.5 rounded-lg border text-xs font-mono animate-pulse"
          style={{ 
            backgroundColor: `${theme.accentColor}0a`, 
            borderColor: `${theme.accentColor}44`,
            color: theme.accentColor 
          }}
        >
          {commandFeedback}
        </div>
      )}

      {/* Matching Bookmarks Autocomplete List */}
      {matchingBookmarks.length > 0 && (
        <div 
          className={`absolute left-4 right-4 mt-2 p-1.5 rounded-xl border z-50 shadow-2xl backdrop-blur-lg ${theme.cardBg}`}
          style={{ borderColor: `${theme.accentColor}33` }}
        >
          <div className="text-[9px] font-mono uppercase tracking-wider px-3 py-1 opacity-50">
            Matching Neural Bookmarks
          </div>
          {matchingBookmarks.map((bm) => (
            <div
              key={bm.id}
              onClick={() => handleSelectBookmark(bm.url)}
              className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-mono cursor-pointer hover:bg-white/5 transition-all group"
            >
              <span className={`truncate ${theme.textNormal} group-hover:text-white`}>{bm.name}</span>
              <span className="text-[10px] opacity-40 group-hover:opacity-80 truncate max-w-[200px] ml-4">
                {bm.url.replace(/^https?:\/\/(www\.)?/, '')}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Command Cheatsheet list */}
      {showCheatsheet && (
        <div 
          className={`mt-4 p-4 rounded-xl border text-xs font-mono transition-all duration-300 ${theme.cardBg}`}
          style={{ borderColor: `${theme.accentColor}33` }}
        >
          <h4 className="font-bold mb-2 uppercase tracking-wide flex items-center gap-1.5" style={{ color: theme.accentColor }}>
            <Terminal size={14} /> Neural Interface Commands
          </h4>
          <p className={`mb-3 text-[11px] leading-relaxed ${theme.textMuted}`}>
            Type these directly into the terminal or prefix with <strong className="text-white">/</strong> when in search mode to execute lightning-fast system routines.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-[11px]">
            <div>
              <span className="text-white">help</span> - Boot diagnostics console
            </div>
            <div>
              <span className="text-white">add cat [Name]</span> - Create neural category
            </div>
            <div>
              <span className="text-white">theme [theme-id]</span> - Shift neural palette
            </div>
            <div>
              <span className="text-white">seconds</span> - Toggle seconds digit
            </div>
            <div>
              <span className="text-white">layout [default/grid/horizontal]</span> - Restructure matrix layout
            </div>
            <div>
              <span className="text-white">greet [Name]</span> - Program system welcome greet
            </div>
            <div>
              <span className="text-white">color [hex]</span> - Inject custom laser accent color
            </div>
            <div>
              <span className="text-white">reset</span> - Clear neural configuration
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-white/5 flex gap-4 text-[10px] opacity-70">
            <span>Available Theme IDs:</span>
            <div className="flex flex-wrap gap-2">
              {['cyberpunk-dark', 'neon-purple', 'sunset-orange', 'toxic-green', 'retro-red', 'clean-light', 'solarized-dark', 'solarized-light'].map(t => (
                <span key={t} className="px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/10 cursor-pointer" onClick={() => setQuery(`theme ${t}`)}>{t}</span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
