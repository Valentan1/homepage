import { useState, useEffect, ChangeEvent } from 'react';
import { CloudRain, Sun, Cloud, Thermometer, Radio, Edit3, Save, RefreshCw, Compass, AlertCircle } from 'lucide-react';
import { StartpageSettings, ThemeConfig } from '../types';

interface DashboardWidgetsProps {
  settings: StartpageSettings;
  theme: ThemeConfig;
  onUpdateRssUrl: (url: string) => void;
}

interface RssItem {
  title: string;
  link: string;
  pubDate?: string;
}

export default function DashboardWidgets({ settings, theme, onUpdateRssUrl }: DashboardWidgetsProps) {
  // Weather states
  const [weatherUrl, setWeatherUrl] = useState('');
  const [weatherStatus, setWeatherStatus] = useState('Initializing terminal sensor...');
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);

  // RSS states
  const [rssItems, setRssItems] = useState<RssItem[]>([]);
  const [rssLoading, setRssLoading] = useState(false);
  const [rssError, setRssError] = useState<string | null>(null);
  const [editingRss, setEditingRss] = useState(false);
  const [tempRssUrl, setTempRssUrl] = useState(settings.rssFeedUrl);

  // Quick notepad state
  const [note, setNote] = useState(() => {
    return localStorage.getItem('cyberNote') || '// System Memo Pad\n- Write tasks or temporary configuration links here...';
  });

  // Fetch coordinates & build weather URL
  useEffect(() => {
    if (!navigator.geolocation) {
      setWeatherStatus('Geolocation sensor offline.');
      setWeatherUrl('https://wttr.in/New%20York?0pq&lang=en');
      return;
    }

    setWeatherStatus('Querying coordinates...');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCoords({ lat: latitude, lon: longitude });
        setWeatherUrl(`https://wttr.in/${latitude.toFixed(4)},${longitude.toFixed(4)}?0pq&lang=en`);
        setWeatherStatus('Sensor locked.');
      },
      (error) => {
        console.warn('Geolocation denied, using default fallback.', error);
        setWeatherStatus('Location blocked. Defaulting to New York.');
        setWeatherUrl('https://wttr.in/New%20York?0pq&lang=en');
      }
    );
  }, []);

  // Fetch RSS Feed
  const fetchRssFeed = async () => {
    const rssUrl = settings.rssFeedUrl;
    if (!rssUrl) {
      setRssError('RSS Feed target unspecified.');
      return;
    }

    setRssLoading(true);
    setRssError(null);

    // List of CORS proxies / access methods to try in sequence for maximum reliability
    const fetchMethods = [
      // Method 1: Direct fetch (fastest, works if feed allows CORS)
      async () => {
        const res = await fetch(rssUrl, { signal: AbortSignal.timeout(3000) });
        if (!res.ok) throw new Error(`Direct fetch failed with HTTP ${res.status}`);
        return res.text();
      },
      // Method 2: Corsproxy.io (Very fast & reliable, no registration)
      async () => {
        const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(rssUrl)}`;
        const res = await fetch(proxyUrl, { signal: AbortSignal.timeout(4500) });
        if (!res.ok) throw new Error(`Corsproxy.io failed with HTTP ${res.status}`);
        return res.text();
      },
      // Method 3: Allorigins.win Raw Proxy (Classic fallback)
      async () => {
        const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(rssUrl)}`;
        const res = await fetch(proxyUrl, { signal: AbortSignal.timeout(6000) });
        if (!res.ok) throw new Error(`Allorigins raw fetch failed with HTTP ${res.status}`);
        return res.text();
      },
      // Method 4: Allorigins.win JSON Proxy (Highly resilient secondary route)
      async () => {
        const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(rssUrl)}`;
        const res = await fetch(proxyUrl, { signal: AbortSignal.timeout(6000) });
        if (!res.ok) throw new Error(`Allorigins JSON fetch failed with HTTP ${res.status}`);
        const data = await res.json();
        if (!data.contents) throw new Error('Empty contents from Allorigins JSON proxy');
        return data.contents;
      }
    ];

    let xmlText = '';
    let lastError = null;

    for (let i = 0; i < fetchMethods.length; i++) {
      try {
        xmlText = await fetchMethods[i]();
        if (xmlText) break; // Succeeded!
      } catch (err: any) {
        console.warn(`RSS fetch method ${i + 1} failed:`, err);
        lastError = err;
      }
    }

    if (!xmlText) {
      setRssError(lastError?.message || 'All proxy routes timed out or failed to connect.');
      setRssLoading(false);
      return;
    }

    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlText, 'application/xml');
      
      const parseError = xmlDoc.querySelector('parsererror');
      if (parseError) {
        throw new Error('Malformed XML response payload.');
      }

      const items = xmlDoc.querySelectorAll('item');
      const parsed: RssItem[] = [];

      // Extract top 7 items
      for (let i = 0; i < items.length && i < 7; i++) {
        const item = items[i];
        const title = item.querySelector('title')?.textContent || 'No title metadata';
        const link = item.querySelector('link')?.textContent || '#';
        const pubDate = item.querySelector('pubDate')?.textContent || '';
        parsed.push({ title, link, pubDate });
      }

      setRssItems(parsed);
    } catch (err: any) {
      console.error('RSS Feed parse failure:', err);
      setRssError(err.message || 'Error executing parse routine.');
    } finally {
      setRssLoading(false);
    }
  };

  useEffect(() => {
    fetchRssFeed();
  }, [settings.rssFeedUrl]);

  // Save quick note changes
  const handleNoteChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setNote(val);
    localStorage.setItem('cyberNote', val);
  };

  const handleSaveRss = () => {
    onUpdateRssUrl(tempRssUrl);
    setEditingRss(false);
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      
      {/* 1. Atmospheric Telemetry (Weather Widget) */}
      <div 
        className={`p-5 rounded-2xl border flex flex-col justify-between h-[280px] ${theme.cardBg}`}
        style={{ borderColor: `${theme.accentColor}22` }}
      >
        <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
          <div className="flex items-center gap-2">
            <Compass size={16} className="animate-spin-slow" style={{ color: theme.accentColor }} />
            <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-white">
              Atmospheric Grid
            </h3>
          </div>
          <span className="text-[9px] font-mono opacity-60 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
            {weatherStatus}
          </span>
        </div>

        {weatherUrl ? (
          <div className="flex-1 relative overflow-hidden rounded-lg bg-black/40 border border-white/5">
            <iframe
              id="weather-iframe"
              src={weatherUrl}
              onLoad={() => setIframeLoaded(true)}
              className="w-full h-full border-none object-cover"
              title="Weather Grid Status"
              style={{ filter: theme.id === 'clean-light' ? 'invert(0)' : 'invert(0.9) hue-rotate(180deg)' }}
            />
            {!iframeLoaded && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 text-[10px] font-mono opacity-80 gap-2">
                <RefreshCw size={14} className="animate-spin" style={{ color: theme.accentColor }} />
                <span>Synchronizing thermal data...</span>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center opacity-75">
            <CloudRain size={36} className="animate-bounce" style={{ color: theme.accentColor }} />
            <span className="text-xs font-mono mt-2">Acquiring satellite feed...</span>
          </div>
        )}

        {coords && (
          <div className="mt-2 text-[9px] font-mono opacity-50 flex justify-between">
            <span>LAT: {coords.lat.toFixed(4)}</span>
            <span>LON: {coords.lon.toFixed(4)}</span>
          </div>
        )}
      </div>

      {/* 2. News wire Feed (RSS Reader) */}
      <div 
        className={`p-5 rounded-2xl border flex flex-col justify-between h-[280px] ${theme.cardBg}`}
        style={{ borderColor: `${theme.accentColor}22` }}
      >
        <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
          <div className="flex items-center gap-2">
            <Radio size={16} style={{ color: theme.accentColor }} />
            <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-white">
              Neural News Wire
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => {
                setTempRssUrl(settings.rssFeedUrl);
                setEditingRss(!editingRss);
              }}
              className="hover:opacity-100 opacity-60 transition-opacity"
              title="Edit RSS Feed"
            >
              <Edit3 size={11} style={{ color: theme.accentColor }} />
            </button>
            <button 
              onClick={fetchRssFeed}
              className="hover:opacity-100 opacity-60 transition-opacity"
              title="Reload feed"
            >
              <RefreshCw size={11} style={{ color: theme.accentColor }} />
            </button>
          </div>
        </div>

        {editingRss ? (
          <div className="flex-1 flex flex-col justify-center gap-3">
            <span className="text-[10px] font-mono uppercase opacity-70">Configure RSS Target:</span>
            <input 
              type="url"
              className={`p-2 rounded-lg text-xs font-mono border focus:outline-none focus:ring-0 ${theme.inputBg} ${theme.textNormal}`}
              style={{ borderColor: `${theme.accentColor}44` }}
              value={tempRssUrl}
              onChange={(e) => setTempRssUrl(e.target.value)}
              placeholder="https://example.com/rss-feed.xml"
            />
            <div className="flex gap-2 justify-end">
              <button 
                onClick={() => setEditingRss(false)}
                className="px-2.5 py-1 text-[10px] font-mono rounded bg-white/10 text-white cursor-pointer"
              >
                Cancel
              </button>
              <button 
                onClick={handleSaveRss}
                className="px-2.5 py-1 text-[10px] font-mono rounded text-black font-bold cursor-pointer"
                style={{ backgroundColor: theme.accentColor }}
              >
                Apply
              </button>
            </div>
          </div>
        ) : rssLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center opacity-70 gap-2">
            <RefreshCw size={20} className="animate-spin" style={{ color: theme.accentColor }} />
            <span className="text-xs font-mono">Receiving high-frequency data...</span>
          </div>
        ) : rssError ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-2 opacity-80 gap-1">
            <AlertCircle size={22} className="text-red-400" />
            <span className="text-xs font-mono text-red-300">Feed Offline</span>
            <span className="text-[10px] font-mono opacity-60 max-h-[50px] overflow-hidden truncate max-w-xs">{rssError}</span>
            <button 
              onClick={() => setEditingRss(true)}
              className="text-[10px] underline font-mono mt-2"
              style={{ color: theme.accentColor }}
            >
              Edit Feed Destination
            </button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto pr-1 select-text space-y-2.5 custom-scrollbar">
            {rssItems.length === 0 ? (
              <p className="text-xs font-mono opacity-55 text-center mt-8">No content packets received.</p>
            ) : (
              rssItems.map((item, idx) => (
                <div key={idx} className="group border-b border-white/5 pb-1.5 last:border-none">
                  <a 
                    href={item.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className={`block text-xs font-mono leading-relaxed transition-colors hover:underline`}
                    style={{ color: theme.id === 'clean-light' ? '#1e293b' : '#dfdfe0' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = theme.accentColor;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = theme.id === 'clean-light' ? '#1e293b' : '#dfdfe0';
                    }}
                  >
                    {item.title}
                  </a>
                  {item.pubDate && (
                    <span className="text-[8px] font-mono opacity-40 uppercase tracking-wide">
                      {new Date(item.pubDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* 3. System Scratchpad Notepad */}
      <div 
        className={`p-5 rounded-2xl border flex flex-col justify-between h-[280px] ${theme.cardBg}`}
        style={{ borderColor: `${theme.accentColor}22` }}
      >
        <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
          <div className="flex flex-row items-center gap-2">
            <Edit3 size={15} style={{ color: theme.accentColor }} />
            <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-white">
              Tactical Memo
            </h3>
          </div>
          <span className="text-[9px] font-mono opacity-50 uppercase tracking-widest">
            Stored Local
          </span>
        </div>

        <textarea
          className={`flex-1 w-full rounded-lg text-xs font-mono p-3 focus:outline-none resize-none border focus:ring-0 custom-scrollbar ${theme.inputBg} ${theme.textNormal}`}
          style={{ 
            borderColor: `${theme.accentColor}11`,
          }}
          value={note}
          onChange={handleNoteChange}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = `${theme.accentColor}44`;
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = `${theme.accentColor}11`;
          }}
          placeholder="// Type your fast notes or todo logs here..."
        />
      </div>

    </div>
  );
}
