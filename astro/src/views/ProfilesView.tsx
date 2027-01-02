import { useEffect, useState } from 'react';
import { Users, Plus, Trash2, Download, Upload, Check, ShieldCheck, RotateCcw } from 'lucide-react';
import type { BirthProfile, Lang } from '../engines/types';
import { ProfileForm } from '../components/ProfileForm';
import { PrivacyPanel } from '../components/PrivacyPanel';
import { exportFullBackup, parseFullBackup, restoreFullBackup } from '../engines/storage';
import type { PrivacySettings } from '../engines/privacy';

interface ProfilesViewProps {
  profiles: BirthProfile[];
  activeId: string;
  lang: Lang;
  onSelect: (id: string) => void;
  onSaveProfile: (p: BirthProfile) => void;
  onDeleteProfile: (id: string) => void;
  onImportAll: (list: BirthProfile[]) => void;
  onToast: (msg: string, tone?: 'good' | 'info' | 'warn') => void;
  onPrivacyChange?: (settings: PrivacySettings) => void;
  onLockNow?: () => void;
  onWipe?: () => void;
  /** When true, open the "New Profile" form (used by the home quick action). */
  startNew?: boolean;
  /** Called once the startNew request has been consumed so later visits stay on the list. */
  onStartNewHandled?: () => void;
}

