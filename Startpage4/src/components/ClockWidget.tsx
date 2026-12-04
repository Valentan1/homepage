import { useState, useEffect } from 'react';
import { StartpageSettings, ThemeConfig } from '../types';

interface ClockWidgetProps {
  settings: StartpageSettings;
  theme: ThemeConfig;
}

export default function ClockWidget({ settings, theme }: ClockWidgetProps) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!settings.showClock) return null;

  const hours = time.getHours().toString().padStart(2, '0');
  const minutes = time.getMinutes().toString().padStart(2, '0');
  const seconds = time.getSeconds().toString().padStart(2, '0');

  // Greeting logic
  const getGreeting = () => {
    const hr = time.getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const formattedDate = time.toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="flex flex-col items-center justify-center text-center py-6 px-4">
      {/* Dynamic greeting header with elegant tracking */}
      <div 
        className="text-xs uppercase tracking-[0.25em] mb-2 transition-colors duration-300 font-mono"
        style={{ color: theme.accentColor }}
      >
        {getGreeting()}, {settings.customGreeting || 'Operative'}
      </div>

      {/* Futuristic Glowing Clock */}
      <div 
        className="text-4xl md:text-6xl font-bold font-mono tracking-widest transition-all duration-300 select-none"
        style={{ 
          color: theme.id === 'clean-light' ? '#0f172a' : '#ffffff',
          textShadow: `0 0 15px ${theme.accentColor}88` 
        }}
      >
        <span>{hours}</span>
        <span className="animate-pulse mx-1" style={{ color: theme.accentColor }}>:</span>
        <span>{minutes}</span>
        {settings.showSeconds && (
          <>
            <span className="animate-pulse mx-1" style={{ color: theme.accentColor }}>:</span>
            <span className="text-2xl md:text-4xl opacity-80" style={{ color: theme.accentColor }}>{seconds}</span>
          </>
        )}
      </div>

      {/* Subtitle Date Display */}
      {settings.showDate && (
        <div className={`mt-3 text-xs tracking-wider opacity-85 font-mono ${theme.textNormal}`}>
          {formattedDate}
        </div>
      )}
    </div>
  );
}
