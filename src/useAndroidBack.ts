import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

/**
 * Wire the Android hardware back button to in-app navigation instead of
 * letting Capacitor close the app on the first press.
 *
 * Behaviour:
 *  - On any screen except Home, go back one step in history.
 *  - On Home (the root), let Capacitor minimise the app (App.exitApp), which
 *    matches the native expectation of "back from the home screen exits".
 *
 * No-op on the web (the plugin import only does anything inside the native
 * WebView; on the browser the listener simply never fires).
 */
export function useAndroidBack() {
  const nav = useNavigate();
  const loc = useLocation();

  useEffect(() => {
    let remove: (() => void) | undefined;
    let cancelled = false;

    (async () => {
      try {
        const { App } = await import('@capacitor/app');
        const handle = await App.addListener('backButton', ({ canGoBack }) => {
          const atRoot = loc.pathname === '/' || loc.pathname === '/onboarding';
          if (atRoot || !canGoBack) {
            App.exitApp();
          } else {
            nav(-1);
          }
        });
        if (cancelled) handle.remove();
        else remove = () => handle.remove();
      } catch {
        /* Not running in a Capacitor native shell — nothing to wire. */
      }
    })();

    return () => {
      cancelled = true;
      if (remove) remove();
    };
  }, [loc.pathname, nav]);
}
