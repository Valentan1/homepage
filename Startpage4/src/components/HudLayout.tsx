import { useState, useEffect } from 'react';
import { Target, Activity, Zap, Compass, RefreshCw, ExternalLink } from 'lucide-react';
import { Category, Bookmark, StartpageSettings, ThemeConfig } from '../types';

interface HudLayoutProps {
  categories: Category[];
  settings: StartpageSettings;
  theme: ThemeConfig;
}

export default function HudLayout({ categories, settings, theme }: HudLayoutProps) {
  const [radarDegree, setRadarDegree] = useState(0);
  const [latency, setLatency] = useState(12);

  useEffect(() => {
    const radarInterval = setInterval(() => {
      setRadarDegree((prev) => (prev + 3) % 360);
    }, 40);

    const latencyInterval = setInterval(() => {
      setLatency(Math.floor(Math.random() * 8) + 8);
    }, 2500);

    return () => {
      clearInterval(radarInterval);
      clearInterval(latencyInterval);
    };
  }, []);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 mb-12 relative select-none">
      {/* 1. TOP STATS BAR */}
      <div 
        className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl border bg-black/40 mb-8 font-mono text-xs"
        style={{ borderColor: `${theme.accentColor}33` }}
      >
        <div className="space-y-1">
          <span className="opacity-45 text-[9px] uppercase tracking-wider block">TACTICAL LINK STATE</span>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-bold text-white uppercase">{theme.id.replace('-dark', '').toUpperCase()}</span>
          </div>
        </div>

        <div className="space-y-1 border-l border-white/5 pl-4">
          <span className="opacity-45 text-[9px] uppercase tracking-wider block">ANTENNA LATENCY</span>
          <div className="flex items-center gap-1">
            <Activity size={12} style={{ color: theme.accentColor }} />
            <span className="font-bold text-white">{latency} ms</span>
          </div>
        </div>

        <div className="space-y-1 border-l border-white/5 pl-4">
          <span className="opacity-45 text-[9px] uppercase tracking-wider block">GRID BUFFER FREQ</span>
          <div className="flex items-center gap-1">
            <Zap size={12} style={{ color: theme.accentColor }} />
            <span className="font-bold text-white">4.82 GHz</span>
          </div>
        </div>

        <div className="space-y-1 border-l border-white/5 pl-4">
          <span className="opacity-45 text-[9px] uppercase tracking-wider block">COORDINATE RADAR</span>
          <div className="flex items-center gap-1">
            <Compass size={12} className="animate-spin-slow" style={{ color: theme.accentColor }} />
            <span className="font-bold text-white">BEARING 342.1°</span>
          </div>
        </div>
      </div>

      {/* 2. MAIN COCKPIT SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Col: Visual Radar & Crosshairs */}
        <div className="lg:col-span-4 flex flex-col items-center justify-center">
          <div 
            className="w-60 h-60 rounded-full border relative flex items-center justify-center bg-black/40"
            style={{ borderColor: `${theme.accentColor}44` }}
          >
            {/* Center crosshair */}
            <div className="absolute w-6 h-[1px] bg-white/30"></div>
            <div className="absolute h-6 w-[1px] bg-white/30"></div>
            
            {/* Concentric rings */}
            <div className="absolute w-44 h-44 rounded-full border border-dashed border-white/5"></div>
            <div className="absolute w-28 h-28 rounded-full border border-white/5"></div>
            
            {/* Rotating radar vector pointer line */}
            <div 
              className="absolute w-[110px] h-[1px] origin-left left-[120px] transition-transform duration-75"
              style={{
                transform: `rotate(${radarDegree}deg)`,
                background: `linear-gradient(90deg, ${theme.accentColor}, transparent)`,
                boxShadow: `0 0 10px ${theme.accentColor}`
              }}
            ></div>

            {/* Simulated Target locks inside radar */}
            <span className="absolute top-12 left-20 w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            <span className="absolute bottom-16 right-16 w-1.5 h-1.5 rounded-full bg-blue-400" />
            
            <span className="text-[9px] font-mono opacity-30 uppercase absolute bottom-4 tracking-widest">
              HUD SENSORS ENGAGED
            </span>
          </div>
        </div>

        {/* Right Col: Category Targets & Bookmark Cells */}
        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {categories.map((cat) => (
            <div 
              key={cat.id}
              className="p-5 rounded-2xl border bg-black/40 flex flex-col justify-between"
              style={{ borderColor: `${theme.accentColor}22` }}
            >
              <div>
                {/* Module title with crosshair target icon */}
                <div className="flex items-center gap-2 mb-4 pb-2 border-b border-white/5">
                  <Target size={14} style={{ color: theme.accentColor }} className="animate-pulse" />
                  <h3 className="font-mono text-xs font-bold text-white uppercase tracking-wider">
                    SYS_NODE // {cat.title}
                  </h3>
                </div>

                {/* Bookmark Target Links list */}
                <div className="space-y-2">
                  {cat.bookmarks.map((bm) => (
                    <a
                      key={bm.id}
                      href={bm.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-2.5 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 hover:translate-x-1 transition-all duration-300 group text-left"
                    >
                      <div className="truncate pr-2">
                        <span className="text-xs font-mono font-medium text-white/90 group-hover:text-white block truncate">
                          {bm.name}
                        </span>
                        <span className="text-[9px] font-mono opacity-30 block truncate uppercase tracking-widest">
                          TARGET_ADDR: {bm.url.replace(/^https?:\/\//, '').substring(0, 24)}
                        </span>
                      </div>
                      <ExternalLink 
                        size={11} 
                        className="opacity-30 group-hover:opacity-100 transition-opacity"
                        style={{ color: theme.accentColor }}
                      />
                    </a>
                  ))}
                  {cat.bookmarks.length === 0 && (
                    <span className="text-[10px] font-mono opacity-40 italic block text-center py-4">
                      No targets indexed in module.
                    </span>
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
