export interface ThemeConfig {
  id: string;
  name: string;
  backgroundClass: string;
  textMuted: string;
  textNormal: string;
  textAccent: string;
  cardBg: string;
  cardBorder: string;
  inputBg: string;
  accentColor: string;
  glowColor: string;
  accentBg: string;
  buttonHoverBg: string;
}

export interface Bookmark {
  id: string;
  name: string;
  url: string;
}

export interface Category {
  id: string;
  title: string;
  isOpen: boolean;
  bookmarks: Bookmark[];
}

export type ThemeType =
  | 'cyberpunk-dark'
  | 'neon-purple'
  | 'sunset-orange'
  | 'toxic-green'
  | 'retro-red'
  | 'clean-light'
  | 'solarized-dark'
  | 'solarized-light';

export type LayoutStyle = 'default' | 'grid' | 'horizontal' | 'bento' | 'terminal' | 'zen' | 'hud';

export interface StartpageSettings {
  showClock: boolean;
  showSeconds: boolean;
  showDate: boolean;
  theme: ThemeType;
  searchEngine: string;
  customSearchUrl: string;
  accentColor: string;
  layout: LayoutStyle;
  rssFeedUrl: string;
  weatherUnit: 'celsius' | 'fahrenheit';
  customGreeting: string;
  terminalMode: boolean;
}

export interface QuickNote {
  content: string;
  lastUpdated: string;
}
