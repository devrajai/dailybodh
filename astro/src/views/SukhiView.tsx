import { useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  HeartHandshake,
  MessageCircleHeart,
  Pencil,
  ShieldCheck,
  Sparkles,
  User,
  WifiOff,
} from 'lucide-react';
import type { BirthProfile, Lang } from '../engines/types';
import type { SukhiInput, SukhiReport } from '../engines/sukhiTypes';
import { generateSukhiReport } from '../engines/sukhi';
import { fmtDisplayDate, fmtDisplayTime } from '../engines/sukhiContent';
import { readPersonalItem, writePersonalItem } from '../engines/privacy';
import { SukhiReportForm, type SukhiFormInitial } from '../components/SukhiReportForm';
import { SukhiReportView } from '../components/SukhiReportView';
import { SukhiChatPanel } from '../components/SukhiChatPanel';

interface SukhiViewProps {
  activeProfile: BirthProfile;
  lang: Lang;
  safeShare?: boolean;
  onToast: (message: string, tone?: 'good' | 'info' | 'warn') => void;
  onShareWhatsApp: (text: string) => void;
}

interface SavedSukhi {
  input: SukhiInput;
  generatedAt: string;
}

const SAVED_KEY = 'dailybodh_sukhi_report_v1';

function loadSaved(): SavedSukhi | null {
  try {
    const raw = readPersonalItem(SAVED_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedSukhi;
    const i = parsed?.input;
    if (
      !i ||
      typeof i.name !== 'string' ||
      typeof i.date !== 'string' ||
      typeof i.time !== 'string' ||
      typeof i.cityName !== 'string' ||
      typeof i.lat !== 'number' ||
      typeof i.lon !== 'number' ||
      typeof i.tzOffsetMin !== 'number'
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function saveReportInput(saved: SavedSukhi): void {
  writePersonalItem(SAVED_KEY, JSON.stringify(saved));
}

function inputToInitial(i: SukhiInput): SukhiFormInitial {
  return {
    name: i.name,
    date: i.date,
    time: i.time,
    cityName: i.cityName,
    gender: i.gender,
    ayanamsa: i.ayanamsa,
    relationshipStatus: i.relationshipStatus,
  };
}

function profileToInitial(p: BirthProfile): SukhiFormInitial {
  return {
    name: p.name,
    date: p.date,
    time: p.time,
    cityName: p.cityName,
    gender: p.gender,
    ayanamsa: p.ayanamsa,
    relationshipStatus: 'prefer-not',
  };
}

const T = (en: string, hi: string, lang: Lang) => (lang === 'hi' ? hi : en);

export function SukhiView({ activeProfile, lang, safeShare = false, onToast, onShareWhatsApp }: SukhiViewProps) {
  const [saved] = useState<SavedSukhi | null>(() => loadSaved());
  const [report, setReport] = useState<SukhiReport | null>(() => {
    if (!saved) return null;
    try {
      return generateSukhiReport(saved.input);
    } catch {
      return null;
    }
  });
  const [mode, setMode] = useState<'report' | 'chat'>('report');
  const [showForm, setShowForm] = useState<boolean>(() => !saved);
  const [formKey, setFormKey] = useState(0);
  const [formInitial, setFormInitial] = useState<SukhiFormInitial | null>(() => {
    if (saved) return inputToInitial(saved.input);
    return null;
  });

  const handleGenerate = (input: SukhiInput) => {
    try {
      const rep = generateSukhiReport(input);
      setReport(rep);
      saveReportInput({ input, generatedAt: rep.generatedAt });
      setShowForm(false);
      setMode('report');
      onToast(
        T(
          `${input.name}'s 5-year Sukhi report is ready ✨`,
          `${input.name} की 5 वर्षीय सुखी रिपोर्ट तैयार है ✨`,
          lang
        ),
        'good'
      );
      window.setTimeout(() => {
        document.getElementById('sukhi-report')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    } catch {
      onToast(
        T('Could not generate the report. Please check details and try again.', 'रिपोर्ट नहीं बन सकी। कृपया विवरण जाँचकर फिर प्रयास करें।', lang),
        'warn'
      );
    }
  };

  const openForm = (initial: SukhiFormInitial | null) => {
    setFormInitial(initial);
    setFormKey((k) => k + 1);
    setShowForm(true);
    setMode('report');
    window.setTimeout(() => {
      document.getElementById('sukhi-form-anchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const useActiveProfile = () => {
    openForm(profileToInitial(activeProfile));
    onToast(
      T(
        `Filled with ${activeProfile.name}'s profile — you can edit anything before generating.`,
        `${activeProfile.name} की प्रोफ़ाइल भर दी गई — बनाने से पहले कुछ भी बदल सकते हैं।`,
        lang
      ),
      'info'
    );
  };

  const editCurrent = () => {
    if (!report) return;
    openForm(inputToInitial(report.input));
  };

  const goToChat = () => {
    setMode('chat');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToReport = () => {
    setMode('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-5">
      {/* Hero header */}
      <section className="surface-card overflow-hidden">
        <div className="mandala-bg p-5 sm:p-7">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--accent)] mb-2">
                <HeartHandshake className="w-4 h-4" />
                {T('Sukhi AI · Life, Love & Healing', 'सुखी AI · जीवन, प्रेम व उपचार', lang)}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold leading-tight mb-2">
                {T(
                  'One simple window for your next five years — and a companion to talk to.',
                  'अगले पाँच वर्षों के लिए एक सरल खिड़की — और बात करने का एक साथी।',
                  lang
                )}
              </h1>
              <p className="text-sm sm:text-[15px] text-[var(--text-muted)] leading-relaxed">
                {T(
                  'Enter date of birth, time and place once. Sukhi builds a detailed, year-by-year life roadmap, love & compatibility map, healing practices and communication scripts — completely free, offline and private.',
                  'एक बार जन्म तिथि, समय और स्थान भरें। सुखी विस्तृत वर्ष-दर-वर्ष जीवन रोडमैप, प्रेम व सामंजस्य मानचित्र, उपचार अभ्यास और संवाद वाक्य बनाता है — पूर्णतः निःशुल्क, ऑफलाइन और निजी।',
                  lang
                )}
              </p>
              <div className="flex flex-wrap gap-1.5 mt-3">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[var(--good-soft)] text-[var(--good)]">
                  <ShieldCheck className="w-3.5 h-3.5" /> {T('100% Free · No subscription', '100% निःशुल्क · कोई सदस्यता नहीं', lang)}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[var(--indigo-soft)] text-[var(--indigo)]">
                  <WifiOff className="w-3.5 h-3.5" /> {T('Works offline · Zero API', 'ऑफलाइन चलता है · शून्य API', lang)}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Sparkles className="w-3.5 h-3.5" /> {T('Saved only on this device', 'केवल इसी डिवाइस पर सहेजा', lang)}
                </span>
              </div>
            </div>

            {/* Mode switcher */}
            <div className="flex flex-col gap-2 shrink-0 w-full lg:w-auto">
              <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-[var(--bg-elevated)]/85 border border-[var(--border)]">
                <button
                  type="button"
                  onClick={goToReport}
                  className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                    mode === 'report'
                      ? 'bg-[var(--accent)] text-white shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  {T('5-Year Report', '5 वर्षीय रिपोर्ट', lang)}
                </button>
                <button
                  type="button"
                  onClick={goToChat}
                  className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                    mode === 'chat'
                      ? 'bg-[var(--indigo)] text-white shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  <MessageCircleHeart className="w-4 h-4" />
                  {T('Sukhi Sathi · Talk & Heal', 'सुखी साथी · बातें व उपचार', lang)}
                </button>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] text-center leading-relaxed">
                {T(
                  mode === 'report'
                    ? 'Detailed report like a personal book — ready in seconds.'
                    : 'A private listening companion for feelings, self-love & tough talks.',
                  mode === 'report'
                    ? 'एक व्यक्तिगत पुस्तक जैसी विस्तृत रिपोर्ट — कुछ ही पलों में तैयार।'
                    : 'भावनाओं, आत्म-प्रेम और कठिन बातचीत के लिए निजी साथी।',
                  lang
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================= REPORT MODE ============================= */}
      {mode === 'report' && (
        <>
          <div id="sukhi-form-anchor" />
          {showForm || !report ? (
            <div className="space-y-4">
              {/* Active profile quick-fill */}
              <div className="surface-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[var(--indigo-soft)] text-[var(--indigo)] flex items-center justify-center shrink-0">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold">
                      {T('Already have a profile?', 'पहले से प्रोफ़ाइल है?', lang)}
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">
                      {T('Active profile', 'सक्रिय प्रोफ़ाइल', lang)}: <strong>{activeProfile.name}</strong> ·{' '}
                      {fmtDisplayDate(activeProfile.date, lang)} · {fmtDisplayTime(activeProfile.time, lang)} · {activeProfile.cityName}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={useActiveProfile} className="btn-secondary py-2 text-xs sm:text-sm">
                    <Sparkles className="w-4 h-4" />
                    {T('Use active profile', 'सक्रिय प्रोफ़ाइल भरें', lang)}
                  </button>
                  {report && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowForm(false);
                        setFormInitial(inputToInitial(report.input));
                      }}
                      className="btn-secondary py-2 text-xs sm:text-sm"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      {T('Back to my report', 'मेरी रिपोर्ट पर लौटें', lang)}
                    </button>
                  )}
                </div>
              </div>

              <SukhiReportForm
                key={formKey}
                lang={lang}
                initial={formInitial}
                onGenerate={handleGenerate}
                onCancel={report ? () => setShowForm(false) : undefined}
              />

              {!report && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="surface-muted p-4">
                    <div className="text-lg mb-1">🗓️</div>
                    <div className="text-sm font-bold mb-1">{T('5-year year-by-year roadmap', '5 वर्षीय वर्ष-दर-वर्ष रोडमैप', lang)}</div>
                    <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                      {T(
                        'Transit strength, year outcome, focus phrase and an Increase / Avoid action planner for every year.',
                        'हर वर्ष के लिए गोचर बल, वर्ष फल, फोकस वाक्य और बढ़ाएँ / बचें एक्शन प्लानर।',
                        lang
                      )}
                    </p>
                  </div>
                  <div className="surface-muted p-4">
                    <div className="text-lg mb-1">💞</div>
                    <div className="text-sm font-bold mb-1">{T('Heart Map & love language', 'हृदय मानचित्र व प्रेम-भाषा', lang)}</div>
                    <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                      {T(
                        'Moon nature, Venus love style, 7th house analysis, magnetic aura and bonding patterns.',
                        'चंद्र स्वभाव, शुक्र प्रेम शैली, सप्तम भाव विश्लेषण, चुंबकीय आभा और जुड़ाव के ढंग।',
                        lang
                      )}
                    </p>
                  </div>
                  <div className="surface-muted p-4">
                    <div className="text-lg mb-1">🌿</div>
                    <div className="text-sm font-bold mb-1">{T('Healing, scripts & zero-cost upay', 'उपचार, वाक्य व निःशुल्क उपाय', lang)}</div>
                    <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                      {T(
                        'Inner-child practices, self-love routine, breathing, journal prompts, communication scripts and mantras.',
                        'भीतर के बच्चे के अभ्यास, आत्म-प्रेम दिनचर्या, श्वास, डायरी प्रश्न, संवाद वाक्य और मंत्र।',
                        lang
                      )}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            report && (
              <SukhiReportView
                key={report.id}
                report={report}
                lang={lang}
                safeShare={safeShare}
                onShareWhatsApp={onShareWhatsApp}
                onToast={onToast}
                onEdit={editCurrent}
                onTalk={goToChat}
              />
            )
          )}
        </>
      )}

      {/* ============================= CHAT MODE ============================= */}
      {mode === 'chat' && (
        <>
          {report && (
            <div className="surface-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold">
                    {T(`Sukhi remembers ${report.input.name}'s report`, `सुखी को ${report.input.name} की रिपोर्ट याद है`, lang)}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {T('Moon', 'चंद्र', lang)}: {lang === 'hi' ? report.birth.moonRashi.hi : report.birth.moonRashi.en} ·{' '}
                    {T('Love language', 'प्रेम-भाषा', lang)}:{' '}
                    {lang === 'hi' ? report.heart.loveLanguage.primaryName.hi : report.heart.loveLanguage.primaryName.en} ·{' '}
                    {T('Year focus', 'वर्ष फोकस', lang)}:{' '}
                    {(() => {
                      const y = report.years.find((x) => x.isCurrent) || report.years[0];
                      return y ? (lang === 'hi' ? y.theme.hi : y.theme.en) : '—';
                    })()}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={goToReport} className="btn-secondary py-2 text-xs sm:text-sm">
                  <BookOpen className="w-4 h-4" />
                  {T('View full report', 'पूरी रिपोर्ट देखें', lang)}
                </button>
                <button type="button" onClick={editCurrent} className="btn-secondary py-2 text-xs sm:text-sm">
                  <Pencil className="w-4 h-4" />
                  {T('Edit birth details', 'जन्म विवरण बदलें', lang)}
                </button>
              </div>
            </div>
          )}
          {!report && (
            <div className="surface-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[var(--indigo-soft)] text-[var(--indigo)] flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold">
                    {T('Talk freely — or generate your report for personalised answers', 'खुलकर बात करें — या व्यक्तिगत उत्तरों के लिए रिपोर्ट बनाएँ', lang)}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {T(
                      'Sukhi can listen and help without a report. With a report, answers also use your Moon, love language and 5-year plan.',
                      'सुखी बिना रिपोर्ट भी सुन और मदद कर सकता है। रिपोर्ट होने पर उत्तर आपके चंद्र, प्रेम-भाषा और 5 वर्षीय योजना का भी उपयोग करते हैं।',
                      lang
                    )}
                  </div>
                </div>
              </div>
              <button type="button" onClick={() => openForm(null)} className="btn-primary py-2 text-sm shrink-0">
                <Sparkles className="w-4 h-4" />
                {T('Create my 5-year report', 'मेरी 5 वर्षीय रिपोर्ट बनाएँ', lang)}
              </button>
            </div>
          )}
          <SukhiChatPanel lang={lang} report={report} onOpenReport={() => openForm(null)} onToast={onToast} />
        </>
      )}
    </div>
  );
}
