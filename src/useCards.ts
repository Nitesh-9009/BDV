import { useEffect, useState } from 'react';
import { loadCards } from './srs';
import type { CardState } from './types';

/**
 * Returns the SRS cards map and keeps it fresh: re-reads from localStorage
 * whenever the window regains focus or the tab becomes visible again. This
 * prevents screens (Home, Profile, Streak, etc.) from showing stale due /
 * memorised counts after the user finishes a revision elsewhere.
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
