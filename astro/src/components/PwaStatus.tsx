import { useEffect, useState } from 'react';
import { Download, Share, Smartphone, WifiOff, X } from 'lucide-react';
import type { Lang } from '../engines/types';
import {
  dismissInstall,
  isInstallDismissed,
  isIosBrowser,
  isOffline,
  isStandaloneMode,
  type BeforeInstallPromptEvent,
} from '../engines/pwa';

const T = (lang: Lang, en: string, hi: string) => (lang === 'hi' ? hi : en);

/**
 * Slim status strip shown only while the browser reports no network. All
 * astrology engines, saved profiles and cached resources keep working offline;
 * only external YouTube lesson links need the internet.
 */
export function OfflineBanner({ lang }: { lang: Lang }) {
  const [offline, setOffline] = useState<boolean>(() => isOffline());

  useEffect(() => {
    const goOnline = () => setOffline(false);
    const goOffline = () => setOffline(true);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    setOffline(isOffline());
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  if (!offline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="mt-3 flex items-start sm:items-center gap-2.5 rounded-xl border border-[var(--warn)]/40 bg-[var(--warn-soft)] px-4 py-2.5 text-xs sm:text-sm"
    >
      <WifiOff className="w-4 h-4 text-[var(--warn)] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
      <p className="leading-relaxed">
        <span className="font-bold">{T(lang, 'You are offline.', 'आप ऑफ़लाइन हैं।')}</span>{' '}
        {T(
          lang,
          'Kundali, Panchang, Lal Kitab, Numerology and saved data still work. Only YouTube lesson links and first-time downloads need internet.',
          'कुंडली, पंचांग, लाल किताब, अंकशास्त्र व सहेजा डेटा अब भी काम करते हैं। केवल YouTube पाठ लिंक और पहली बार डाउनलोड के लिए इंटरनेट चाहिए।'
        )}
      </p>
    </div>
  );
}

/**
 * Install prompt banner:
 *  - Chromium / Android: uses the browser's `beforeinstallprompt` event.
 *  - iPhone / iPad Safari: shows Share → Add to Home Screen instructions.
 * Hidden when already installed as a standalone app or after the visitor
 * dismisses it once.
 */
export function InstallBanner({ lang }: { lang: Lang }) {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [iosAvailable, setIosAvailable] = useState(false);
  const [iosHelp, setIosHelp] = useState(false);
  const [installed, setInstalled] = useState<boolean>(() => isStandaloneMode());
  const [dismissed, setDismissed] = useState<boolean>(() => isInstallDismissed());

  useEffect(() => {
    if (isStandaloneMode()) {
      setInstalled(true);
      return;
    }
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPromptEvent(null);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    if (isIosBrowser()) setIosAvailable(true);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const installable = !!promptEvent || iosAvailable;
  if (installed || dismissed || !installable) return null;

  const handleInstall = async () => {
    if (promptEvent) {
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice?.outcome === 'accepted') setInstalled(true);
      } catch {}
      setPromptEvent(null);
      return;
    }
    setIosHelp(true);
  };

  const handleDismiss = () => {
    dismissInstall();
    setDismissed(true);
  };

  return (
    <div
      role="region"
      aria-label={T(lang, 'Install DailyBodh app', 'DailyBodh ऐप इंस्टॉल करें')}
      className="mt-3 surface-card px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3"
    >
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <span className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
          <Smartphone className="w-4.5 h-4.5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <div className="font-bold text-sm">{T(lang, 'Install DailyBodh for free', 'DailyBodh निःशुल्क इंस्टॉल करें')}</div>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed mt-0.5">
            {T(
              lang,
              'Add it to your home screen — opens full-screen and works offline. No store, no account.',
              'होम स्क्रीन पर जोड़ें — फुल-स्क्रीन खुलेगा और ऑफ़लाइन काम करेगा। कोई स्टोर नहीं, कोई खाता नहीं।'
            )}
          </p>
          {iosHelp && (
            <p className="text-xs text-[var(--accent)] leading-relaxed mt-1.5 flex items-center gap-1.5 flex-wrap">
              <Share className="w-3.5 h-3.5" aria-hidden="true" />
              {T(
                lang,
                'In Safari tap the Share button, then “Add to Home Screen”.',
                'Safari में Share बटन दबाएँ, फिर “Add to Home Screen” चुनें।'
              )}
            </p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
        <button type="button" onClick={handleInstall} className="btn-primary py-1.5 px-3 text-xs">
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          {promptEvent
            ? T(lang, 'Install app', 'ऐप इंस्टॉल करें')
            : T(lang, 'How to install', 'इंस्टॉल कैसे करें')}
        </button>
        <button
          type="button"
          onClick={handleDismiss}
          className="btn-secondary py-1.5 px-2"
          aria-label={T(lang, 'Dismiss install banner', 'इंस्टॉल बैनर हटाएँ')}
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function PwaNotices({ lang }: { lang: Lang }) {
  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 no-print empty:hidden">
      <OfflineBanner lang={lang} />
      <InstallBanner lang={lang} />
    </div>
  );
}
