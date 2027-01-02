import { useState } from 'react';
import {
  AlertTriangle,
  Clock,
  Download,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { Lang } from '../engines/types';
import { exportFullBackup } from '../engines/storage';
import {
  AUTO_LOCK_OPTIONS,
  RETENTION_OPTIONS,
  isValidPinFormat,
  loadPrivacySettings,
  removePin,
  retentionOptionLabel,
  retentionText,
  setPin,
  setPrivateMode,
  updatePrivacySettings,
  verifyPin,
  wipeAllData,
  type PrivacySettings,
} from '../engines/privacy';

interface PrivacyPanelProps {
  lang: Lang;
  onPrivacyChange?: (settings: PrivacySettings) => void;
  onLockNow?: () => void;
  /** Called after every personal key in this browser has been erased. */
  onWipe?: () => void;
  onToast?: (msg: string, tone?: 'good' | 'info' | 'warn') => void;
}

type PinMode = 'idle' | 'set' | 'change' | 'remove';

function ToggleRow({
  id,
  title,
  desc,
  checked,
  onChange,
  disabled,
  icon,
}: {
  id: string;
  title: string;
  desc: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  icon: React.ReactNode;
}) {
  return (
    <div className={`flex items-start justify-between gap-4 py-3 border-b border-[var(--border)] last:border-b-0 ${disabled ? 'opacity-55' : ''}`}>
      <div className="flex items-start gap-2.5 min-w-0">
        <span className="mt-0.5 text-[var(--accent)] shrink-0">{icon}</span>
        <div className="min-w-0">
          <label htmlFor={id} className="block text-sm font-semibold cursor-pointer">
            {title}
          </label>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed mt-0.5">{desc}</p>
        </div>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative shrink-0 w-11 h-6 rounded-full transition-colors cursor-pointer disabled:cursor-not-allowed ${
          checked ? 'bg-[var(--accent)]' : 'bg-[var(--border)]'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

/**
 * Privacy & Security card shown on the Profiles page. Everything here is local:
 * Private Session moves personal data to sessionStorage (cleared on tab close),
 * the PIN gates the UI on this device, and Wipe removes every personal key.
 */
export function PrivacyPanel({ lang, onPrivacyChange, onLockNow, onWipe, onToast }: PrivacyPanelProps) {
  const T = (en: string, hi: string, l: Lang = lang) => (l === 'hi' ? hi : en);
  const [settings, setSettings] = useState<PrivacySettings>(() => loadPrivacySettings());
  const [pinMode, setPinMode] = useState<PinMode>('idle');
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [confirmWipe, setConfirmWipe] = useState(false);

  const apply = (next: PrivacySettings) => {
    setSettings(next);
    onPrivacyChange?.(next);
  };

  const resetPinForm = () => {
    setPinMode('idle');
    setCurrentPin('');
    setNewPin('');
    setConfirmPin('');
    setPinError('');
  };

  const togglePrivate = (enabled: boolean) => {
    const next = setPrivateMode(enabled);
    apply(next);
    onToast?.(
      enabled
        ? T(
            'Private Session on — personal data stays in this tab and clears when it closes.',
            'निजी सत्र चालू — व्यक्तिगत डेटा इसी टैब में रहेगा और बंद होते ही मिट जाएगा।',
            lang
          )
        : T(
            'Private Session off — data is saved in this browser again.',
            'निजी सत्र बंद — डेटा अब इस ब्राउज़र में सहेजा जाएगा।',
            lang
          ),
      'info'
    );
  };

  const setRetention = (days: number) => {
    const next = updatePrivacySettings({ retentionDays: days });
    apply(next);
    onToast?.(
      days <= 0
        ? T('Retention set: data stays until you wipe it.', 'सेटिंग सेट: डेटा मिटाने तक रहेगा।', lang)
        : T(
            `Auto-erase set: clears after ${days} ${days === 1 ? 'day' : 'days'} of inactivity.`,
            `ऑटो-मिटाना सेट: ${days} दिन न खोलने पर मिट जाएगा।`,
            lang
          ),
      'info'
    );
  };

  const submitPin = (e: React.FormEvent) => {
    e.preventDefault();
    setPinError('');
    if (pinMode === 'remove') {
      if (!verifyPin(currentPin)) {
        setPinError(T('Current PIN is incorrect.', 'वर्तमान PIN गलत है।', lang));
        return;
      }
      const next = removePin();
      apply(next);
      resetPinForm();
      onToast?.(T('PIN lock removed.', 'PIN लॉक हटा दिया गया।', lang), 'good');
      return;
    }
    if (pinMode === 'change' && !verifyPin(currentPin)) {
      setPinError(T('Current PIN is incorrect.', 'वर्तमान PIN गलत है।', lang));
      return;
    }
    if (!isValidPinFormat(newPin)) {
      setPinError(T('PIN must be 4 to 8 digits.', 'PIN 4 से 8 अंकों का होना चाहिए।', lang));
      return;
    }
    if (newPin !== confirmPin) {
      setPinError(T('The two PIN entries do not match.', 'दोनों PIN मेल नहीं खाते।', lang));
      return;
    }
    setPin(newPin);
    apply(loadPrivacySettings());
    resetPinForm();
    onToast?.(
      T('PIN saved on this device. Use “Lock now” to test it.', 'PIN इस डिवाइस पर सहेजा गया। जाँचने के लिए “अभी लॉक करें” दबाएँ।', lang),
      'good'
    );
  };

  const downloadBackup = () => {
    const backup = exportFullBackup();
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dailybodh-full-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    onToast?.(T('Backup downloaded. Keep it somewhere safe.', 'बैकअप डाउनलोड हो गया। इसे सुरक्षित रखें।', lang), 'good');
  };

  const eraseEverything = () => {
    wipeAllData();
    setSettings(loadPrivacySettings());
    setConfirmWipe(false);
    resetPinForm();
    onPrivacyChange?.(loadPrivacySettings());
    onWipe?.();
    onToast?.(T('All local profiles, reports, chat and the PIN have been erased.', 'सभी स्थानीय प्रोफ़ाइल, रिपोर्ट, चैट और PIN मिटा दिए गए।', lang), 'info');
  };

  return (
    <section className="surface-card p-5 space-y-4" aria-labelledby="privacy-heading">
      <div className="flex items-start gap-3">
        <div className="p-2.5 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <h2 id="privacy-heading" className="font-bold text-base">
            {T('Privacy & Security (on this device)', 'गोपनीयता व सुरक्षा (इसी डिवाइस पर)', lang)}
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
            {T(
              'Birth details are sensitive. These free, local controls reduce what stays on a shared phone — no account, no cloud, no server.',
              'जन्म विवरण संवेदनशील होते हैं। ये निःशुल्क स्थानीय नियंत्रण साझा फ़ोन पर डेटा कम रखते हैं — कोई खाता, क्लाउड या सर्वर नहीं।',
              lang
            )}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border)] px-4">
        <ToggleRow
          id="privacy-private-mode"
          icon={<EyeOff className="w-4 h-4" />}
          title={T('Private Session', 'निजी सत्र')}
          desc={T(
            'Keep profiles, saved report and chat only in this tab. Everything is erased automatically when the tab or browser closes — so nothing survives to the next visit.',
            'प्रोफ़ाइल, सहेजी रिपोर्ट और चैट केवल इसी टैब में रखें। टैब या ब्राउज़र बंद होते ही सब अपने-आप मिट जाता है — अगली बार कुछ नहीं बचता।',
            lang
          )}
          checked={settings.privateMode}
          onChange={togglePrivate}
        />
        <ToggleRow
          id="privacy-clear-on-exit"
          icon={<Clock className="w-4 h-4" />}
          title={T('Clear on exit', 'बाहर निकलने पर साफ़ करें')}
          desc={
            settings.privateMode
              ? T(
                  'Not needed in Private Session — tab data already clears on close.',
                  'निजी सत्र में इसकी ज़रूरत नहीं — टैब बंद होने पर डेटा पहले ही मिट जाता है।',
                  lang
                )
              : T(
                  'Erase profiles, saved report and chat the next time the app opens in a new browsing session. Remember to download a backup first.',
                  'अगली बार नए सत्र में ऐप खुलने पर प्रोफ़ाइल, सहेजी रिपोर्ट और चैट मिटा दें। पहले बैकअप डाउनलोड कर लें।',
                  lang
                )
          }
          checked={settings.clearOnExit && !settings.privateMode}
          disabled={settings.privateMode}
          onChange={(v) => apply(updatePrivacySettings({ clearOnExit: v }))}
        />
        <ToggleRow
          id="privacy-safe-share"
          icon={<ShieldCheck className="w-4 h-4" />}
          title={T('Privacy-safe sharing', 'गोपनीयता-सुरक्षित साझाकरण')}
          desc={T(
            'Replace your name with “Me” in shared messages and hide it, with your birth date, on story cards.',
            'साझा संदेशों में आपका नाम “मैं” से बदलें और स्टोरी कार्ड पर नाम व जन्म तिथि छिपाएँ।',
            lang
          )}
          checked={settings.safeShare}
          onChange={(v) => apply(updatePrivacySettings({ safeShare: v }))}
        />
      </div>

      {/* Inactivity auto-erase */}
      <div className="rounded-xl border border-[var(--border)] p-4 space-y-3">
        <div className="flex items-start gap-2.5">
          <Clock className="w-4 h-4 text-[var(--accent)] mt-0.5 shrink-0" />
          <div>
            <h3 className="text-sm font-semibold">
              {T('Auto-erase after inactivity', 'निष्क्रियता पर अपने-आप मिटाएँ', lang)}
            </h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed mt-0.5">
              {T(
                'If you do not open DailyBodh for this long, saved profiles, reports and chat on this device are erased automatically. Your settings and PIN stay.',
                'इतने समय तक DailyBodh न खोलने पर इस डिवाइस की सहेजी प्रोफ़ाइल, रिपोर्ट और चैट अपने-आप मिट जाएँगी। सेटिंग्स और PIN बने रहेंगे।',
                lang
              )}
            </p>
          </div>
        </div>
        <div
          role="group"
          aria-label={T('Auto-erase after inactivity', 'निष्क्रियता पर अपने-आप मिटाएँ', lang)}
          className="flex flex-wrap gap-2"
        >
          {RETENTION_OPTIONS.map((d) => {
            const active = settings.retentionDays === d;
            return (
              <button
                key={d}
                type="button"
                aria-pressed={active}
                onClick={() => setRetention(d)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                  active
                    ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                    : 'bg-[var(--bg-elevated)] text-[var(--text)] border-[var(--border)] hover:border-[var(--accent)]'
                }`}
              >
                {retentionOptionLabel(d, lang)}
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
          <span className="font-semibold text-[var(--text)]">{T('On this device:', 'इस डिवाइस पर:', lang)}</span>{' '}
          {retentionText(settings.retentionDays, lang)}
        </p>
      </div>

      {/* PIN lock */}
      <div className="rounded-xl border border-[var(--border)] p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <KeyRound className="w-4 h-4 text-[var(--accent)] mt-0.5 shrink-0" />
            <div>
              <h3 className="text-sm font-semibold">{T('Local PIN lock', 'स्थानीय PIN लॉक', lang)}</h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed mt-0.5">
                {settings.pinHash
                  ? T(
                      'PIN lock is on. The app asks for the PIN when opened or after idle time.',
                      'PIN लॉक चालू है। ऐप खोलने पर या निष्क्रिय समय के बाद PIN माँगा जाएगा।',
                      lang
                    )
                  : T(
                      'Add a 4–8 digit PIN to hide profiles, charts and reports when someone else picks up your phone.',
                      '4–8 अंकों का PIN जोड़ें ताकि कोई और फ़ोन लेने पर प्रोफ़ाइल, कुंडली और रिपोर्ट छिपी रहें।',
                      lang
                    )}
              </p>
            </div>
          </div>
          <span
            className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
              settings.pinHash
                ? 'bg-[var(--good-soft)] text-[var(--good)]'
                : 'bg-[var(--bg-muted)] text-[var(--text-muted)]'
            }`}
          >
            {settings.pinHash ? T('PIN on', 'PIN चालू') : T('PIN off', 'PIN बंद')}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {settings.pinHash ? (
            <>
              <button
                type="button"
                onClick={onLockNow}
                className="btn-primary text-xs py-1.5 px-3"
              >
                <Lock className="w-3.5 h-3.5" />
                {T('Lock now', 'अभी लॉक करें', lang)}
              </button>
              <button
                type="button"
                onClick={() => {
                  resetPinForm();
                  setPinMode(pinMode === 'change' ? 'idle' : 'change');
                }}
                className="btn-secondary text-xs py-1.5 px-3"
              >
                {T('Change PIN', 'PIN बदलें', lang)}
              </button>
              <button
                type="button"
                onClick={() => {
                  resetPinForm();
                  setPinMode(pinMode === 'remove' ? 'idle' : 'remove');
                }}
                className="btn-secondary text-xs py-1.5 px-3 text-[var(--bad)]"
              >
                {T('Remove PIN', 'PIN हटाएँ', lang)}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                resetPinForm();
                setPinMode(pinMode === 'set' ? 'idle' : 'set');
              }}
              className="btn-primary text-xs py-1.5 px-3"
            >
              <KeyRound className="w-3.5 h-3.5" />
              {T('Set PIN', 'PIN सेट करें', lang)}
            </button>
          )}

          <label className="flex items-center gap-2 text-xs text-[var(--text-muted)] sm:ml-auto">
            <Clock className="w-3.5 h-3.5" />
            <span>{T('Auto-lock after', 'ऑटो-लॉक समय', lang)}</span>
            <select
              aria-label={T('Auto-lock after', 'ऑटो-लॉक समय', lang)}
              className="input-field py-1.5 px-2 text-xs"
              value={settings.autoLockMinutes}
              disabled={!settings.pinHash}
              onChange={(e) => apply(updatePrivacySettings({ autoLockMinutes: Number(e.target.value) }))}
            >
              {AUTO_LOCK_OPTIONS.map((m) => (
                <option key={m} value={m}>
                  {m === 0
                    ? T('Only on open / manual', 'केवल खोलने/मैन्युअल पर')
                    : T(`${m} min`, `${m} मिनट`)}
                </option>
              ))}
            </select>
          </label>
        </div>

        {pinMode !== 'idle' && (
          <form onSubmit={submitPin} className="rounded-lg bg-[var(--bg-muted)] p-3.5 space-y-3">
            <p className="text-xs font-semibold">
              {pinMode === 'set' && T('Choose a 4–8 digit PIN', '4–8 अंकों का PIN चुनें', lang)}
              {pinMode === 'change' && T('Change your PIN', 'अपना PIN बदलें', lang)}
              {pinMode === 'remove' && T('Confirm current PIN to remove the lock', 'लॉक हटाने के लिए वर्तमान PIN की पुष्टि करें', lang)}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {pinMode !== 'set' && (
                <label className="text-xs font-semibold text-[var(--text-muted)] space-y-1 block">
                  <span>{T('Current PIN', 'वर्तमान PIN', lang)}</span>
                  <input
                    type="password"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={8}
                    className="input-field w-full py-1.5 tracking-widest"
                    value={currentPin}
                    onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, ''))}
                  />
                </label>
              )}
              {pinMode !== 'remove' && (
                <>
                  <label className="text-xs font-semibold text-[var(--text-muted)] space-y-1 block">
                    <span>{T('New PIN', 'नया PIN', lang)}</span>
                    <input
                      type="password"
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={8}
                      className="input-field w-full py-1.5 tracking-widest"
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                    />
                  </label>
                  <label className="text-xs font-semibold text-[var(--text-muted)] space-y-1 block">
                    <span>{T('Confirm new PIN', 'नया PIN दोहराएँ', lang)}</span>
                    <input
                      type="password"
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={8}
                      className="input-field w-full py-1.5 tracking-widest"
                      value={confirmPin}
                      onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                    />
                  </label>
                </>
              )}
            </div>
            {pinError && (
              <p role="alert" className="text-xs font-semibold text-[var(--bad)]">
                {pinError}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <button type="submit" className="btn-primary text-xs py-1.5 px-3">
                {pinMode === 'remove' ? T('Remove PIN', 'PIN हटाएँ', lang) : T('Save PIN', 'PIN सहेजें', lang)}
              </button>
              <button type="button" onClick={resetPinForm} className="btn-secondary text-xs py-1.5 px-3">
                {T('Cancel', 'रद्द करें', lang)}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Wipe */}
      <div className="rounded-xl border border-[var(--bad)]/30 p-4 space-y-3">
        {!confirmWipe ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Trash2 className="w-4 h-4 text-[var(--bad)] mt-0.5 shrink-0" />
              <div>
                <h3 className="text-sm font-semibold">{T('Wipe my data', 'मेरा डेटा मिटाएँ', lang)}</h3>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed mt-0.5">
                  {T(
                    'Erase all profiles, saved Sukhi report, chat history and the PIN from this browser.',
                    'इस ब्राउज़र से सभी प्रोफ़ाइल, सहेजी सुखी रिपोर्ट, चैट इतिहास और PIN मिटा दें।',
                    lang
                  )}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setConfirmWipe(true)}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-[var(--bad)] text-[var(--bad)] hover:bg-[var(--bad)] hover:text-white transition cursor-pointer"
            >
              {T('Wipe my data', 'मेरा डेटा मिटाएँ', lang)}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs font-semibold text-[var(--bad)] flex items-start gap-2 leading-relaxed">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              {T(
                'This cannot be undone. Want a backup file first? Download it now, then erase.',
                'इसे वापस नहीं लाया जा सकता। पहले बैकअप चाहिए? अभी डाउनलोड करें, फिर मिटाएँ।',
                lang
              )}
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={downloadBackup} className="btn-secondary text-xs py-1.5 px-3">
                <Download className="w-3.5 h-3.5" />
                {T('Download backup first', 'पहले बैकअप डाउनलोड करें', lang)}
              </button>
              <button
                type="button"
                onClick={eraseEverything}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-[var(--bad)] text-white cursor-pointer inline-flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {T('Yes, wipe everything', 'हाँ, सब मिटाएँ', lang)}
              </button>
              <button type="button" onClick={() => setConfirmWipe(false)} className="btn-secondary text-xs py-1.5 px-3">
                {T('Cancel', 'रद्द करें', lang)}
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed flex items-start gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-[var(--good)] shrink-0 mt-0.5" />
        {T(
          'Honest note: everything runs offline in your browser. The PIN is a screen lock checked on this device (stored only as a salted hash) — it hides the UI from casual viewers, but it is not disk encryption. Anyone with full access to this browser profile or developer tools could read saved data. For shared devices, use Private Session or wipe after use.',
          'सच्ची बात: सब कुछ आपके ब्राउज़र में ऑफ़लाइन चलता है। PIN एक स्क्रीन-लॉक है जो इसी डिवाइस पर जाँचा जाता है (केवल salted hash के रूप में सहेजा गया) — यह सामान्य दृष्टि से UI छिपाता है, पर डिस्क एन्क्रिप्शन नहीं है। पूरे ब्राउज़र प्रोफ़ाइल या developer tools की पहुँच रखने वाला व्यक्ति सहेजा डेटा पढ़ सकता है। साझा डिवाइस पर निजी सत्र चलाएँ या उपयोग के बाद डेटा मिटाएँ।',
          lang
        )}
      </p>
    </section>
  );
}
