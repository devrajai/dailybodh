import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Calendar,
  CalendarDays,
  CircleCheck,
  CircleX,
  Clock,
  Coins,
  Compass,
  Copy,
  GraduationCap,
  HandHeart,
  Heart,
  HeartHandshake,
  HeartPulse,
  MapPin,
  MessageCircleHeart,
  MoonStar,
  Pencil,
  Printer,
  Quote,
  RefreshCw,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  SunMedium,
  TriangleAlert,
  User,
} from 'lucide-react';
import type { Lang } from '../engines/types';
import type { SukhiReport, SukhiYearPlan } from '../engines/sukhiTypes';
import { PLANET_INFO, RASHIS } from '../engines/vedic';
import { fmtDateShort } from '../engines/sukhiYears';
import { reportToText, tx } from '../engines/sukhi';
import { redactShareText } from '../engines/privacy';
import {
  SukhiClosingSection,
  SukhiCommunicationSection,
  SukhiHealingSection,
  SukhiRemediesSection,
} from './SukhiGuideSections';

interface SukhiReportViewProps {
  report: SukhiReport;
  lang: Lang;
  safeShare?: boolean;
  onShareWhatsApp?: (text: string) => void;
  onToast?: (message: string, tone?: 'good' | 'info' | 'warn') => void;
  onEdit?: () => void;
  onTalk?: () => void;
}

const T = (en: string, hi: string, lang: Lang) => (lang === 'hi' ? hi : en);

const SCORE_COLOR = {
  career: 'var(--accent)',
  finance: 'var(--good)',
  health: 'var(--teal)',
  relationships: 'var(--rose)',
} as const;

function scoreBand(v: number): { en: string; hi: string; color: string } {
  if (v >= 8.5) return { en: 'Exceptional', hi: 'असाधारण', color: 'var(--good)' };
  if (v >= 7.5) return { en: 'Strong', hi: 'मज़बूत', color: 'var(--good)' };
  if (v >= 6.5) return { en: 'Steady', hi: 'संतुलित', color: 'var(--indigo)' };
  if (v >= 5.5) return { en: 'Growing', hi: 'बढ़ता हुआ', color: 'var(--warn)' };
  return { en: 'Needs care', hi: 'देखभाल चाहिए', color: 'var(--warn)' };
}

function ScoreRow({
  label,
  value,
  color,
  icon: Icon,
  lang,
}: {
  label: string;
  value: number;
  color: string;
  icon: typeof Compass;
  lang: Lang;
}) {
  const band = scoreBand(value);
  return (
    <div>
      <div className="flex items-center justify-between gap-2 text-sm mb-1.5">
        <span className="font-semibold flex items-center gap-2">
          <Icon className="w-4 h-4" style={{ color }} />
          {label}
        </span>
        <span className="text-xs font-bold" style={{ color }}>
          {value.toFixed(1)}/10 · {lang === 'hi' ? band.hi : band.en}
        </span>
      </div>
      <div className="h-2.5 rounded-full bg-[var(--bg-muted)] overflow-hidden border border-[var(--border)]">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${Math.min(100, (value / 10) * 100)}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

function MiniScore({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] px-3 py-2">
      <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)]">{label}</div>
      <div className="flex items-baseline gap-1.5">
        <span className="font-display text-xl font-bold" style={{ color }}>
          {value.toFixed(1)}
        </span>
        <span className="text-[11px] text-[var(--text-muted)]">/10</span>
      </div>
    </div>
  );
}

