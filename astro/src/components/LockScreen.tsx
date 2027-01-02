import { useState } from 'react';
import { Delete, KeyRound, Languages, Lock, ShieldCheck } from 'lucide-react';
import type { Lang } from '../engines/types';

interface LockScreenProps {
  lang: Lang;
  onLangToggle: () => void;
  /** Return true when the PIN is correct. */
  onSubmit: (pin: string) => boolean;
  onUnlocked: () => void;
  /** Erase all local data (profiles, reports, chat, PIN) when the PIN is forgotten. */
  onErase: () => void;
}

/**
 * Full-screen local PIN gate. While locked, App renders only this component —
 * no profile names, charts or chat content are mounted in the page.
 */
export function LockScreen({ lang, onLangToggle, onSubmit, onUnlocked, onErase }: LockScreenProps) {
  const T = (en: string, hi: string, l: Lang = lang) => (l === 'hi' ? hi : en);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [confirmErase, setConfirmErase] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin) {
      setError(T('Enter your PIN to unlock.', 'खोलने के लिए अपना PIN दर्ज करें।', lang));
      return;
    }
    if (onSubmit(pin)) {
      setPin('');
      setError('');
      onUnlocked();
    } else {
      setPin('');
      setError(T('Incorrect PIN. Please try again.', 'गलत PIN। कृपया फिर प्रयास करें।', lang));
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 relative overflow-hidden">
      <div className="mandala-bg absolute inset-0 opacity-60 pointer-events-none" aria-hidden="true" />
      <div className="relative w-full max-w-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="w-9 h-9 rounded-lg shadow-sm" />
            <div className="leading-tight">
              <div className="font-display font-bold text-lg">DailyBodh Astro</div>
              <div className="text-[10px] font-semibold uppercase tracking-wide text-[var(--accent)]">
                {T('Private · On-device', 'निजी · आपके डिवाइस पर', lang)}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onLangToggle}
            className="btn-secondary py-1.5 px-2.5 text-xs"
            aria-label={lang === 'en' ? 'Switch to Hindi' : 'Switch to English'}
          >
            <Languages className="w-4 h-4" />
            <span>{lang === 'en' ? 'हिन्दी' : 'EN'}</span>
          </button>
        </div>

        <section className="surface-card p-6 sm:p-7 space-y-5 text-center">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
            <Lock className="w-7 h-7" />
          </div>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold">
              {T('App is locked', 'ऐप लॉक है')}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1.5 leading-relaxed">
              {T(
                'Enter your local PIN to see your saved profiles, charts and reports.',
                'अपनी सहेजी प्रोफ़ाइल, कुंडली और रिपोर्ट देखने के लिए अपना स्थानीय PIN दर्ज करें।',
                lang
              )}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3 text-left">
            <label htmlFor="lock-pin" className="block text-xs font-semibold text-[var(--text-muted)]">
              {T('Local PIN', 'स्थानीय PIN', lang)}
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                id="lock-pin"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                autoFocus
                maxLength={8}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value.replace(/\D/g, ''));
                  if (error) setError('');
                }}
                className="input-field w-full pl-9 tracking-[0.35em] text-center font-bold"
                placeholder="••••"
                aria-invalid={!!error}
                aria-describedby={error ? 'lock-pin-error' : undefined}
              />
            </div>
            {error && (
              <p id="lock-pin-error" role="alert" className="text-xs font-semibold text-[var(--bad)]">
                {error}
              </p>
            )}
            <button type="submit" className="btn-primary w-full justify-center py-2.5">
              <Lock className="w-4 h-4" />
              {T('Unlock', 'खोलें', lang)}
            </button>
          </form>

          <p className="text-[11px] text-[var(--text-muted)] flex items-start gap-1.5 text-left leading-relaxed">
            <ShieldCheck className="w-3.5 h-3.5 text-[var(--good)] shrink-0 mt-0.5" />
            {T(
              'Your PIN is checked on this device only. Nothing is sent anywhere.',
              'आपका PIN केवल इसी डिवाइस पर जाँचा जाता है। कुछ भी कहीं नहीं भेजा जाता।',
              lang
            )}
          </p>
        </section>

        <section className="surface-card p-4 space-y-2 text-center">
          {confirmErase ? (
            <>
              <p className="text-xs font-semibold text-[var(--bad)] leading-relaxed">
                {T(
                  'Erase all profiles, saved reports, chat history and the PIN from this browser? This cannot be undone.',
                  'क्या इस ब्राउज़र से सभी प्रोफ़ाइल, सहेजी रिपोर्ट, चैट इतिहास और PIN हमेशा के लिए मिटा दें? इसे वापस नहीं लाया जा सकता।',
                  lang
                )}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmErase(false);
                    onErase();
                  }}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-[var(--bad)] text-white cursor-pointer"
                >
                  <Delete className="w-3.5 h-3.5 inline mr-1" />
                  {T('Yes, erase everything', 'हाँ, सब मिटाएँ', lang)}
                </button>
                <button type="button" onClick={() => setConfirmErase(false)} className="btn-secondary text-xs py-1.5 px-3">
                  {T('Cancel', 'रद्द करें', lang)}
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmErase(true)}
              className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--bad)] cursor-pointer inline-flex items-center gap-1"
            >
              <Delete className="w-3.5 h-3.5" />
              {T('Forgot PIN? Erase local data', 'PIN भूल गए? स्थानीय डेटा मिटाएँ', lang)}
            </button>
          )}
        </section>
      </div>
    </div>
  );
}
