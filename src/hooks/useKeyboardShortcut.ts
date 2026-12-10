import { useEffect } from 'react';

interface KeyboardShortcutHandlers {
  onCommandK: () => void;
  onEscape: () => void;
}

export function useKeyboardShortcut({ onCommandK, onEscape }: KeyboardShortcutHandlers) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onCommandK();
      } else if (e.key === 'Escape') {
        onEscape();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onCommandK, onEscape]);
}
