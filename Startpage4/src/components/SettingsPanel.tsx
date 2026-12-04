import { useRef, ChangeEvent } from 'react';
import { 
  X, Settings, Eye, Sliders, ShieldAlert, Download, Upload, RefreshCw, 
  Paintbrush, Info, Terminal 
} from 'lucide-react';
import { StartpageSettings, ThemeConfig, ThemeType } from '../types';
import { THEME_CONFIGS } from '../themeConfig';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  settings: StartpageSettings;
  onUpdateSettings: (updater: Partial<StartpageSettings>) => void;
  onResetData: () => void;
  onExportData: () => void;
  onImportData: (file: File) => void;
  theme: ThemeConfig;
}

export default function SettingsPanel({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onResetData,
  onExportData,
  onImportData,
  theme,
}: SettingsPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportData(file);
    }
  };

  return (
    <div className="fixed inset-0 z-[900] flex justify-end animate-fadeIn select-none">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Settings Drawer */}
      <div 
        className="w-full max-w-sm h-full relative z-10 flex flex-col justify-between shadow-2xl overflow-y-auto border-l backdrop-blur-xl p-6 custom-scrollbar"
        style={{ 
          backgroundColor: theme.id === 'clean-light' ? 'rgba(255, 255, 255, 0.95)' : 'rgba(10, 10, 15, 0.95)',
          borderColor: `${theme.accentColor}22`,
          color: theme.id === 'clean-light' ? '#0f172a' : '#dfdfe0'
        }}
      >
        <div>
          {/* Drawer Header */}
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/5">
            <div className="flex items-center gap-2">
              <Settings className="animate-spin-slow" size={18} style={{ color: theme.accentColor }} />
              <h3 className="text-sm font-mono font-bold uppercase tracking-widest text-white">
                Console Settings
              </h3>
            </div>
            <button 
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer text-white"
            >
              <X size={18} />
            </button>
          </div>

          <div className="space-y-6">
            {/* Group 1: Appearance & Branding */}
            <div>
              <h4 className="text-[10px] font-mono uppercase tracking-widest opacity-50 mb-3 flex items-center gap-1.5">
                <Paintbrush size={11} /> 01 // Aesthetics
              </h4>

              <div className="space-y-3 font-mono text-xs">
                {/* Custom Greeting */}
                <div className="flex flex-col gap-1">
                  <span className="opacity-70">User Signature</span>
                  <input 
                    type="text"
                    className={`p-2 rounded-lg text-xs border focus:outline-none focus:ring-0 ${theme.inputBg} ${theme.textNormal}`}
                    style={{ borderColor: `${theme.accentColor}33` }}
                    value={settings.customGreeting}
                    onChange={(e) => onUpdateSettings({ customGreeting: e.target.value })}
                    placeholder="e.g. Cyberpunk Operative"
                  />
                </div>

                {/* Theme Selector */}
                <div className="flex flex-col gap-2">
                  <span className="opacity-70">Visual Blueprint Showroom</span>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    {Object.values(THEME_CONFIGS).map((cfg) => {
                      const isSelected = settings.theme === cfg.id;
                      const isLightTheme = cfg.id === 'clean-light' || cfg.id === 'solarized-light';
                      return (
                        <button
                          key={cfg.id}
                          type="button"
                          onClick={() => {
                            onUpdateSettings({ 
                              theme: cfg.id as ThemeType, 
                              accentColor: cfg.accentColor 
                            });
                          }}
                          className={`relative flex flex-col p-2.5 rounded-xl text-left border transition-all duration-300 overflow-hidden cursor-pointer group hover:scale-[1.02] ${cfg.backgroundClass}`}
                          style={{
                            borderColor: isSelected 
                              ? cfg.accentColor 
                              : 'rgba(255, 255, 255, 0.08)',
                            boxShadow: isSelected 
                              ? `0 0 12px ${cfg.accentColor}55` 
                              : 'none',
                          }}
                        >
                          {/* Miniature mockup action header */}
                          <div className="w-full flex items-center justify-between gap-1 mb-1.5">
                            {/* Color indicator dot */}
                            <span 
                              className="w-2 h-2 rounded-full block animate-pulse"
                              style={{ 
                                backgroundColor: cfg.accentColor,
                                boxShadow: `0 0 8px ${cfg.accentColor}`
                              }}
                            />
                            {/* Selected indicator badge */}
                            {isSelected && (
                              <span 
                                className="text-[8px] font-mono font-bold tracking-wider px-1 py-0.5 rounded"
                                style={{ 
                                  backgroundColor: `${cfg.accentColor}22`, 
                                  color: cfg.accentColor,
                                  border: `1px solid ${cfg.accentColor}33`
                                }}
                              >
                                ON
                              </span>
                            )}
                          </div>

                          {/* Theme name text */}
                          <span 
                            className={`text-[10px] font-mono font-bold tracking-tight leading-none block ${
                              isLightTheme ? 'text-slate-900' : 'text-white'
                            }`}
                          >
                            {cfg.name.replace(/ \(.+\)/, '')}
                          </span>

                          {/* Sub-label style name */}
                          <span 
                            className={`text-[8px] font-mono uppercase block mt-1 ${
                              isLightTheme ? 'text-slate-500' : 'text-slate-400 opacity-60'
                            }`}
                          >
                            {cfg.id.replace('-', ' ')}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Laser Accent Color */}
                <div className="flex items-center justify-between gap-2">
                  <span className="opacity-70">Custom Laser Accent</span>
                  <div className="flex items-center gap-2">
                    <input 
                      type="text"
                      className={`p-1.5 rounded-lg text-[10px] w-20 border text-center focus:outline-none focus:ring-0 ${theme.inputBg} ${theme.textNormal}`}
                      style={{ borderColor: `${theme.accentColor}33` }}
                      value={settings.accentColor}
                      onChange={(e) => onUpdateSettings({ accentColor: e.target.value })}
                    />
                    <input 
                      type="color"
                      className="w-7 h-7 rounded cursor-pointer border-0 p-0 bg-transparent"
                      value={settings.accentColor}
                      onChange={(e) => onUpdateSettings({ accentColor: e.target.value })}
                    />
                  </div>
                </div>

                {/* Matrix Layout style */}
                <div className="flex flex-col gap-2">
                  <span className="opacity-70">Matrix Layout Showroom</span>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    {[
                      { id: 'default', name: 'Classic Cards', desc: 'Original Accordion List' },
                      { id: 'grid', name: 'Grid Matrix', desc: 'Compact Bento Grid' },
                      { id: 'horizontal', name: 'Horizontal Band', desc: 'Bloomberg Ticker Strip' },
                      { id: 'bento', name: 'Premium Bento', desc: 'Integrated Dashboard' },
                      { id: 'terminal', name: 'Cyber CLI', desc: 'Simulated Interactive CRT' },
                      { id: 'zen', name: 'Zen Room', desc: 'Elegant Typographic Focus' },
                      { id: 'hud', name: 'Tactical HUD', desc: 'Aerospace Cockpit Gauge' }
                    ].map((layoutOpt) => {
                      const isSelected = settings.layout === layoutOpt.id;
                      return (
                        <button
                          key={layoutOpt.id}
                          type="button"
                          onClick={() => {
                            onUpdateSettings({ layout: layoutOpt.id as any });
                          }}
                          className={`relative flex flex-col p-2 rounded-xl text-left border transition-all duration-300 overflow-hidden cursor-pointer group hover:scale-[1.02] bg-black/40`}
                          style={{
                            borderColor: isSelected 
                              ? theme.accentColor 
                              : 'rgba(255, 255, 255, 0.08)',
                            boxShadow: isSelected 
                              ? `0 0 10px ${theme.accentColor}33` 
                              : 'none',
                          }}
                        >
                          <div className="w-full flex items-center justify-between gap-1 mb-1">
                            {/* Color indicator dot */}
                            <span 
                              className="w-1.5 h-1.5 rounded-full block"
                              style={{ 
                                backgroundColor: isSelected ? theme.accentColor : '#555'
                              }}
                            />
                            {isSelected && (
                              <span 
                                className="text-[7px] font-mono font-bold tracking-wider px-1 py-0.2 rounded"
                                style={{ 
                                  backgroundColor: `${theme.accentColor}22`, 
                                  color: theme.accentColor,
                                  border: `1px solid ${theme.accentColor}33`
                                }}
                              >
                                SELECT
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] font-mono font-bold tracking-tight text-white leading-none block">
                            {layoutOpt.name}
                          </span>
                          <span className="text-[7px] font-mono uppercase block mt-1 text-slate-400 opacity-60">
                            {layoutOpt.desc}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Group 2: Time & Diagnostics */}
            <div>
              <h4 className="text-[10px] font-mono uppercase tracking-widest opacity-50 mb-3 flex items-center gap-1.5">
                <Eye size={11} /> 02 // Sensors & Gauges
              </h4>

              <div className="space-y-2.5 font-mono text-xs">
                {/* Show Clock */}
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    className="rounded border-gray-600 bg-neutral-900 text-cyan-500 focus:ring-0 cursor-pointer"
                    checked={settings.showClock}
                    onChange={(e) => onUpdateSettings({ showClock: e.target.checked })}
                  />
                  <span className="opacity-80">Render Neural Clock</span>
                </label>

                {/* Show Seconds */}
                {settings.showClock && (
                  <label className="flex items-center gap-2.5 cursor-pointer pl-6">
                    <input
                      type="checkbox"
                      className="rounded border-gray-600 bg-neutral-900 text-cyan-500 focus:ring-0 cursor-pointer"
                      checked={settings.showSeconds}
                      onChange={(e) => onUpdateSettings({ showSeconds: e.target.checked })}
                    />
                    <span className="opacity-80">Seconds precision digit</span>
                  </label>
                )}

                {/* Show Date */}
                {settings.showClock && (
                  <label className="flex items-center gap-2.5 cursor-pointer pl-6">
                    <input
                      type="checkbox"
                      className="rounded border-gray-600 bg-neutral-900 text-cyan-500 focus:ring-0 cursor-pointer"
                      checked={settings.showDate}
                      onChange={(e) => onUpdateSettings({ showDate: e.target.checked })}
                    />
                    <span className="opacity-80">Render Calendar Grid</span>
                  </label>
                )}

                {/* Terminal Mode */}
                <label className="flex items-center gap-2.5 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    className="rounded border-gray-600 bg-neutral-900 text-cyan-500 focus:ring-0 cursor-pointer"
                    checked={settings.terminalMode}
                    onChange={(e) => onUpdateSettings({ terminalMode: e.target.checked })}
                  />
                  <span className="opacity-80 flex items-center gap-1">
                    <Terminal size={12} style={{ color: theme.accentColor }} />
                    Default to Terminal Console Mode
                  </span>
                </label>
              </div>
            </div>

            {/* Group 3: Search Engine Target */}
            <div>
              <h4 className="text-[10px] font-mono uppercase tracking-widest opacity-50 mb-3 flex items-center gap-1.5">
                <Sliders size={11} /> 03 // Search Transmitter
              </h4>

              <div className="space-y-3 font-mono text-xs">
                <div className="flex flex-col gap-1">
                  <span className="opacity-70">Transmitter Destination</span>
                  <select
                    className={`p-2 rounded-lg text-xs border focus:outline-none cursor-pointer ${theme.inputBg} ${theme.textNormal}`}
                    style={{ borderColor: `${theme.accentColor}33` }}
                    value={settings.searchEngine}
                    onChange={(e) => onUpdateSettings({ searchEngine: e.target.value })}
                  >
                    <option value="google" className="bg-neutral-950 text-white">Google Node</option>
                    <option value="brave" className="bg-neutral-950 text-white">Brave Node</option>
                    <option value="duckduckgo" className="bg-neutral-950 text-white">DuckDuckGo Node</option>
                    <option value="ecosia" className="bg-neutral-950 text-white">Ecosia Green</option>
                    <option value="bing" className="bg-neutral-950 text-white">Bing Grid</option>
                    <option value="youtube" className="bg-neutral-950 text-white">YouTube Terminal</option>
                    <option value="wikipedia" className="bg-neutral-950 text-white">Wikipedia Core</option>
                    <option value="other" className="bg-neutral-950 text-white">Other (Custom Transmitter)</option>
                  </select>
                </div>

                {settings.searchEngine === 'other' && (
                  <div className="flex flex-col gap-1">
                    <span className="opacity-70 text-[10px]">Transmitter Address (%s = query term)</span>
                    <input 
                      type="url"
                      className={`p-2 rounded-lg text-xs border focus:outline-none focus:ring-0 ${theme.inputBg} ${theme.textNormal}`}
                      style={{ borderColor: `${theme.accentColor}33` }}
                      placeholder="e.g. https://example.com/search?q=%s"
                      value={settings.customSearchUrl}
                      onChange={(e) => onUpdateSettings({ customSearchUrl: e.target.value })}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Group 4: Backups & Danger Zone */}
        <div className="mt-8 pt-4 border-t border-white/5 space-y-4">
          <h4 className="text-[10px] font-mono uppercase tracking-widest opacity-50 flex items-center gap-1.5 text-red-400">
            <ShieldAlert size={11} /> 04 // Security & Memory Core
          </h4>

          <div className="grid grid-cols-2 gap-2">
            {/* Backup export */}
            <button
              onClick={onExportData}
              className="px-3 py-2 rounded-lg border text-[11px] font-mono flex items-center justify-center gap-1.5 text-white/90 hover:text-white transition-all bg-white/5 hover:bg-white/10 cursor-pointer"
              style={{ borderColor: 'rgba(255,255,255,0.1)' }}
            >
              <Download size={12} /> Backup Export
            </button>

            {/* Backup import */}
            <button
              onClick={handleImportClick}
              className="px-3 py-2 rounded-lg border text-[11px] font-mono flex items-center justify-center gap-1.5 text-white/90 hover:text-white transition-all bg-white/5 hover:bg-white/10 cursor-pointer"
              style={{ borderColor: 'rgba(255,255,255,0.1)' }}
            >
              <Upload size={12} /> Restore Import
            </button>
            <input 
              ref={fileInputRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          {/* Reset button */}
          <button
            onClick={onResetData}
            className="w-full py-2.5 rounded-lg border text-[11px] font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer text-red-400 border-red-500/20 bg-red-950/20 hover:bg-red-950/40"
          >
            <RefreshCw size={12} className="animate-spin-slow" /> Factory Memory Reset
          </button>

          {/* System metadata */}
          <div className="text-[9px] font-mono text-center opacity-45 flex items-center justify-center gap-1.5 pt-1">
            <Info size={10} /> Powered by Antigravity OS Node v2.0
          </div>
        </div>
      </div>
    </div>
  );
}