export function ProfilesView({
  profiles,
  activeId,
  lang,
  onSelect,
  onSaveProfile,
  onDeleteProfile,
  onImportAll,
  onToast,
  onPrivacyChange,
  onLockNow,
  onWipe,
  startNew,
  onStartNewHandled,
}: ProfilesViewProps) {
  const [editing, setEditing] = useState<BirthProfile | 'new' | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (!startNew) return;
    setEditing('new');
    onStartNewHandled?.();
  }, [startNew, onStartNewHandled]);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(profiles, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dailybodh-profiles-backup.json`;
    a.click();
    URL.revokeObjectURL(url);
    onToast(lang === 'hi' ? 'प्रोफ़ाइल बैकअप डाउनलोड हो गया!' : 'Profiles backup exported!', 'good');
  };

  const importJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].date) {
          onImportAll(parsed);
          onToast(lang === 'hi' ? `${parsed.length} प्रोफ़ाइल इम्पोर्ट हुईं!` : `Imported ${parsed.length} profile(s)!`, 'good');
        } else {
          onToast(lang === 'hi' ? 'अमान्य बैकअप फ़ाइल।' : 'Invalid JSON backup file.', 'warn');
        }
      } catch {
        onToast(lang === 'hi' ? 'फ़ाइल पढ़ने में त्रुटि।' : 'Could not parse JSON file.', 'warn');
      }
    };
    reader.readAsText(file);
  };

  const exportFullBackupJson = () => {
    const backup = exportFullBackup();
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dailybodh-full-backup.json`;
    a.click();
    URL.revokeObjectURL(url);
    const count = Object.keys(backup.data).length;
    onToast(
      lang === 'hi'
        ? `पूर्ण बैकअप डाउनलोड हो गया (${count} डेटा खंड)!`
        : `Full backup exported (${count} data sections)!`,
      'good'
    );
  };

  const importFullBackupJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseFullBackup(String(reader.result));
      if (!parsed.ok) {
        onToast(
          lang === 'hi' ? 'अमान्य पूर्ण बैकअप फ़ाइल।' : 'This is not a valid DailyBodh full backup file.',
          'warn'
        );
        return;
      }
      const count = restoreFullBackup(parsed.backup);
      onToast(
        lang === 'hi'
          ? `${count} खंड पुनर्स्थापित — पेज रीफ़्रेश हो रहा है…`
          : `Restored ${count} data sections — reloading…`,
        'good'
      );
      setTimeout(() => window.location.reload(), 500);
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Users className="w-6 h-6 text-[var(--accent)]" />
            {lang === 'hi' ? 'मेरी जन्म प्रोफ़ाइल वॉल्ट' : 'Unified Profile Vault'}
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {lang === 'hi'
              ? 'सभी प्रोफ़ाइल केवल आपके ब्राउज़र में सहेजी जाती हैं — कोई खाता या सर्वर नहीं। नीचे निजी सत्र, PIN लॉक व डेटा मिटाने के विकल्प हैं।'
              : 'All profiles stay in your browser only — no account, no server. Use Private Session, PIN lock or Wipe below for more control.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 no-print">
          <button onClick={() => setEditing('new')} className="btn-primary">
            <Plus className="w-4 h-4" />
            {lang === 'hi' ? 'नई प्रोफ़ाइल' : 'New Profile'}
          </button>
          <button onClick={exportJson} className="btn-secondary">
            <Download className="w-4 h-4" />
            {lang === 'hi' ? 'बैकअप' : 'Export'}
          </button>
          <label className="btn-secondary cursor-pointer">
            <Upload className="w-4 h-4" />
            {lang === 'hi' ? 'इम्पोर्ट' : 'Import'}
            <input type="file" accept="application/json" className="hidden" onChange={importJson} />
          </label>
        </div>
      </div>

      {editing && (
        <div className="surface-card p-5 sm:p-6">
          <h2 className="font-bold text-lg mb-4">
            {editing === 'new'
              ? lang === 'hi' ? 'नई जन्म प्रोफ़ाइल जोड़ें' : 'Add New Birth Profile'
              : lang === 'hi' ? 'प्रोफ़ाइल संपादित करें' : 'Edit Profile'}
          </h2>
          <ProfileForm
            initial={editing === 'new' ? null : editing}
            lang={lang}
            onSave={(p) => {
              onSaveProfile(p);
              setEditing(null);
            }}
            onCancel={() => setEditing(null)}
          />
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {profiles.map((p) => {
          const isActive = p.id === activeId;
          return (
            <div
              key={p.id}
              className={`surface-card p-5 space-y-3 border-2 transition ${
                isActive ? 'border-[var(--accent)]' : 'border-[var(--border)]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-lg">{p.name}</div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {p.date} • {p.time} • {p.cityName}
                  </div>
                  <div className="text-[11px] uppercase font-semibold text-[var(--indigo)] mt-1">
                    {p.ayanamsa} • {p.gender}
                  </div>
                </div>
                {isActive && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                    <Check className="w-3 h-3" />
                    {lang === 'hi' ? 'सक्रिय' : 'Active'}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--border)]">
                {!isActive && (
                  <button onClick={() => onSelect(p.id)} className="btn-primary text-xs py-1.5 px-3">
                    {lang === 'hi' ? 'सक्रिय करें' : 'Use Active'}
                  </button>
                )}
                <button onClick={() => setEditing(p)} className="btn-secondary text-xs py-1.5 px-3">
                  {lang === 'hi' ? 'बदलें' : 'Edit'}
                </button>
                {profiles.length > 1 && (
                  confirmDeleteId === p.id ? (
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => {
                          onDeleteProfile(p.id);
                          setConfirmDeleteId(null);
                        }}
                        className="text-xs px-2.5 py-1.5 rounded-lg bg-[var(--bad)] text-white font-semibold cursor-pointer"
                      >
                        {lang === 'hi' ? 'पुष्टि करें' : 'Confirm'}
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="btn-secondary text-xs py-1.5 px-2.5"
                      >
                        {lang === 'hi' ? 'नहीं' : 'Cancel'}
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmDeleteId(p.id)}
                      className="btn-secondary text-xs py-1.5 px-2.5 text-[var(--bad)]"
                      title={lang === 'hi' ? 'हटाएँ' : 'Delete'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Privacy & Security: Private Session, PIN lock, auto-lock, clear-on-exit, wipe */}
      <PrivacyPanel
        lang={lang}
        onPrivacyChange={onPrivacyChange}
        onLockNow={onLockNow}
        onWipe={onWipe}
        onToast={onToast}
      />

      {/* Full offline backup: profiles + saved Sukhi report + Sukhi Sathi chat + settings */}
      <section className="surface-card p-5 space-y-3">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-[var(--indigo-soft)] text-[var(--indigo)] shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-base">
              {lang === 'hi' ? 'पूर्ण ऑफलाइन बैकअप (सब कुछ एक फ़ाइल में)' : 'Complete Offline Backup (everything in one file)'}
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
              {lang === 'hi'
                ? 'सभी प्रोफ़ाइलें, सहेजी गई सुखी AI रिपोर्ट, सुखी साथी की बातचीत, भाषा और थीम — एक JSON फ़ाइल में निर्यात करें और किसी भी फ़ोन/ब्राउज़र में पुनर्स्थापित करें। फ़ाइल आपके डिवाइस पर ही बनती है, कहीं अपलोड नहीं होती।'
                : 'All profiles, your saved Sukhi AI report, Sukhi Sathi chat history, language and theme — exported as one JSON file and restored on any phone or browser. The file is created on your device and never uploaded.'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={exportFullBackupJson} className="btn-secondary text-xs">
            <Download className="w-4 h-4" />
            {lang === 'hi' ? 'पूर्ण बैकअप डाउनलोड करें' : 'Download Full Backup'}
          </button>
          <label className="btn-secondary text-xs cursor-pointer">
            <RotateCcw className="w-4 h-4" />
            {lang === 'hi' ? 'पूर्ण बैकअप पुनर्स्थापित करें' : 'Restore Full Backup'}
            <input type="file" accept="application/json,.json" className="hidden" onChange={importFullBackupJson} />
          </label>
        </div>
      </section>
    </div>
  );
}
