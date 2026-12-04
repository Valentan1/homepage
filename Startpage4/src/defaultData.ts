import { Category, StartpageSettings } from './types';

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'cat-1',
    title: '🌐 Core Console',
    isOpen: true,
    bookmarks: [
      { id: 'bm-1-1', name: 'Google AI Studio', url: 'https://aistudio.google.com' },
      { id: 'bm-1-2', name: 'GitHub Workspace', url: 'https://github.com' },
      { id: 'bm-1-3', name: 'Stack Overflow', url: 'https://stackoverflow.com' },
      { id: 'bm-1-4', name: 'NPM Registry', url: 'https://www.npmjs.com' },
    ],
  },
  {
    id: 'cat-2',
    title: '⚡ Cyber Matrix',
    isOpen: true,
    bookmarks: [
      { id: 'bm-2-1', name: 'YouTube Matrix', url: 'https://youtube.com' },
      { id: 'bm-2-2', name: 'Reddit Net', url: 'https://reddit.com' },
      { id: 'bm-2-3', name: 'Hacker News', url: 'https://news.ycombinator.com' },
      { id: 'bm-2-4', name: 'Discord Web', url: 'https://discord.com' },
    ],
  },
  {
    id: 'cat-3',
    title: '🛠️ Tech & Tools',
    isOpen: false,
    bookmarks: [
      { id: 'bm-3-1', name: 'Tailwind Docs', url: 'https://tailwindcss.com' },
      { id: 'bm-3-2', name: 'Framer Motion', url: 'https://motion.dev' },
      { id: 'bm-3-3', name: 'Vite Configurator', url: 'https://vite.dev' },
      { id: 'bm-3-4', name: 'Excalidraw Canvas', url: 'https://excalidraw.com' },
    ],
  },
  {
    id: 'cat-4',
    title: '📡 Daily Feeds',
    isOpen: false,
    bookmarks: [
      { id: 'bm-4-1', name: 'Ars Technica', url: 'https://arstechnica.com' },
      { id: 'bm-4-2', name: 'The Verge', url: 'https://theverge.com' },
      { id: 'bm-4-3', name: 'Cyberpunk Subreddit', url: 'https://reddit.com/r/cyberpunk' },
    ],
  },
];

export const DEFAULT_SETTINGS: StartpageSettings = {
  showClock: true,
  showSeconds: false,
  showDate: true,
  theme: 'cyberpunk-dark',
  searchEngine: 'google',
  customSearchUrl: '',
  accentColor: '#00ffff',
  layout: 'default',
  rssFeedUrl: 'https://moxie.foxnews.com/google-publisher/latest.xml',
  weatherUnit: 'celsius',
  customGreeting: 'Cyberpunk Operative',
  terminalMode: false,
};
