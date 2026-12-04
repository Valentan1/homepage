import { useState, useEffect, useRef, FormEvent } from 'react';
import { Terminal, Shield, Sparkles, Check, HelpCircle, List } from 'lucide-react';
import { Category, Bookmark, StartpageSettings, ThemeConfig } from '../types';

interface TerminalLayoutProps {
  categories: Category[];
  settings: StartpageSettings;
  theme: ThemeConfig;
  onUpdateSettings: (newSettings: Partial<StartpageSettings>) => void;
  onAddBookmark: (categoryTitle: string, name: string, url: string) => void;
}

interface CommandHistory {
  input: string;
  output: string;
  type: 'info' | 'success' | 'error' | 'system';
}

export default function TerminalLayout({
  categories,
  settings,
  theme,
  onUpdateSettings,
  onAddBookmark,
}: TerminalLayoutProps) {
  const [history, setHistory] = useState<CommandHistory[]>([
    { input: 'system-init', output: 'ANTIGRAVITY OS v2.0 READY. Boot sequence completed.', type: 'system' },
    { input: 'system-status', output: 'Sensors online. Port 3000 secure. Type "help" to list directory commands.', type: 'info' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const terminalEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  // Auto-focus input on click anywhere in terminal
  const handleTerminalClick = () => {
    inputRef.current?.focus();
  };

  // Build list of flat bookmarks for indexing
  const flatBookmarks: { index: number; name: string; url: string; category: string }[] = [];
  let indexCounter = 1;
  categories.forEach((cat) => {
    cat.bookmarks.forEach((bm) => {
      flatBookmarks.push({
        index: indexCounter++,
        name: bm.name,
        url: bm.url,
        category: cat.title
      });
    });
  });

  const handleCommandSubmit = (e: FormEvent) => {
    e.preventDefault();
    const commandText = inputValue.trim();
    if (!commandText) return;

    const parts = commandText.split(' ');
    const command = parts[0].toLowerCase();
    const args = parts.slice(1);

    let output = '';
    let type: 'info' | 'success' | 'error' | 'system' = 'info';

    switch (command) {
      case 'help':
        output = `
Available sub-routines:
  help                             Display active command directory.
  list                             List all bookmarks, categories, and numeric indices.
  [index]                          Type index number (e.g. 1, 5) to launch link in new tab.
  add [cat] [name] [url]           Append new bookmark node. E.g., add Dev GitHub https://github.com
  search [query]                   Transmit search query to active node. E.g., search react-query
  theme [theme-id]                 Rewrite visual stylesheet theme. E.g., theme toxic-green
  layout classic                   Switch back to Classic Cards mode.
  clear                            Purge terminal logs.
        `.trim();
        break;

      case 'list': {
        if (flatBookmarks.length === 0) {
          output = 'No bookmark nodes loaded into database.';
        } else {
          let lastCat = '';
          const lines: string[] = ['NODE DATABASE DIRECTORY:'];
          flatBookmarks.forEach((fb) => {
            if (fb.category !== lastCat) {
              lastCat = fb.category;
              lines.push(`\n[${fb.category.toUpperCase()}]`);
            }
            lines.push(`  [${fb.index}] ${fb.name} (${fb.url})`);
          });
          output = lines.join('\n');
          type = 'system';
        }
        break;
      }

      case 'clear':
        setHistory([]);
        setInputValue('');
        return;

      case 'add': {
        if (args.length < 3) {
          output = 'Syntax Error. Proper schema: add [CategoryName] [BookmarkName] [URL]';
          type = 'error';
        } else {
          const categoryName = args[0];
          const bookmarkName = args[1];
          let url = args[2];
          if (!/^https?:\/\//i.test(url)) {
            url = 'https://' + url;
          }
          onAddBookmark(categoryName, bookmarkName, url);
          output = `Successfully created node "${bookmarkName}" in category "${categoryName}" with address "${url}".`;
          type = 'success';
        }
        break;
      }

      case 'search': {
        if (args.length === 0) {
          output = 'Please enter search criteria.';
          type = 'error';
        } else {
          const query = args.join(' ');
          let searchUrl = '';
          if (settings.searchEngine === 'google') searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
          else if (settings.searchEngine === 'brave') searchUrl = `https://search.brave.com/search?q=${encodeURIComponent(query)}`;
          else if (settings.searchEngine === 'duckduckgo') searchUrl = `https://duckduckgo.com/?q=${encodeURIComponent(query)}`;
          else if (settings.searchEngine === 'ecosia') searchUrl = `https://www.ecosia.org/search?q=${encodeURIComponent(query)}`;
          else if (settings.searchEngine === 'bing') searchUrl = `https://www.bing.com/search?q=${encodeURIComponent(query)}`;
          else if (settings.searchEngine === 'youtube') searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
          else if (settings.searchEngine === 'wikipedia') searchUrl = `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(query)}`;
          else searchUrl = settings.customSearchUrl.replace('%s', encodeURIComponent(query));

          window.open(searchUrl, '_blank');
          output = `Search transmitted for: "${query}". Gateway target loaded.`;
          type = 'success';
        }
        break;
      }

      case 'theme': {
        if (args.length === 0) {
          output = 'Syntax: theme [cyberpunk-dark / neon-purple / sunset-orange / toxic-green / retro-red / clean-light / solarized-dark / solarized-light]';
          type = 'error';
        } else {
          const newTheme = args[0] as any;
          const allowed = [
            'cyberpunk-dark', 'neon-purple', 'sunset-orange', 'toxic-green',
            'retro-red', 'clean-light', 'solarized-dark', 'solarized-light'
          ];
          if (allowed.includes(newTheme)) {
            onUpdateSettings({ theme: newTheme });
            output = `Active stylesheet modified to: ${newTheme}`;
            type = 'success';
          } else {
            output = `Unrecognized stylesheet configuration: "${newTheme}". Allowed targets: ${allowed.join(', ')}`;
            type = 'error';
          }
        }
        break;
      }

      case 'layout': {
        if (args.length === 0 || args[0].toLowerCase() !== 'classic') {
          output = 'Syntax: layout classic';
          type = 'error';
        } else {
          onUpdateSettings({ layout: 'default' });
          output = 'Switching to Classic Cards mode...';
          type = 'success';
        }
        break;
      }

      default: {
        // Check if numeric index is typed
        const targetIdx = parseInt(command, 10);
        if (!isNaN(targetIdx)) {
          const match = flatBookmarks.find((fb) => fb.index === targetIdx);
          if (match) {
            window.open(match.url, '_blank');
            output = `Opening link node [${match.index}]: ${match.name} (${match.url})`;
            type = 'success';
          } else {
            output = `No database node mapped to index slot "${targetIdx}".`;
            type = 'error';
          }
        } else {
          // Fuzzy search bookmark name
          const match = flatBookmarks.find(
            (fb) => fb.name.toLowerCase() === command || fb.name.toLowerCase().includes(command)
          );
          if (match) {
            window.open(match.url, '_blank');
            output = `Opening fuzzy match node [${match.index}]: ${match.name} (${match.url})`;
            type = 'success';
          } else {
            // Default: do search
            let searchUrl = '';
            if (settings.searchEngine === 'google') searchUrl = `https://www.google.com/search?q=${encodeURIComponent(commandText)}`;
            else if (settings.searchEngine === 'brave') searchUrl = `https://search.brave.com/search?q=${encodeURIComponent(commandText)}`;
            else if (settings.searchEngine === 'duckduckgo') searchUrl = `https://duckduckgo.com/?q=${encodeURIComponent(commandText)}`;
            else if (settings.searchEngine === 'ecosia') searchUrl = `https://www.ecosia.org/search?q=${encodeURIComponent(commandText)}`;
            else if (settings.searchEngine === 'bing') searchUrl = `https://www.bing.com/search?q=${encodeURIComponent(commandText)}`;
            else if (settings.searchEngine === 'youtube') searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(commandText)}`;
            else if (settings.searchEngine === 'wikipedia') searchUrl = `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(commandText)}`;
            else searchUrl = settings.customSearchUrl.replace('%s', encodeURIComponent(commandText));

            window.open(searchUrl, '_blank');
            output = `No local command. Executed web search for query: "${commandText}"`;
            type = 'success';
          }
        }
        break;
      }
    }

    setHistory((prev) => [...prev, { input: commandText, output, type }]);
    setInputValue('');
  };

  return (
    <div 
      onClick={handleTerminalClick}
      className="w-full max-w-6xl mx-auto rounded-3xl border p-6 font-mono text-sm min-h-[500px] flex flex-col justify-between transition-all duration-300 relative overflow-hidden bg-black/80"
      style={{ 
        borderColor: `${theme.accentColor}33`,
        boxShadow: `0 0 30px ${theme.accentColor}11, inset 0 0 20px rgba(0,0,0,0.9)`
      }}
    >
      {/* Immersive CRT Overlay effects */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(18,18,18,0)_0%,rgba(0,0,0,0.5)_100%)] z-10" />
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,6px_100%] z-20" />

      {/* Terminal Titlebar */}
      <div className="flex items-center justify-between border-b pb-3 mb-4 z-20" style={{ borderColor: `${theme.accentColor}22` }}>
        <div className="flex items-center gap-2">
          <Terminal size={14} style={{ color: theme.accentColor }} />
          <span className="text-xs font-bold tracking-wider opacity-80 uppercase" style={{ color: theme.accentColor }}>
            Antigravity Terminal CLI v2.0
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500/20 border border-red-500/40"></span>
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500/20 border border-amber-500/40"></span>
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 animate-pulse"></span>
        </div>
      </div>

      {/* Terminal History Output */}
      <div className="flex-1 overflow-y-auto mb-4 space-y-3 custom-scrollbar max-h-[360px] z-20 pr-1 select-text">
        <pre className="text-[10px] leading-tight select-none opacity-80" style={{ color: theme.accentColor }}>
{`   _   _  _  _  ____  _  _  ____  ____  _  _  _  _  _  _
  ( \\_/ )( \\/ )(  _ \\/ )( \\(  _ \\(  _ \\/ )( \\( \\( \\/ )( \\
   ) _ (  )  /  ) _ (( \\/ ) ) __/ ) __/) \\/ ()  ( \\ \\/ /
  (_/ \\_)(__/  (____/ \\__/ (__)  (__)  \\__/(_)\\_)(____/`}
        </pre>

        {history.map((h, i) => (
          <div key={i} className="space-y-1">
            <div className="flex items-center gap-2 text-white/50">
              <span style={{ color: theme.accentColor }}>user@antigravity:~$</span>
              <span>{h.input}</span>
            </div>
            <div 
              className="pl-4 whitespace-pre-wrap leading-relaxed text-xs"
              style={{ 
                color: h.type === 'error' 
                  ? '#ef4444' 
                  : h.type === 'success' 
                    ? theme.accentColor 
                    : h.type === 'system' 
                      ? '#38bdf8' 
                      : '#cfcfdf'
              }}
            >
              {h.output}
            </div>
          </div>
        ))}
        <div ref={terminalEndRef} />
      </div>

      {/* Terminal Interactive Input Field */}
      <form onSubmit={handleCommandSubmit} className="flex items-center gap-2 border-t pt-3 z-20" style={{ borderColor: `${theme.accentColor}22` }}>
        <span className="font-bold shrink-0" style={{ color: theme.accentColor }}>
          user@antigravity:~$
        </span>
        <input
          ref={inputRef}
          type="text"
          className="flex-1 bg-transparent border-0 outline-none ring-0 p-0 text-white text-sm font-mono focus:ring-0 focus:outline-none"
          placeholder="Type command or index slot here..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          autoFocus
        />
        <div className="flex items-center gap-2 text-[10px] text-white/40">
          <span>[Enter] Submit</span>
        </div>
      </form>
    </div>
  );
}
