import { useCallback, useEffect, useState } from 'react';
import { loadCards, saveCards } from './srs';
import type { CardState } from './types';

/**
 * Returns the SRS cards map and keeps it fresh: re-reads from localStorage
 * whenever the window regains focus or the tab becomes visible again.
 */
export function useLiveCards(): Record<string, CardState> {
  const [cards, setCards] = useState<Record<string, CardState>>(loadCards);
  useEffect(() => {
    const refresh = () => setCards(loadCards());
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  return cards;
}

/**
 * Same as useLiveCards, plus a `commit` function: pass a new map, it is saved
 * and the screen re-renders at once (used by the add / move / remove buttons).
 */
export function useCards(): {
  cards: Record<string, CardState>;
  commit: (next: Record<string, CardState>) => void;
} {
  const [cards, setCards] = useState<Record<string, CardState>>(loadCards);

  useEffect(() => {
    const refresh = () => setCards(loadCards());
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  const commit = useCallback((next: Record<string, CardState>) => {
    saveCards(next);
    setCards(next);
  }, []);

  return { cards, commit };
}
