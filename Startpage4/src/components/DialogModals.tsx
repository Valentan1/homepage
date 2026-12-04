import { useState, useEffect, FormEvent } from 'react';
import { Bookmark, ThemeConfig } from '../types';

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (title: string) => void;
  titleText: string;
  initialValue?: string;
  theme: ThemeConfig;
}

export function CategoryModal({ isOpen, onClose, onSave, titleText, initialValue = '', theme }: CategoryModalProps) {
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!value.trim()) return;
    onSave(value.trim());
    setValue('');
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div 
        className={`w-full max-w-md p-6 rounded-2xl border ${theme.cardBg}`}
        style={{ borderColor: `${theme.accentColor}33`, boxShadow: `0 0 25px ${theme.accentColor}22` }}
      >
        <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-white mb-4 border-b border-white/5 pb-2">
          {titleText} Category
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono opacity-70 mb-1">Category Title</label>
            <input
              type="text"
              required
              autoFocus
              className={`w-full p-2.5 rounded-lg text-xs font-mono border focus:outline-none focus:ring-0 ${theme.inputBg} ${theme.textNormal}`}
              style={{ borderColor: `${theme.accentColor}33` }}
              placeholder="e.g. 💾 Local Development"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-mono rounded-lg bg-white/5 text-white/80 hover:bg-white/10 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-mono rounded-lg font-bold text-black cursor-pointer"
              style={{ backgroundColor: theme.accentColor }}
            >
              Save Segment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface BookmarkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string, url: string) => void;
  titleText: string;
  initialBookmark?: Bookmark | null;
  theme: ThemeConfig;
}

export function BookmarkModal({ isOpen, onClose, onSave, titleText, initialBookmark, theme }: BookmarkModalProps) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');

  useEffect(() => {
    if (initialBookmark) {
      setName(initialBookmark.name);
      setUrl(initialBookmark.url);
    } else {
      setName('');
      setUrl('');
    }
  }, [initialBookmark, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !url.trim()) return;

    let finalUrl = url.trim();
    // Auto fix missing URL protocol prefix
    if (!/^https?:\/\//i.test(finalUrl)) {
      finalUrl = 'https://' + finalUrl;
    }

    onSave(name.trim(), finalUrl);
    setName('');
    setUrl('');
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div 
        className={`w-full max-w-md p-6 rounded-2xl border ${theme.cardBg}`}
        style={{ borderColor: `${theme.accentColor}33`, boxShadow: `0 0 25px ${theme.accentColor}22` }}
      >
        <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-white mb-4 border-b border-white/5 pb-2">
          {titleText} Bookmark
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono opacity-70 mb-1">Bookmark Name</label>
            <input
              type="text"
              required
              autoFocus
              className={`w-full p-2.5 rounded-lg text-xs font-mono border focus:outline-none focus:ring-0 ${theme.inputBg} ${theme.textNormal}`}
              style={{ borderColor: `${theme.accentColor}33` }}
              placeholder="Google AI Studio"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-mono opacity-70 mb-1">Destination URL</label>
            <input
              type="text"
              required
              className={`w-full p-2.5 rounded-lg text-xs font-mono border focus:outline-none focus:ring-0 ${theme.inputBg} ${theme.textNormal}`}
              style={{ borderColor: `${theme.accentColor}33` }}
              placeholder="aistudio.google.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
            <span className="text-[10px] font-mono opacity-40 mt-1 block">Prefix "https://" is prepended automatically if omitted.</span>
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-mono rounded-lg bg-white/5 text-white/80 hover:bg-white/10 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-mono rounded-lg font-bold text-black cursor-pointer"
              style={{ backgroundColor: theme.accentColor }}
            >
              Commit Node
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
