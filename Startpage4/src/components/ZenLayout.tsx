import { useState, useEffect, FormEvent } from 'react';
import { Sparkles, Compass, Search, ExternalLink, ArrowUpRight } from 'lucide-react';
import { Category, Bookmark, StartpageSettings, ThemeConfig } from '../types';

interface ZenLayoutProps {
  categories: Category[];
  settings: StartpageSettings;
  theme: ThemeConfig;
}

export default function ZenLayout({ categories, settings, theme }: ZenLayoutProps) {
  const [time, setTime] = useState(new Date());
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const formatHours = (val: number) => String(val).padStart(2, '0');
  const formatMinutes = (val: number) => String(val).padStart(2, '0');
  const formatSeconds = (val: number) => String(val).padStart(2, '0');

  const formattedTime = `${formatHours(time.getHours())}:${formatMinutes(time.getMinutes())}`;
  const secondsDigit = settings.showSeconds ? `:${formatSeconds(time.getSeconds())}` : '';

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    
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
    setQuery('');
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col justify-center items-center py-16 px-6 min-h-[500px] select-none text-center">
      {/* 1. Large Serene Chrono */}
      <div className="relative group mb-2">
        <h1 
          className="text-7xl sm:text-[100px] font-sans font-extralight tracking-tighter leading-none select-none select-none cursor-default transition-all duration-700"
          style={{ 
            color: '#fff',
            textShadow: `0 0 35px ${theme.accentColor}33`
          }}
        >
          {formattedTime}
          {settings.showSeconds && (
            <span className="text-3xl sm:text-5xl font-mono tracking-normal opacity-50 ml-1">
              {secondsDigit}
            </span>
          )}
        </h1>

        {/* Breathing meditation node below time */}
        <div className="flex items-center justify-center gap-2 mt-4">
          <span 
            className="w-2 h-2 rounded-full block animate-ping duration-1000"
            style={{ backgroundColor: theme.accentColor }}
          />
          <span className="text-[10px] font-mono tracking-widest uppercase opacity-40">
            {settings.customGreeting || 'Serene State Connected'}
          </span>
        </div>
      </div>

      {/* 2. Sleek Zen Search Underline Input */}
      <form onSubmit={handleSearchSubmit} className="w-full max-w-lg mt-8 relative group mb-12">
        <input
          type="text"
          className="w-full bg-transparent border-b border-white/10 focus:border-white/40 py-3.5 px-2 text-center text-sm font-mono tracking-wide text-white outline-none focus:outline-none focus:ring-0 transition-all duration-500 placeholder-white/20"
          placeholder="Transmit search node..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button 
          type="submit" 
          className="absolute right-3 top-3.5 opacity-30 group-hover:opacity-60 transition-opacity cursor-pointer text-white"
        >
          <Search size={15} />
        </button>
      </form>

      {/* 3. Sliding Float Category Triggers */}
      <div className="w-full border-t border-white/5 pt-8">
        <div className="flex flex-wrap items-center justify-center gap-4">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(isActive ? null : cat.id)}
                className="px-4 py-2 rounded-full border text-xs font-mono transition-all duration-300 cursor-pointer text-white"
                style={{
                  borderColor: isActive ? theme.accentColor : 'rgba(255, 255, 255, 0.05)',
                  backgroundColor: isActive ? `${theme.accentColor}11` : 'rgba(10,10,15,0.3)',
                  boxShadow: isActive ? `0 0 15px ${theme.accentColor}22` : 'none',
                }}
              >
                {cat.title}
              </button>
            );
          })}
        </div>

        {/* Floating overlays bookmarks list */}
        {activeCategory && (
          <div className="w-full max-w-2xl mx-auto mt-8 p-6 rounded-2xl border border-white/5 bg-black/40 backdrop-blur-md animate-fadeIn grid grid-cols-2 gap-4">
            {categories
              .find((c) => c.id === activeCategory)
              ?.bookmarks.map((bm) => (
                <a
                  key={bm.id}
                  href={bm.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition-all duration-300 group text-left"
                >
                  <div className="truncate pr-2">
                    <span className="text-xs font-mono text-white/90 group-hover:text-white font-medium block truncate">
                      {bm.name}
                    </span>
                    <span className="text-[9px] font-mono opacity-40 block truncate">
                      {bm.url.replace(/^https?:\/\//, '')}
                    </span>
                  </div>
                  <ArrowUpRight 
                    size={12} 
                    className="opacity-30 group-hover:opacity-100 transition-all duration-300 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    style={{ color: theme.accentColor }}
                  />
                </a>
              ))}
            {categories.find((c) => c.id === activeCategory)?.bookmarks.length === 0 && (
              <span className="text-xs font-mono opacity-40 italic col-span-2 text-center py-4">
                No bookmark links found in this category slot.
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
