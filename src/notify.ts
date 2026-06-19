import { dueCount, loadCards, todayKey } from './srs';
import { getAllShlokas } from './data';

const NOTIF_KEY = 'shloka:notif';
const LAST_NOTIFIED_KEY = 'shloka:notif:last';

/** True if the user has switched the daily reminder on. */
export function reminderEnabled(): boolean {
  return localStorage.getItem(NOTIF_KEY) === '1';
}

/**
 * Ask the browser for notification permission. Returns the resulting
 * permission so the UI can give honest feedback ('granted' | 'denied' |
 * 'default' | 'unsupported').
 */
export async function requestReminderPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof Notification === 'undefined') return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

/**
 * Fire a single gentle reminder per day, only when reminders are enabled,
 * permission is granted, and the user actually has verses due. Called once
 * on app launch — this is an honest "you have N due" nudge rather than a
 * fake background schedule.
 */
export function maybeNotifyDue(): void {
  if (!reminderEnabled()) return;
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;

  const today = todayKey();
  if (localStorage.getItem(LAST_NOTIFIED_KEY) === today) return;

  const cards = loadCards();
  const ids = getAllShlokas().map((s) => s.id);
  const due = dueCount(cards, ids);
  if (due <= 0) return;

  try {
    new Notification('Time for your shlokas 🪔', {
      body: `${due} ${due === 1 ? 'verse is' : 'verses are'} ready to revise.`,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
    });
    localStorage.setItem(LAST_NOTIFIED_KEY, today);
  } catch {
    /* ignore — notifications are best-effort */
  }
}
