import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { Calendar, Compass, Radio, Edit3, ArrowUpRight, Search, Thermometer } from 'lucide-react';
import { Category, Bookmark, StartpageSettings, ThemeConfig } from '../types';

interface BentoLayoutProps {
  categories: Category[];
  settings: StartpageSettings;
  theme: ThemeConfig;
  onUpdateRssUrl: (url: string) => void;
}

interface RssItem {
  title: string;
  link: string;
  pubDate?: string;
}

export default function BentoLayout({ categories, settings, theme, onUpdateRssUrl }: BentoLayoutProps) {
  const [time, setTime] = useState(new Date());
  const [query, setQuery] = useState('');
  
  // Weather
  const [weatherUrl, setWeatherUrl] = useState('');
  const [weatherStatus, setWeatherStatus] = useState('Standby');
  const [iframeLoaded, setIframeLoaded] = useState(false);

  // RSS Feed states
  const [rssItems, setRssItems] = useState<RssItem[]>([]);
  const [rssLoading, setRssLoading] = useState(false);
  const [rssError, setRssError] = useState<string | null>(null);

  // Notes
  const [note, setNote] = useState(() => {
    return localStorage.getItem('cyberNote') || '// System Memo Pad\n- Add reminders or tasks here...';
  });

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Geolocation for weather
  useEffect(() => {
    if (!navigator.geolocation) {
      setWeatherStatus('Offline');
      setWeatherUrl('https://wttr.in/New%20York?0pq&lang=en');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setWeatherUrl(`https://wttr.in/${latitude.toFixed(4)},${longitude.toFixed(4)}?0pq&lang=en`);
        setWeatherStatus('Locked');
      },
      () => {
        setWeatherUrl('https://wttr.in/New%20York?0pq&lang=en');
        setWeatherStatus('Fallback');
      }
    );
  }, []);

  // Fetch RSS
  const fetchRssFeed = async () => {
    const rssUrl = settings.rssFeedUrl;
    if (!rssUrl) return;

    setRssLoading(true);
    setRssError(null);

    const fetchMethods = [
      async () => {
        const res = await fetch(rssUrl, { signal: AbortSignal.timeout(3000) });
        if (!res.ok) throw new Error();
        return res.text();
      },
      async () => {
        const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(rssUrl)}`;
        const res = await fetch(proxyUrl, { signal: AbortSignal.timeout(4500) });
        if (!res.ok) throw new Error();
        return res.text();
      }
    ];

    let xmlText = '';
    for (let i = 0; i < fetchMethods.length; i++) {
      try {
        xmlText = await fetchMethods[i]();
        if (xmlText) break;
      } catch {
        // Suppressed
      }
    }

    if (!xmlText) {
      setRssError('Feed unreachable.');
      setRssLoading(false);
      return;
    }

    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlText, 'application/xml');
      const items = xmlDoc.querySelectorAll('item');
      const parsed: RssItem[] = [];

      for (let i = 0; i < items.length && i < 5; i++) {
        const item = items[i];
        const title = item.querySelector('title')?.textContent || 'Untitled Feed Item';
        const link = item.querySelector('link')?.textContent || '#';
        parsed.push({ title, link });
      }
      setRssItems(parsed);
    } catch {
      setRssError('Parse error.');
    } finally {
      setRssLoading(false);
    }
  };

  useEffect(() => {
    fetchRssFeed();
  }, [settings.rssFeedUrl]);

  const handleNoteChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setNote(val);
    localStorage.setItem('cyberNote', val);
  };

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

  const formattedHours = String(time.getHours()).padStart(2, '0');
  const formattedMinutes = String(time.getMinutes()).padStart(2, '0');
  const formattedSeconds = String(time.getSeconds()).padStart(2, '0');
  const dateString = time.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="w-full max-w-7xl mx-auto px-4 mb-12 select-none">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        
        {/* Bento Cell 1: Master Clock & Greeting (Span 8 cols) */}
        <div 
          className="md:col-span-8 p-6 rounded-3xl border bg-black/40 flex flex-col justify-between min-h-[220px]"
          style={{ borderColor: `${theme.accentColor}22` }}
        >
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-mono opacity-50 tracking-widest uppercase mb-1">
              <Calendar size={12} style={{ color: theme.accentColor }} />
              <span>{dateString}</span>
            </div>
            <h1 className="text-5xl sm:text-6xl font-mono font-bold text-white tracking-tight leading-none">
              {formattedHours}:{formattedMinutes}
              {settings.showSeconds && (
                <span className="text-2xl sm:text-3xl opacity-50 ml-1 font-light">
                  :{formattedSeconds}
                </span>
              )}
            </h1>
          </div>

          {/* Search bar nested inside clock card for bento compactness */}
          <form onSubmit={handleSearchSubmit} className="relative mt-4 group">
            <input
              type="text"
              className="w-full py-2.5 pl-4 pr-10 rounded-xl bg-white/5 border border-white/5 focus:border-white/20 text-xs font-mono outline-none text-white transition-all duration-300"
              placeholder="Query matrix nodes..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="absolute right-3 top-2.5 opacity-40 group-hover:opacity-75 transition-opacity cursor-pointer text-white">
              <Search size={14} />
            </button>
          </form>
        </div>

        {/* Bento Cell 2: Weather Sensor (Span 4 cols) */}
        <div 
          className="md:col-span-4 p-5 rounded-3xl border bg-black/40 flex flex-col justify-between min-h-[220px]"
          style={{ borderColor: `${theme.accentColor}22` }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono opacity-50 tracking-widest uppercase flex items-center gap-1">
              <Thermometer size={12} style={{ color: theme.accentColor }} />
              Weather Feed
            </span>
            <span className="text-[9px] font-mono opacity-40 uppercase">{weatherStatus}</span>
          </div>

          <div className="flex-1 rounded-2xl overflow-hidden relative border border-white/5 bg-black/60">
            {weatherUrl ? (
              <iframe
                src={weatherUrl}
                onLoad={() => setIframeLoaded(true)}
                className="w-full h-full border-none object-cover"
                title="Bento Weather"
                style={{ filter: theme.id === 'clean-light' ? 'none' : 'invert(0.9) hue-rotate(180deg)' }}
              />
            ) : (
              <span className="text-[10px] font-mono opacity-40 flex items-center justify-center h-full">Connecting sensors...</span>
            )}
          </div>
        </div>

        {/* Bento Cell 3: Live RSS feed ticker (Span 6 cols) */}
        <div 
          className="md:col-span-6 p-5 rounded-3xl border bg-black/40 flex flex-col justify-between min-h-[260px]"
          style={{ borderColor: `${theme.accentColor}22` }}
        >
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-white/5 mb-3">
              <span className="text-[10px] font-mono opacity-50 tracking-widest uppercase flex items-center gap-1.5">
                <Radio size={12} style={{ color: theme.accentColor }} />
                Intel Signal Feed
              </span>
            </div>

            <div className="space-y-2.5 max-h-[160px] overflow-y-auto custom-scrollbar">
              {rssItems.map((item, idx) => (
                <a
                  key={idx}
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:translate-x-1 transition-all duration-300"
                >
                  <span className="text-xs font-mono font-medium text-white/90 line-clamp-1 hover:underline">
                    {item.title}
                  </span>
                </a>
              ))}
              {rssLoading && <span className="text-[10px] font-mono opacity-40">Scanning frequencies...</span>}
              {!rssLoading && rssItems.length === 0 && (
                <span className="text-[10px] font-mono opacity-40 italic block text-center py-4">No feeds downloaded.</span>
              )}
            </div>
          </div>
        </div>

        {/* Bento Cell 4: Notepad (Span 6 cols) */}
        <div 
          className="md:col-span-6 p-5 rounded-3xl border bg-black/40 flex flex-col justify-between min-h-[260px]"
          style={{ borderColor: `${theme.accentColor}22` }}
        >
          <div className="flex items-center justify-between pb-2 border-b border-white/5 mb-3">
            <span className="text-[10px] font-mono opacity-50 tracking-widest uppercase flex items-center gap-1.5">
              <Edit3 size={12} style={{ color: theme.accentColor }} />
              Scratch Memory Pad
            </span>
          </div>

          <textarea
            className="w-full flex-1 min-h-[140px] bg-transparent border-0 outline-none p-0 text-xs font-mono text-white/80 focus:ring-0 focus:outline-none placeholder-white/20 resize-none custom-scrollbar"
            value={note}
            onChange={handleNoteChange}
            placeholder="Type notes or commands..."
          />
        </div>

        {/* Bento Cell 5: Bookmarks (Span 12 cols) */}
        <div className="md:col-span-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-2">
          {categories.map((cat) => (
            <div 
              key={cat.id}
              className="p-5 rounded-3xl border bg-black/40 flex flex-col justify-between"
              style={{ borderColor: `${theme.accentColor}15` }}
            >
              <div>
                <span className="text-[10px] font-mono opacity-50 tracking-widest uppercase block mb-3 pb-1.5 border-b border-white/5">
                  📁 {cat.title}
                </span>

                <div className="space-y-1.5">
                  {cat.bookmarks.map((bm) => (
                    <a
                      key={bm.id}
                      href={bm.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300 group text-left"
                    >
                      <span className="text-xs font-mono text-white/90 group-hover:text-white truncate max-w-[170px]">
                        {bm.name}
                      </span>
                      <ArrowUpRight size={10} className="opacity-30 group-hover:opacity-100 transition-opacity" style={{ color: theme.accentColor }} />
                    </a>
                  ))}
                  {cat.bookmarks.length === 0 && (
                    <span className="text-[10px] font-mono opacity-40 italic block text-center py-2">Empty slot.</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