function YearDetail({ y, lang, printAll }: { y: SukhiYearPlan; lang: Lang; printAll?: boolean }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="px-3 py-1 rounded-full bg-[var(--indigo)] text-white text-xs font-bold tracking-wide">{y.label}</span>
        <span className="px-2.5 py-1 rounded-full bg-[var(--bg-muted)] border border-[var(--border)] text-xs font-semibold">
          {T('Age', 'आयु', lang)} {y.age}
        </span>
        {y.isCurrent && !printAll && (
          <span className="px-2.5 py-1 rounded-full bg-[var(--accent)] text-white text-xs font-bold">
            {T('You are here', 'आप यहाँ हैं', lang)}
          </span>
        )}
        <span className="text-xs text-[var(--text-muted)] font-medium">
          {lang === 'hi' ? PLANET_INFO[y.mahadasha].hi : PLANET_INFO[y.mahadasha].en} MD ·{' '}
          {lang === 'hi' ? PLANET_INFO[y.mainAntardasha].hi : PLANET_INFO[y.mainAntardasha].en} AD
        </span>
      </div>

      <h3 className="font-display text-xl sm:text-2xl font-bold leading-snug">{tx(y.theme, lang)}</h3>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        <MiniScore label={T('Transit strength', 'गोचर बल', lang)} value={y.transitStrength} color="var(--indigo)" />
        <MiniScore label={T('Year outcome', 'वर्ष फल', lang)} value={y.outcomeScore} color="var(--accent)" />
        <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] px-3 py-2">
          <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)]">{T('Saturn in', 'शनि', lang)}</div>
          <div className="text-sm font-bold mt-0.5">{tx(RASHIS[y.saturnRashi], lang)}</div>
        </div>
        <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] px-3 py-2">
          <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)]">{T('Jupiter in', 'गुरु', lang)}</div>
          <div className="text-sm font-bold mt-0.5">{tx(RASHIS[y.jupiterRashi], lang)}</div>
        </div>
        <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] px-3 py-2">
          <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)]">{T('Rahu in', 'राहु', lang)}</div>
          <div className="text-sm font-bold mt-0.5">{tx(RASHIS[y.rahuRashi], lang)}</div>
        </div>
      </div>

      <p className="text-sm sm:text-[15px] leading-relaxed">{tx(y.summary, lang)}</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="surface-muted p-3.5">
          <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--accent)] mb-1.5 flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5" />
            {T('Career & work', 'करियर व कार्य', lang)}
          </div>
          <p className="text-sm leading-relaxed">{tx(y.career, lang)}</p>
        </div>
        <div className="surface-muted p-3.5">
          <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--rose)] mb-1.5 flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5" />
            {T('Love & relationships', 'प्रेम व रिश्ते', lang)}
          </div>
          <p className="text-sm leading-relaxed">{tx(y.love, lang)}</p>
        </div>
        <div className="surface-muted p-3.5">
          <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--teal)] mb-1.5 flex items-center gap-1.5">
            <HeartPulse className="w-3.5 h-3.5" />
            {T('Health & energy', 'स्वास्थ्य व ऊर्जा', lang)}
          </div>
          <p className="text-sm leading-relaxed">{tx(y.health, lang)}</p>
        </div>
      </div>

      <div className="rounded-[0.875rem] p-4 bg-[var(--accent-soft)] border border-[var(--accent)]/20 flex items-start gap-3">
        <Quote className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent)] mb-1">
            {T('Focus phrase for the year', 'वर्ष का फोकस वाक्य', lang)}
          </div>
          <p className="text-sm sm:text-[15px] font-semibold leading-relaxed">{tx(y.focusPhrase, lang)}</p>
        </div>
      </div>

      <div>
        <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)] mb-2 flex items-center gap-1.5">
          <CalendarDays className="w-3.5 h-3.5" />
          {T('Action planner', 'एक्शन प्लानर', lang)}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-[0.875rem] p-3.5 bg-[var(--good-soft)] border border-[var(--good)]/20">
            <div className="text-xs font-bold text-[var(--good)] mb-2 flex items-center gap-1.5">
              <CircleCheck className="w-4 h-4" />
              {T('Increase', 'बढ़ाएँ', lang)}
            </div>
            <ul className="space-y-1.5">
              {y.increase.map((it, i) => (
                <li key={i} className="text-sm leading-relaxed flex items-start gap-2">
                  <span className="text-[var(--good)] mt-0.5">+</span>
                  <span>{tx(it, lang)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[0.875rem] p-3.5 bg-[var(--bad-soft)] border border-[var(--bad)]/20">
            <div className="text-xs font-bold text-[var(--bad)] mb-2 flex items-center gap-1.5">
              <CircleX className="w-4 h-4" />
              {T('Avoid', 'बचें', lang)}
            </div>
            <ul className="space-y-1.5">
              {y.avoid.map((it, i) => (
                <li key={i} className="text-sm leading-relaxed flex items-start gap-2">
                  <span className="text-[var(--bad)] mt-0.5">−</span>
                  <span>{tx(it, lang)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[0.875rem] p-3.5 bg-[var(--bg-elevated)] border border-[var(--good)]/30">
            <div className="text-xs font-bold text-[var(--good)] mb-1.5 flex items-center gap-1.5">
              <SunMedium className="w-4 h-4" />
              {T('Growth window', 'वृद्धि विंडो', lang)}
            </div>
            <p className="text-sm leading-relaxed">{tx(y.growthWindow, lang)}</p>
          </div>
          <div className="rounded-[0.875rem] p-3.5 bg-[var(--bg-elevated)] border border-[var(--warn)]/35">
            <div className="text-xs font-bold text-[var(--warn)] mb-1.5 flex items-center gap-1.5">
              <TriangleAlert className="w-4 h-4" />
              {T('Caution window', 'सावधानी विंडो', lang)}
            </div>
            <p className="text-sm leading-relaxed">{tx(y.cautionWindow, lang)}</p>
          </div>
        </div>
      </div>

      <div className="surface-muted p-3.5 text-xs leading-relaxed text-[var(--text-muted)]">
        <span className="font-bold text-[var(--text)]">{T('Sky watch: ', 'आकाश-दृष्टि: ', lang)}</span>
        {tx(y.transitNote, lang)}
      </div>

      <div className="flex flex-wrap gap-2">
        {y.antardashas.map((s, i) => (
          <span
            key={i}
            className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
              s.isActiveNow
                ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                : 'bg-[var(--bg-muted)] border-[var(--border)] text-[var(--text-muted)]'
            }`}
          >
            {lang === 'hi' ? PLANET_INFO[s.lord].hi : PLANET_INFO[s.lord].en} AD · {fmtDateShort(s.from)} – {fmtDateShort(s.to)}
          </span>
        ))}
      </div>
    </div>
  );
}

export function SukhiReportView({ report, lang, safeShare = false, onShareWhatsApp, onToast, onEdit, onTalk }: SukhiReportViewProps) {
  const defaultIdx = useMemo(() => {
    const i = report.years.findIndex((y) => y.isCurrent);
    return i >= 0 ? i : 0;
  }, [report]);
  const [yearIdx, setYearIdx] = useState(defaultIdx);

  useEffect(() => {
    setYearIdx(defaultIdx);
  }, [report.id, defaultIdx]);

  const selected = report.years[yearIdx] || report.years[0];
  const s = report.snapshot;
  const h = report.heart;
  const p = report.purpose;

  const copyText = async (text: string, okMsg: string, failMsg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onToast?.(okMsg, 'good');
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        onToast?.(okMsg, 'good');
      } catch {
        onToast?.(failMsg, 'warn');
      }
    }
  };

  const handleCopy = () => {
    void copyText(
      reportToText(report, lang),
      T('Full report copied — paste it anywhere', 'पूरी रिपोर्ट कॉपी हो गई — कहीं भी पेस्ट करें', lang),
      T('Could not copy. Please try printing instead.', 'कॉपी नहीं हो सकी। कृपया प्रिंट करने का प्रयास करें।', lang)
    );
  };

  const handleShare = () => {
    if (onShareWhatsApp) {
      const text = reportToText(report, lang);
      onShareWhatsApp(safeShare ? redactShareText(text, report.input.name, lang) : text);
      onToast?.(T('Opening WhatsApp…', 'WhatsApp खुल रहा है…', lang), 'info');
    } else {
      void copyText(reportToText(report, lang), T('Copied for sharing', 'साझा करने के लिए कॉपी हुआ', lang), T('Could not copy', 'कॉपी नहीं हो सका', lang));
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const scoreItems: Array<{ key: keyof typeof s.scores; label: string; icon: typeof Compass }> = [
    { key: 'career', label: T('Career & purpose', 'करियर व उद्देश्य', lang), icon: Compass },
    { key: 'finance', label: T('Wealth & security', 'धन व सुरक्षा', lang), icon: Coins },
    { key: 'health', label: T('Health & vitality', 'स्वास्थ्य व ओज', lang), icon: HeartPulse },
    { key: 'relationships', label: T('Love & relationships', 'प्रेम व रिश्ते', lang), icon: Heart },
  ];

  return (
    <div id="sukhi-report" className="space-y-5 sm:space-y-6">
      {/* ============================= COVER ============================= */}
      <section className="surface-card overflow-hidden">
        <div className="mandala-bg p-5 sm:p-8 border-b border-[var(--border)]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
              <HeartHandshake className="w-4 h-4" />
              {T('Sukhi AI · Personal Report', 'सुखी AI · व्यक्तिगत रिपोर्ट', lang)}
            </span>
            <div className="flex flex-wrap gap-1.5">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full bg-[var(--good-soft)] text-[var(--good)]">
                <ShieldCheck className="w-3 h-3" /> {T('100% Free', '100% निःशुल्क', lang)}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full bg-[var(--indigo-soft)] text-[var(--indigo)]">
                <Sparkles className="w-3 h-3" /> {T('Offline · Zero API', 'ऑफलाइन · शून्य API', lang)}
              </span>
            </div>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight mb-1.5">
            {T('5-Year Life, Love & Healing Plan', '5 वर्षीय जीवन, प्रेम व उपचार योजना', lang)}
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-muted)] mb-5">
            {T('Prepared for', 'के लिए तैयार', lang)} <strong className="text-[var(--text)]">{report.input.name}</strong> ·{' '}
            {report.years[0]?.label.split('-')[0]}–{String(Number(report.years[report.years.length - 1]?.label.split('-')[0] || '') + 1).slice(-2)}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5">
            <div className="rounded-xl bg-[var(--bg-elevated)]/85 border border-[var(--border)] px-3 py-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)] flex items-center gap-1">
                <Calendar className="w-3 h-3" /> {T('Date of birth', 'जन्म तिथि', lang)}
              </div>
              <div className="text-sm font-bold mt-0.5">{report.birth.dateLabel}</div>
            </div>
            <div className="rounded-xl bg-[var(--bg-elevated)]/85 border border-[var(--border)] px-3 py-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)] flex items-center gap-1">
                <Clock className="w-3 h-3" /> {T('Time', 'समय', lang)}
              </div>
              <div className="text-sm font-bold mt-0.5">{report.birth.timeLabel}</div>
            </div>
            <div className="rounded-xl bg-[var(--bg-elevated)]/85 border border-[var(--border)] px-3 py-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)] flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {T('Place', 'स्थान', lang)}
              </div>
              <div className="text-sm font-bold mt-0.5 truncate">{report.birth.place}</div>
            </div>
            <div className="rounded-xl bg-[var(--bg-elevated)]/85 border border-[var(--border)] px-3 py-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)] flex items-center gap-1">
                <Star className="w-3 h-3" /> {T('Lagna', 'लग्न', lang)}
              </div>
              <div className="text-sm font-bold mt-0.5">{tx(report.birth.lagna, lang)}</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-5">
            {s.tags.map((tag, i) => (
              <span
                key={i}
                className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[var(--bg-elevated)]/85 border border-[var(--border)] text-[var(--text)]"
              >
                {tx(tag, lang)}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 no-print">
            <button type="button" onClick={handlePrint} className="btn-primary py-2 text-sm">
              <Printer className="w-4 h-4" /> {T('Print / Save PDF', 'प्रिंट / PDF सहेजें', lang)}
            </button>
            <button type="button" onClick={handleCopy} className="btn-secondary py-2 text-sm">
              <Copy className="w-4 h-4" /> {T('Copy full report', 'पूरी रिपोर्ट कॉपी करें', lang)}
            </button>
            <button type="button" onClick={handleShare} className="btn-secondary py-2 text-sm">
              <Share2 className="w-4 h-4" /> {T('Share on WhatsApp', 'WhatsApp पर साझा करें', lang)}
            </button>
            {onTalk && (
              <button type="button" onClick={onTalk} className="btn-secondary py-2 text-sm">
                <MessageCircleHeart className="w-4 h-4" /> {T('Talk to Sukhi about this', 'इस बारे में सुखी से बात करें', lang)}
              </button>
            )}
            {onEdit && (
              <button type="button" onClick={onEdit} className="btn-secondary py-2 text-sm">
                <Pencil className="w-4 h-4" /> {T('Edit details', 'विवरण बदलें', lang)}
              </button>
            )}
          </div>
        </div>

        {/* --------------------------- SNAPSHOT --------------------------- */}
        <div className="p-5 sm:p-8">
          <div className="flex items-start gap-3 mb-5">
            <div className="w-10 h-10 rounded-2xl bg-[var(--indigo-soft)] text-[var(--indigo)] flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--indigo)]">
                {T('Your snapshot', 'आपका सारांश', lang)}
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold leading-tight">
                {T('The year ahead in one page', 'एक पृष्ठ में आगे का वर्ष', lang)}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 space-y-4">
              <p className="text-[15px] sm:text-base leading-relaxed">{tx(s.oneLine, lang)}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                {scoreItems.map((it) => (
                  <ScoreRow
                    key={it.key}
                    label={it.label}
                    value={s.scores[it.key]}
                    color={SCORE_COLOR[it.key]}
                    icon={it.icon}
                    lang={lang}
                  />
                ))}
              </div>
              <div className="surface-muted p-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                <span className="flex items-center gap-1.5">
                  <MoonStar className="w-3.5 h-3.5 text-[var(--indigo)]" />
                  <span className="text-[var(--text-muted)]">{T('Moon', 'चंद्र', lang)}:</span>
                  <strong>{tx(report.birth.moonRashi, lang)}</strong>
                </span>
                <span className="flex items-center gap-1.5">
                  <BadgeCheck className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span className="text-[var(--text-muted)]">{T('Nakshatra', 'नक्षत्र', lang)}:</span>
                  <strong>{tx(report.birth.nakshatra, lang)}</strong>
                </span>
                <span className="flex items-center gap-1.5">
                  <SunMedium className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span className="text-[var(--text-muted)]">{T('Sun', 'सूर्य', lang)}:</span>
                  <strong>{tx(report.birth.sunRashi, lang)}</strong>
                </span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                <strong className="text-[var(--text)]">{T('Running dasha: ', 'चल रही दशा: ', lang)}</strong>
                {tx(report.birth.currentDasha, lang)}
              </p>
            </div>

            <div className="space-y-3">
              <div className="rounded-[0.875rem] p-4 bg-linear-to-br from-[var(--accent-soft)] to-[var(--bg-elevated)] border border-[var(--accent)]/25 text-center">
                <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
                  {T('Overall life score', 'कुल जीवन स्कोर', lang)}
                </div>
                <div className="font-display text-5xl font-bold text-[var(--accent)] leading-none my-1.5">
                  {s.overall.toFixed(1)}
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  {T('out of 10 · a snapshot of strengths, not a limit', '10 में से · यह शक्तियों का चित्र है, सीमा नहीं', lang)}
                </div>
              </div>
              <div className="rounded-[0.875rem] p-4 bg-[var(--good-soft)] border border-[var(--good)]/20">
                <div className="text-xs font-bold text-[var(--good)] mb-2 flex items-center gap-1.5">
                  <CircleCheck className="w-4 h-4" /> {T('Your strengths', 'आपकी शक्तियाँ', lang)}
                </div>
                <ul className="space-y-2">
                  {s.strengths.map((st, i) => (
                    <li key={i} className="text-[13px] leading-relaxed flex items-start gap-2">
                      <span className="text-[var(--good)] mt-0.5">✓</span>
                      <span>{tx(st, lang)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[0.875rem] p-4 bg-[var(--warn-soft)] border border-[var(--warn)]/20">
                <div className="text-xs font-bold text-[var(--warn)] mb-2 flex items-center gap-1.5">
                  <ArrowRight className="w-4 h-4" /> {T('Your growth edges', 'विकास की दिशाएँ', lang)}
                </div>
                <ul className="space-y-2">
                  {s.growthEdges.map((st, i) => (
                    <li key={i} className="text-[13px] leading-relaxed flex items-start gap-2">
                      <span className="text-[var(--warn)] mt-0.5">→</span>
                      <span>{tx(st, lang)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================= HEART MAP ============================= */}
      <section className="surface-card p-5 sm:p-7">
        <div className="flex items-start gap-3 mb-5">
          <div className="w-10 h-10 rounded-2xl bg-[var(--rose-soft)] text-[var(--rose)] flex items-center justify-center shrink-0">
            <Heart className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--rose)]">
              {T('Love & relationships', 'प्रेम व रिश्ते', lang)}
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold leading-tight">
              {T('Heart Map — how you love and feel loved', 'हृदय मानचित्र — आप कैसे प्रेम करते हैं और कैसे प्रेम महसूस करते हैं', lang)}
            </h2>
            <p className="text-sm text-[var(--text-muted)] mt-1 leading-relaxed">{tx(h.headline, lang)}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="surface-muted p-4">
            <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--indigo)] mb-1.5 flex items-center gap-1.5">
              <MoonStar className="w-3.5 h-3.5" />
              {T('Your emotional nature (Moon)', 'आपका भावनात्मक स्वभाव (चंद्र)', lang)}
            </div>
            <p className="text-sm leading-relaxed">{tx(h.moonNature, lang)}</p>
          </div>
          <div className="surface-muted p-4">
            <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--rose)] mb-1.5 flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5" />
              {T('How you love (Venus)', 'आप कैसे प्रेम करते हैं (शुक्र)', lang)}
            </div>
            <p className="text-sm leading-relaxed">{tx(h.venusLove, lang)}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-4">
          <div className="lg:col-span-3 rounded-[0.875rem] p-4 sm:p-5 bg-linear-to-br from-[var(--rose-soft)] to-[var(--bg-elevated)] border border-[var(--rose)]/20">
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--rose)] mb-1">
              {T('Your love language', 'आपकी प्रेम-भाषा', lang)}
            </div>
            <div className="font-display text-2xl font-bold leading-tight mb-1">{tx(h.loveLanguage.primaryName, lang)}</div>
            <div className="text-xs font-semibold text-[var(--rose)] mb-3">
              {T('Close second', 'दूसरी प्रमुख भाषा', lang)}: {tx(h.loveLanguage.secondaryName, lang)}
            </div>
            <p className="text-sm leading-relaxed mb-4">{tx(h.loveLanguage.essence, lang)}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3">
              <div className="bg-[var(--bg-elevated)]/90 rounded-xl p-3 border border-[var(--border)]">
                <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)] mb-1">
                  {T('What you need', 'आपको क्या चाहिए', lang)}
                </div>
                <p className="text-[13px] leading-relaxed">{tx(h.loveLanguage.need, lang)}</p>
              </div>
              <div className="bg-[var(--bg-elevated)]/90 rounded-xl p-3 border border-[var(--border)]">
                <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)] mb-1">
                  {T('What hurts you', 'क्या चुभता है', lang)}
                </div>
                <p className="text-[13px] leading-relaxed">{tx(h.loveLanguage.hurt, lang)}</p>
              </div>
              <div className="bg-[var(--bg-elevated)]/90 rounded-xl p-3 border border-[var(--border)]">
                <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)] mb-1">
                  {T('How to ask for it', 'कैसे माँगें', lang)}
                </div>
                <p className="text-[13px] leading-relaxed italic">“{tx(h.loveLanguage.ask, lang)}”</p>
              </div>
              <div className="bg-[var(--bg-elevated)]/90 rounded-xl p-3 border border-[var(--border)]">
                <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)] mb-1">
                  {T('How to give it back', 'कैसे लौटाएँ', lang)}
                </div>
                <p className="text-[13px] leading-relaxed">{tx(h.loveLanguage.give, lang)}</p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-muted)]">
              <strong className="text-[var(--text)]">{T('Second language: ', 'दूसरी भाषा: ', lang)}</strong>
              {tx(h.loveLanguage.secondaryEssence, lang)}
            </p>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <div className="surface-muted p-4">
              <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--accent)] mb-1.5 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                {T('Magnetic aura', 'चुंबकीय आभा', lang)}
              </div>
              <p className="text-sm leading-relaxed">{tx(h.magneticAura, lang)}</p>
            </div>
            <div className="surface-muted p-4">
              <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--indigo)] mb-1.5 flex items-center gap-1.5">
                <HeartHandshake className="w-3.5 h-3.5" />
                {T('Bonding pattern', 'जुड़ाव का ढंग', lang)}
              </div>
              <p className="text-sm leading-relaxed">{tx(h.attachmentStyle, lang)}</p>
            </div>
            <div className="surface-muted p-4">
              <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)] mb-1.5 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                {T('Manglik check', 'मांगलिक जाँच', lang)}
              </div>
              <p className="text-sm leading-relaxed">{tx(h.manglikNote, lang)}</p>
            </div>
          </div>
        </div>

        <div className="surface-muted p-4 sm:p-5 mb-4">
          <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--rose)] mb-2">
            {T('7th house of partnership — detailed analysis', 'सप्तम भाव (साझेदारी) — विस्तृत विश्लेषण', lang)}
          </div>
          <p className="text-sm sm:text-[15px] leading-relaxed">{tx(h.seventhHouse.analysis, lang)}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-[0.875rem] p-4 bg-[var(--accent-soft)] border border-[var(--accent)]/20">
            <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--accent)] mb-1.5 flex items-center gap-1.5">
              <CalendarDays className="w-3.5 h-3.5" />
              {T('Current love chapter', 'वर्तमान प्रेम अध्याय', lang)}
            </div>
            <p className="text-sm leading-relaxed">{tx(h.currentLoveChapter, lang)}</p>
          </div>
          <div className="rounded-[0.875rem] p-4 bg-[var(--indigo-soft)] border border-[var(--indigo)]/15">
            <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--indigo)] mb-1.5 flex items-center gap-1.5">
              <HandHeart className="w-3.5 h-3.5" />
              {T('Healing edge of this chapter', 'इस अध्याय का उपचार-किनारा', lang)}
            </div>
            <p className="text-sm leading-relaxed">{tx(h.healingEdge, lang)}</p>
          </div>
        </div>

        <div className="mt-4 surface-muted p-4">
          <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)] mb-2.5">
            {T('Compatibility guide — what a good partner understands about you', 'सामंजस्य मार्गदर्शिका — अच्छा साथी आपके बारे में क्या समझता है', lang)}
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {h.compatibilityNotes.map((n, i) => (
              <li key={i} className="flex items-start gap-2 text-sm leading-relaxed">
                <Star className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 mt-1" />
                <span>{tx(n, lang)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ============================= PURPOSE MAP ============================= */}
      <section className="surface-card p-5 sm:p-7">
        <div className="flex items-start gap-3 mb-5">
          <div className="w-10 h-10 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
              {T('Purpose, career & wealth', 'उद्देश्य, करियर व धन', lang)}
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold leading-tight">
              {T('Purpose & Career Map', 'उद्देश्य व करियर मानचित्र', lang)}
            </h2>
            <p className="text-sm text-[var(--text-muted)] mt-1 leading-relaxed">{tx(p.headline, lang)}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
          <div className="surface-muted p-4">
            <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--accent)] mb-1.5">
              {T('10th house — your karma', 'दशम भाव — आपका कर्म', lang)}
            </div>
            <p className="text-sm leading-relaxed">{tx(p.analysis, lang)}</p>
          </div>
          <div className="surface-muted p-4">
            <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--good)] mb-1.5 flex items-center gap-1.5">
              <Coins className="w-3.5 h-3.5" />
              {T('Wealth & money pattern', 'धन व संपत्ति ढर्रा', lang)}
            </div>
            <p className="text-sm leading-relaxed">{tx(p.wealthNote, lang)}</p>
          </div>
        </div>

        <div className="rounded-[0.875rem] p-4 sm:p-5 bg-linear-to-br from-[var(--accent-soft)] to-[var(--bg-elevated)] border border-[var(--accent)]/25 mb-4">
          <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--accent)] mb-1.5">
            {T('Your purpose sentence', 'आपका उद्देश्य वाक्य', lang)}
          </div>
          <p className="text-[15px] sm:text-base leading-relaxed font-medium">{tx(p.purposeSentence, lang)}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="surface-muted p-4">
            <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--indigo)] mb-2.5">
              {T('Fields that suit your chart', 'आपकी कुंडली के अनुकूल क्षेत्र', lang)}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {p.careerFields.map((f, i) => (
                <span
                  key={i}
                  className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--bg-elevated)] border border-[var(--border)]"
                >
                  {tx(f, lang)}
                </span>
              ))}
            </div>
          </div>
          <div className="surface-muted p-4">
            <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--indigo)] mb-1.5 flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5" />
              {T('Study & skill advice', 'अध्ययन व कौशल सलाह', lang)}
            </div>
            <p className="text-sm leading-relaxed">{tx(p.studyAdvice, lang)}</p>
          </div>
        </div>
      </section>

      {/* ============================= 5-YEAR ROADMAP ============================= */}
      <section className="surface-card p-5 sm:p-7">
        <div className="flex items-start gap-3 mb-5">
          <div className="w-10 h-10 rounded-2xl bg-[var(--indigo-soft)] text-[var(--indigo)] flex items-center justify-center shrink-0">
            <CalendarDays className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--indigo)]">
              {T('Your next five years', 'आपके अगले पाँच वर्ष', lang)}
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold leading-tight">
              {T('5-Year Life Roadmap (year by year)', '5 वर्षीय जीवन रोडमैप (वर्ष-दर-वर्ष)', lang)}
            </h2>
            <p className="text-sm text-[var(--text-muted)] mt-1 leading-relaxed">
              {T(
                'Each year blends your Vimshottari dasha with real Saturn, Jupiter and Rahu transits, plus a practical action planner.',
                'प्रत्येक वर्ष आपकी विंशोत्तरी दशा को वास्तविक शनि, गुरु और राहु गोचर से जोड़ता है, साथ में व्यावहारिक एक्शन प्लानर।',
                lang
              )}
            </p>
          </div>
        </div>

        {/* At-a-glance table */}
        <div className="overflow-x-auto mb-5 rounded-[0.875rem] border border-[var(--border)]">
          <table className="w-full text-sm min-w-[560px]">
            <thead className="bg-[var(--bg-muted)] text-[11px] uppercase tracking-wide text-[var(--text-muted)]">
              <tr>
                <th className="text-left px-3.5 py-2.5 font-bold">{T('Year', 'वर्ष', lang)}</th>
                <th className="text-left px-3.5 py-2.5 font-bold">{T('Focus', 'फोकस', lang)}</th>
                <th className="text-center px-3.5 py-2.5 font-bold">{T('Transit', 'गोचर', lang)}</th>
                <th className="text-center px-3.5 py-2.5 font-bold">{T('Outcome', 'फल', lang)}</th>
                <th className="text-right px-3.5 py-2.5 font-bold">{T('Dasha', 'दशा', lang)}</th>
              </tr>
            </thead>
            <tbody>
              {report.years.map((y, i) => {
                const active = i === yearIdx;
                return (
                  <tr
                    key={y.year}
                    onClick={() => setYearIdx(i)}
                    className={`cursor-pointer border-t border-[var(--border)] transition ${
                      active ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--bg-muted)]/60'
                    }`}
                  >
                    <td className="px-3.5 py-2.5 font-bold whitespace-nowrap">
                      {y.label}
                      {y.isCurrent && (
                        <span className="ml-1.5 text-[10px] font-bold text-[var(--accent)]">
                          ● {T('now', 'अभी', lang)}
                        </span>
                      )}
                    </td>
                    <td className="px-3.5 py-2.5 max-w-[240px]">
                      <span className="line-clamp-2 text-[13px] leading-snug">{tx(y.theme, lang)}</span>
                    </td>
                    <td className="text-center px-3.5 py-2.5 font-semibold whitespace-nowrap">{y.transitStrength.toFixed(1)}/10</td>
                    <td className="text-center px-3.5 py-2.5 whitespace-nowrap">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border)] font-bold text-[var(--accent)]">
                        {y.outcomeScore.toFixed(1)}
                      </span>
                    </td>
                    <td className="text-right px-3.5 py-2.5 text-xs text-[var(--text-muted)] whitespace-nowrap">
                      {lang === 'hi' ? PLANET_INFO[y.mahadasha].hi : PLANET_INFO[y.mahadasha].en} /{' '}
                      {lang === 'hi' ? PLANET_INFO[y.mainAntardasha].hi : PLANET_INFO[y.mainAntardasha].en}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Year switch buttons */}
        <div className="flex flex-wrap gap-2 mb-5 no-print">
          {report.years.map((y, i) => {
            const active = i === yearIdx;
            return (
              <button
                key={y.year}
                type="button"
                onClick={() => setYearIdx(i)}
                className={`px-3.5 py-2 rounded-xl text-sm font-bold border cursor-pointer transition ${
                  active
                    ? 'bg-[var(--indigo)] text-white border-[var(--indigo)] shadow-sm'
                    : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--indigo)]'
                }`}
              >
                {y.label}
                {y.isCurrent && <span className={`ml-1.5 text-[10px] ${active ? 'text-white/80' : 'text-[var(--accent)]'}`}>●</span>}
              </button>
            );
          })}
        </div>

        {/* Selected year (screen) */}
        <div className="no-print rounded-[0.875rem] border border-[var(--border)] bg-[var(--bg-muted)]/40 p-4 sm:p-5">
          {selected && <YearDetail key={selected.year} y={selected} lang={lang} />}
        </div>

        {/* All years (print only) */}
        <div className="hidden print:block space-y-6">
          {report.years.map((y) => (
            <div key={y.year} className="pt-4 border-t border-[var(--border)] first:border-t-0 first:pt-0">
              <YearDetail y={y} lang={lang} printAll />
            </div>
          ))}
        </div>

        {onTalk && (
          <div className="mt-5 rounded-[0.875rem] p-4 bg-[var(--indigo-soft)] border border-[var(--indigo)]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
            <div className="text-sm leading-relaxed">
              <strong className="font-bold">{T('Want to talk it through? ', 'इस पर बात करना चाहें? ', lang)}</strong>
              {T(
                'Sukhi Sathi can help you process any year, relationship or feeling — privately.',
                'सुखी साथी किसी भी वर्ष, रिश्ते या भावना को निजी तौर पर समझने में मदद कर सकता है।',
                lang
              )}
            </div>
            <button type="button" onClick={onTalk} className="btn-primary py-2 text-sm shrink-0">
              <MessageCircleHeart className="w-4 h-4" /> {T('Open Sukhi Sathi chat', 'सुखी साथी चैट खोलें', lang)}
            </button>
          </div>
        )}
      </section>

      {/* ============================= GUIDE SECTIONS ============================= */}
      <SukhiCommunicationSection report={report} lang={lang} />
      <SukhiHealingSection report={report} lang={lang} />
      <SukhiRemediesSection report={report} lang={lang} />
      <SukhiClosingSection report={report} lang={lang} />

      <div className="flex flex-wrap gap-2 justify-center no-print pb-2">
        <button type="button" onClick={handlePrint} className="btn-secondary py-2 text-sm">
          <Printer className="w-4 h-4" /> {T('Print / Save as PDF', 'प्रिंट / PDF सहेजें', lang)}
        </button>
        <button type="button" onClick={handleCopy} className="btn-secondary py-2 text-sm">
          <RefreshCw className="w-4 h-4" /> {T('Copy full report', 'पूरी रिपोर्ट कॉपी करें', lang)}
        </button>
      </div>
    </div>
  );
}
