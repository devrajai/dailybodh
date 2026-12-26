import {
  ArrowRight,
  CalendarDays,
  Feather,
  HeartHandshake,
  Leaf,
  LifeBuoy,
  MessageCircleHeart,
  Phone,
  Sparkles,
  Sunrise,
  Wind,
  Flower2,
} from 'lucide-react';
import type { Lang } from '../engines/types';
import type { SukhiReport } from '../engines/sukhiTypes';
import { PLANET_INFO } from '../engines/vedic';
import { fmtDateShort } from '../engines/sukhiYears';
import { tx } from '../engines/sukhiData';

const T = (en: string, hi: string, lang: Lang) => (lang === 'hi' ? hi : en);

function SectionHead({
  icon: Icon,
  eyebrow,
  title,
  subtitle,
}: {
  icon: typeof HeartHandshake;
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="flex items-start gap-3 mb-5">
      <div className="w-10 h-10 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--accent)]">{eyebrow}</div>
        <h2 className="font-display text-xl sm:text-2xl font-bold leading-tight">{title}</h2>
        {subtitle && <p className="text-sm text-[var(--text-muted)] mt-1 leading-relaxed">{subtitle}</p>}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------
// Communication guide
// ---------------------------------------------------------------------
export function SukhiCommunicationSection({ report, lang }: { report: SukhiReport; lang: Lang }) {
  const c = report.communication;
  return (
    <section id="sukhi-communication" className="surface-card p-5 sm:p-7">
      <SectionHead
        icon={MessageCircleHeart}
        eyebrow={T('Speak so you are heard', 'ऐसे बोलें कि सुने जाएँ', lang)}
        title={T('Communication Guide', 'संवाद मार्गदर्शिका', lang)}
        subtitle={T(
          'Word-for-word scripts for the conversations that feel hardest — adapted to your Moon and Mercury.',
          'कठिन बातचीत के लिए शब्द-दर-शब्द वाक्य — आपके चंद्र और बुध के अनुसार।',
          lang
        )}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
        <div className="surface-muted p-4">
          <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--indigo)] mb-1.5">
            {T('Your speaking style', 'आपकी बोलने की शैली', lang)}
          </div>
          <p className="text-sm leading-relaxed">{tx(c.style, lang)}</p>
        </div>
        <div className="rounded-[0.875rem] p-4 bg-[var(--good-soft)] border border-[var(--good)]/20">
          <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--good)] mb-1.5">
            {T('Your superpower', 'आपकी शक्ति', lang)}
          </div>
          <p className="text-sm leading-relaxed">{tx(c.strength, lang)}</p>
        </div>
        <div className="rounded-[0.875rem] p-4 bg-[var(--warn-soft)] border border-[var(--warn)]/20">
          <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--warn)] mb-1.5">
            {T('Watch-out', 'सावधानी', lang)}
          </div>
          <p className="text-sm leading-relaxed">{tx(c.watchOut, lang)}</p>
        </div>
      </div>

      <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
        <Feather className="w-4 h-4 text-[var(--accent)]" />
        {T('Scripts you can actually say out loud', 'वाक्य जो आप सच में बोल सकते हैं', lang)}
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-5">
        {c.scripts.map((s, i) => (
          <div key={i} className="surface-muted p-4">
            <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--accent)] mb-1.5">
              {tx(s.situation, lang)}
            </div>
            <p className="text-sm leading-relaxed italic">“{tx(s.script, lang)}”</p>
          </div>
        ))}
      </div>

      <div className="surface-muted p-4">
        <h3 className="text-sm font-bold mb-2.5 flex items-center gap-2">
          <HeartHandshake className="w-4 h-4 text-[var(--accent)]" />
          {T('How to listen so people feel safe', 'ऐसे सुनें कि लोग सुरक्षित महसूस करें', lang)}
        </h3>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {c.listeningTips.map((tip, i) => (
            <li key={i} className="flex items-start gap-2 text-sm leading-relaxed">
              <ArrowRight className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 mt-1" />
              <span>{tx(tip, lang)}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------
// Healing & self-love
// ---------------------------------------------------------------------
export function SukhiHealingSection({ report, lang }: { report: SukhiReport; lang: Lang }) {
  const h = report.healing;
  return (
    <section id="sukhi-healing" className="surface-card p-5 sm:p-7">
      <SectionHead
        icon={Flower2}
        eyebrow={T('Heal yourself', 'स्वयं को ठीक करें', lang)}
        title={T('Healing, Self-Love & Inner Child', 'उपचार, आत्म-प्रेम और भीतर का बच्चा', lang)}
        subtitle={T(
          'Inspired by the journey of self-love — healing childhood wounds, sitting with heavy feelings, and returning home to yourself.',
          'आत्म-प्रेम की यात्रा से प्रेरित — बचपन के घाव भरना, भारी भावनाओं के साथ बैठना और स्वयं तक लौटना।',
          lang
        )}
      />

      <div className="rounded-[0.875rem] p-4 sm:p-5 bg-[var(--accent-soft)] border border-[var(--accent)]/20 mb-5">
        <p className="text-sm sm:text-[15px] leading-relaxed">{tx(h.theme, lang)}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="surface-muted p-4">
          <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
            <HeartHandshake className="w-4 h-4 text-[var(--accent)]" />
            {T('Inner-child healing', 'भीतर के बच्चे का उपचार', lang)}
          </h3>
          <div className="space-y-3">
            {h.innerChild.map((p, i) => (
              <div key={i} className="bg-[var(--bg-elevated)] rounded-xl p-3 border border-[var(--border)]">
                <div className="text-xs font-bold text-[var(--indigo)] mb-1">{tx(p.prompt, lang)}</div>
                <p className="text-sm leading-relaxed">{tx(p.practice, lang)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="surface-muted p-4">
            <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--accent)]" />
              {T('Self-love practices', 'आत्म-प्रेम अभ्यास', lang)}
            </h3>
            <ul className="space-y-2">
              {h.selfLove.map((p, i) => (
                <li key={i} className="flex items-start gap-2 text-sm leading-relaxed">
                  <span className="text-[var(--accent)] mt-0.5">♥</span>
                  <span>{tx(p, lang)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="surface-muted p-4">
            <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
              <Wind className="w-4 h-4 text-[var(--indigo)]" />
              {T('Breathing anchors', 'श्वास के आधार', lang)}
            </h3>
            <div className="space-y-3">
              {h.breathing.map((b, i) => (
                <div key={i}>
                  <div className="text-sm font-bold">{tx(b.name, lang)}</div>
                  <p className="text-sm leading-relaxed text-[var(--text-muted)]">{tx(b.how, lang)}</p>
                  <p className="text-xs text-[var(--indigo)] mt-0.5">{tx(b.best, lang)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div className="surface-muted p-4">
          <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
            <Sunrise className="w-4 h-4 text-[var(--accent)]" />
            {T('Daily grounding routine', 'दैनिक स्थिरता दिनचर्या', lang)}
          </h3>
          <ol className="space-y-2">
            {h.dailyRoutine.map((r, i) => (
              <li key={i} className="flex items-start gap-2 text-sm leading-relaxed">
                <span className="w-5 h-5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span>{tx(r, lang)}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="surface-muted p-4">
          <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
            <Feather className="w-4 h-4 text-[var(--indigo)]" />
            {T('Journal prompts', 'डायरी प्रश्न', lang)}
          </h3>
          <ul className="space-y-2">
            {h.journalingPrompts.map((p, i) => (
              <li key={i} className="flex items-start gap-2 text-sm leading-relaxed">
                <span className="text-[var(--indigo)] mt-0.5">✎</span>
                <span>{tx(p, lang)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="surface-muted p-4">
          <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
            <Leaf className="w-4 h-4 text-[var(--good)]" />
            {T('Shadow work & old patterns', 'छाया-कार्य और पुराने ढर्रे', lang)}
          </h3>
          <p className="text-sm leading-relaxed">{tx(h.shadowWork, lang)}</p>
        </div>
      </div>

      <div className="rounded-[0.875rem] p-4 bg-[var(--indigo-soft)] border border-[var(--indigo)]/15">
        <p className="text-xs sm:text-sm leading-relaxed text-[var(--text)]">
          <strong className="font-bold">{T('A gentle note: ', 'एक कोमल सूचना: ', lang)}</strong>
          {tx(h.supportNote, lang)}
        </p>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------
// Remedies, mantra & dasha timeline
// ---------------------------------------------------------------------
export function SukhiRemediesSection({ report, lang }: { report: SukhiReport; lang: Lang }) {
  const { mantra, remedies, timeline } = report;
  return (
    <section id="sukhi-remedies" className="surface-card p-5 sm:p-7">
      <SectionHead
        icon={Sparkles}
        eyebrow={T('Zero-cost upay', 'निःशुल्क उपाय', lang)}
        title={T('Remedies, Mantra & Dasha Timeline', 'उपाय, मंत्र और दशा समयरेखा', lang)}
        subtitle={T(
          'No gemstones, no paid puja, no upsell. Only simple daily practices, discipline and devotion.',
          'कोई रत्न नहीं, कोई भुगतान वाली पूजा नहीं, कोई बिक्री नहीं। केवल सरल दैनिक अभ्यास, अनुशासन और श्रद्धा।',
          lang
        )}
      />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-5">
        <div className="lg:col-span-2 rounded-[0.875rem] p-5 bg-linear-to-br from-[var(--accent-soft)] to-[var(--bg-elevated)] border border-[var(--accent)]/25">
          <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--accent)] mb-2">
            {T('Your current mantra', 'आपका वर्तमान मंत्र', lang)}
          </div>
          <div className="font-display text-xl sm:text-2xl font-bold leading-snug mb-2">🕉 {mantra.translit}</div>
          <p className="text-sm leading-relaxed mb-3">{tx(mantra.meaning, lang)}</p>
          <dl className="text-xs space-y-1.5 text-[var(--text-muted)]">
            <div className="flex gap-2">
              <dt className="font-bold text-[var(--text)] min-w-[74px]">{T('Planet', 'ग्रह', lang)}</dt>
              <dd>{tx(mantra.planet, lang)}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="font-bold text-[var(--text)] min-w-[74px]">{T('Deity', 'देवता', lang)}</dt>
              <dd>{tx(mantra.deity, lang)}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="font-bold text-[var(--text)] min-w-[74px]">{T('Best day', 'शुभ दिन', lang)}</dt>
              <dd>{tx(mantra.day, lang)}</dd>
            </div>
          </dl>
          <p className="text-xs leading-relaxed mt-3 pt-3 border-t border-[var(--border)]">{tx(mantra.when, lang)}</p>
        </div>

        <div className="lg:col-span-3 space-y-3">
          {remedies.map((r, i) => (
            <div key={i} className="surface-muted p-4">
              <div className="text-sm font-bold mb-1">{tx(r.title, lang)}</div>
              <p className="text-xs leading-relaxed text-[var(--text-muted)] mb-1.5">{tx(r.why, lang)}</p>
              <p className="text-sm leading-relaxed">{tx(r.how, lang)}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="surface-muted p-4 sm:p-5">
        <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-[var(--accent)]" />
          {T('Vimshottari Dasha timeline', 'विंशोत्तरी दशा समयरेखा', lang)}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
          <div className="bg-[var(--bg-elevated)] rounded-xl p-3.5 border border-[var(--accent)]/30">
            <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--accent)] mb-1">
              {T('Current Mahadasha', 'वर्तमान महादशा', lang)}
            </div>
            <div className="font-bold">
              {lang === 'hi' ? PLANET_INFO[timeline.currentMd].hi : PLANET_INFO[timeline.currentMd].en}
              <span className="font-normal text-[var(--text-muted)] text-sm">
                {' '}
                · {fmtDateShort(timeline.mdStart)} → {fmtDateShort(timeline.mdEnd)}
              </span>
            </div>
            <div className="text-sm mt-1">
              {T('Current Antardasha', 'वर्तमान अंतर्दशा', lang)}:{' '}
              <strong>{lang === 'hi' ? PLANET_INFO[timeline.currentAd].hi : PLANET_INFO[timeline.currentAd].en}</strong>{' '}
              <span className="text-[var(--text-muted)]">({T('until', 'तक', lang)} {fmtDateShort(timeline.adEnd)})</span>
            </div>
          </div>
          <div className="bg-[var(--bg-elevated)] rounded-xl p-3.5 border border-[var(--border)]">
            <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--indigo)] mb-2">
              {T('Upcoming period changes', 'आगामी दशा परिवर्तन', lang)}
            </div>
            <ol className="space-y-1.5">
              {timeline.upcoming.map((u, i) => (
                <li key={i} className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                  <span className="font-medium">
                    {lang === 'hi' ? PLANET_INFO[u.md].hi : PLANET_INFO[u.md].en} –{' '}
                    {lang === 'hi' ? PLANET_INFO[u.ad].hi : PLANET_INFO[u.ad].en}
                  </span>
                  <span className="text-[var(--text-muted)] whitespace-nowrap">
                    {fmtDateShort(u.from)} – {fmtDateShort(u.to)}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------
// Helplines + closing
// ---------------------------------------------------------------------
export function SukhiClosingSection({ report, lang }: { report: SukhiReport; lang: Lang }) {
  return (
    <section className="space-y-4">
      <div className="surface-card p-5 sm:p-6 border-l-4 border-l-[var(--accent)]">
        <p className="text-sm sm:text-[15px] leading-relaxed italic">“{tx(report.closing, lang)}”</p>
      </div>

      <div className="surface-card p-5 sm:p-6" id="sukhi-helplines">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-[var(--good-soft)] text-[var(--good)] flex items-center justify-center shrink-0">
            <LifeBuoy className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--good)]">
              {T('You are not alone', 'आप अकेले नहीं हैं', lang)}
            </div>
            <h2 className="font-display text-xl font-bold">{T('Free mental-health helplines (India)', 'निःशुल्क मानसिक स्वास्थ्य हेल्पलाइन (भारत)', lang)}</h2>
            <p className="text-sm text-[var(--text-muted)] mt-1 leading-relaxed">
              {T(
                'If feelings become too heavy to carry alone, please talk to a real human being. Asking for help is courage, not weakness.',
                'यदि भावनाएँ अकेले उठाने से भारी हो जाएँ, तो कृपया किसी वास्तविक व्यक्ति से बात करें। मदद माँगना साहस है, कमज़ोरी नहीं।',
                lang
              )}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {report.helplines.map((h) => (
            <div key={h.number} className="surface-muted p-3.5 flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-center shrink-0 text-[var(--good)]">
                <Phone className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold leading-snug">{h.name}</div>
                <div className="font-display text-lg font-bold text-[var(--accent)] tracking-wide">{h.number}</div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed mt-0.5">{tx(h.note, lang)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

