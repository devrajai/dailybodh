import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Flower2,
  HeartHandshake,
  LifeBuoy,
  Lock,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { Lang } from '../engines/types';
import type { SukhiReport } from '../engines/sukhiTypes';
import { CHAT_STARTERS, HELPLINES } from '../engines/sukhiContent';
import { greetingFor, replyToSukhi } from '../engines/sukhiChat';
import { readPersonalItem, removePersonalItem, writePersonalItem } from '../engines/privacy';

interface SukhiChatPanelProps {
  lang: Lang;
  report: SukhiReport | null;
  onOpenReport?: () => void;
  onToast?: (message: string, tone?: 'good' | 'info' | 'warn') => void;
}

interface ChatMsg {
  id: string;
  role: 'user' | 'bot';
  text: string;
  practices?: string[];
  tryAsking?: string[];
  helpline?: boolean;
  crisis?: boolean;
  ts: number;
}

const CHAT_KEY = 'dailybodh_sukhi_chat_v1';

function loadChat(): ChatMsg[] {
  try {
    const raw = readPersonalItem(CHAT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (m): m is ChatMsg =>
          m && (m.role === 'user' || m.role === 'bot') && typeof m.text === 'string' && typeof m.id === 'string'
      )
      .map((m) => ({
        ...m,
        practices: Array.isArray(m.practices) ? m.practices.filter((x: unknown): x is string => typeof x === 'string') : undefined,
        tryAsking: Array.isArray(m.tryAsking) ? m.tryAsking.filter((x: unknown): x is string => typeof x === 'string') : undefined,
        helpline: !!m.helpline,
        crisis: !!m.crisis,
        ts: typeof m.ts === 'number' ? m.ts : Date.now(),
      }));
  } catch {
    return [];
  }
}

function saveChat(messages: ChatMsg[]): void {
  writePersonalItem(CHAT_KEY, JSON.stringify(messages.slice(-80)));
}

const T = (en: string, hi: string, lang: Lang) => (lang === 'hi' ? hi : en);

export function SukhiChatPanel({ lang, report, onOpenReport, onToast }: SukhiChatPanelProps) {
  const [messages, setMessages] = useState<ChatMsg[]>(() => loadChat());
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const timerRef = useRef<number | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const ctx = useMemo(() => ({ report, lang }), [report, lang]);
  const greeting = useMemo(() => greetingFor(ctx), [ctx]);

  useEffect(() => {
    saveChat(messages);
  }, [messages]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    const el = viewportRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing]);

  const send = (raw: string) => {
    const text = raw.trim();
    if (!text || typing) return;
    const userMsg: ChatMsg = { id: `u_${Date.now()}`, role: 'user', text, ts: Date.now() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setTyping(true);
    const reply = replyToSukhi(text, ctx);
    // Small, human-feeling pause; everything is computed locally.
    const delay = 420 + Math.min(520, text.length * 6);
    timerRef.current = window.setTimeout(() => {
      const botMsg: ChatMsg = {
        id: `b_${Date.now()}`,
        role: 'bot',
        text: reply.text,
        practices: reply.practices,
        tryAsking: reply.tryAsking,
        helpline: reply.helpline,
        crisis: reply.crisis,
        ts: Date.now(),
      };
      setMessages((prev) => [...prev, botMsg]);
      setTyping(false);
      timerRef.current = null;
    }, delay);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    send(input);
  };

  const clearChat = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setTyping(false);
    setMessages([]);
    removePersonalItem(CHAT_KEY);
    onToast?.(T('Chat cleared', 'चैट साफ़ हो गई', lang), 'info');
    inputRef.current?.focus();
  };

  const lastBotIndex = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'bot') return i;
    }
    return -1;
  }, [messages]);

  const anyHelpline = useMemo(() => messages.some((m) => m.helpline), [messages]);
  const anyCrisis = useMemo(() => messages.some((m) => m.crisis), [messages]);
  const lastBotHelpline = lastBotIndex >= 0 ? !!messages[lastBotIndex].helpline : false;

  const starters = useMemo(() => {
    const list: string[] = [];
    if (report) {
      list.push(
        T(
          'What does my report say about this year?',
          'मेरी रिपोर्ट इस वर्ष के बारे में क्या कहती है?',
          lang
        )
      );
      list.push(
        T(
          'What does my report say about love?',
          'मेरी रिपोर्ट प्रेम के बारे में क्या कहती है?',
          lang
        )
      );
    }
    for (const s of CHAT_STARTERS) list.push(lang === 'hi' ? s.hi : s.en);
    return list;
  }, [lang, report]);

  const bubbleBot = 'bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text)]';
  const bubbleUser = 'bg-[var(--accent)] text-white';

  return (
    <div className="space-y-4">
      <section className="surface-card overflow-hidden">
        {/* Header */}
        <div className="mandala-bg p-4 sm:p-5 border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[var(--accent)] text-white flex items-center justify-center shadow-sm shrink-0">
              <Flower2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold leading-tight flex items-center gap-2">
                {T('Sukhi Sathi', 'सुखी साथी', lang)}
                <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-[var(--good-soft)] text-[var(--good)]">
                  {T('Free · Offline', 'निःशुल्क · ऑफलाइन', lang)}
                </span>
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {T(
                  'A safe space for feelings, self-love, childhood wounds and difficult conversations.',
                  'भावनाओं, आत्म-प्रेम, बचपन के घावों और कठिन बातचीत के लिए सुरक्षित जगह।',
                  lang
                )}
              </p>
            </div>
          </div>
          {messages.length > 0 && (
            <button type="button" onClick={clearChat} className="btn-secondary py-1.5 px-2.5 text-xs">
              <Trash2 className="w-3.5 h-3.5" />
              {T('Clear chat', 'चैट साफ़ करें', lang)}
            </button>
          )}
        </div>

        {/* Messages viewport */}
        <div
          ref={viewportRef}
          className="h-[460px] sm:h-[540px] overflow-y-auto px-3 sm:px-5 py-4 space-y-4 bg-[var(--bg-muted)]/35"
          aria-live="polite"
        >
          {/* Greeting bubble (always fresh in current language / report) */}
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0 mt-0.5">
              <Flower2 className="w-4 h-4" />
            </div>
            <div className={`max-w-[88%] sm:max-w-[78%] rounded-2xl rounded-tl-md px-4 py-3 shadow-sm ${bubbleBot}`}>
              <p className="text-sm sm:text-[15px] leading-relaxed whitespace-pre-line">{greeting}</p>
              {report && (
                <div className="mt-2 pt-2 border-t border-[var(--border)] text-[11px] text-[var(--text-muted)] flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-[var(--accent)]" />
                  {T(
                    `Personalised with your report: ${report.birth.moonRashi.en} Moon · ${report.heart.loveLanguage.primaryName.en}`,
                    `आपकी रिपोर्ट से व्यक्तिगत: ${report.birth.moonRashi.hi} चंद्र · ${report.heart.loveLanguage.primaryName.hi}`,
                    lang
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Starter chips before first message */}
          {messages.length === 0 && (
            <div className="pl-10 sm:pl-11">
              <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)] mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
                {T('Not sure how to start? Tap one:', 'शुरुआत कैसे करें? एक चुनें:', lang)}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {starters.map((s, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => send(s)}
                    className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer transition text-left"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Conversation */}
          {messages.map((m, idx) => {
            const isUser = m.role === 'user';
            const isLastBot = idx === lastBotIndex;
            if (isUser) {
              return (
                <div key={m.id} className="flex justify-end">
                  <div className={`max-w-[85%] sm:max-w-[75%] rounded-2xl rounded-tr-md px-4 py-2.5 shadow-sm ${bubbleUser}`}>
                    <p className="text-sm sm:text-[15px] leading-relaxed whitespace-pre-line">{m.text}</p>
                  </div>
                </div>
              );
            }
            return (
              <div key={m.id} className="space-y-2">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0 mt-0.5">
                    <Flower2 className="w-4 h-4" />
                  </div>
                  <div className={`max-w-[88%] sm:max-w-[78%] rounded-2xl rounded-tl-md px-4 py-3 shadow-sm ${bubbleBot}`}>
                    <p className="text-sm sm:text-[15px] leading-relaxed whitespace-pre-line">{m.text}</p>

                    {m.practices && m.practices.length > 0 && (
                      <div className="mt-3 rounded-xl bg-[var(--bg-muted)] border border-[var(--border)] p-3">
                        <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--accent)] mb-2 flex items-center gap-1.5">
                          <HeartHandshake className="w-3.5 h-3.5" />
                          {T('Try this today', 'आज यह आज़माएँ', lang)}
                        </div>
                        <ul className="space-y-1.5">
                          {m.practices.map((p, i) => (
                            <li key={i} className="text-[13px] leading-relaxed flex items-start gap-2">
                              <span className="text-[var(--accent)] mt-0.5">•</span>
                              <span>{p}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {m.crisis && (
                      <div className="mt-3 rounded-xl bg-[var(--bad-soft)] border border-[var(--bad)]/25 p-3 space-y-2">
                        <div className="text-xs font-bold text-[var(--bad)] flex items-center gap-1.5">
                          <LifeBuoy className="w-4 h-4" />
                          {T('Call right now — someone is available 24×7', 'अभी कॉल करें — 24×7 कोई उपलब्ध है', lang)}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {HELPLINES.slice(0, 3).map((h) => (
                            <a
                              key={h.number}
                              href={`tel:${h.number.replace(/[^+\d]/g, '')}`}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bad)] text-white text-xs font-bold"
                            >
                              <Phone className="w-3.5 h-3.5" />
                              {h.number}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                    {!m.crisis && m.helpline && (
                      <div className="mt-3 text-[11px] leading-relaxed text-[var(--text-muted)] flex items-start gap-1.5">
                        <LifeBuoy className="w-3.5 h-3.5 text-[var(--good)] shrink-0 mt-0.5" />
                        {T(
                          'If this feels too heavy to carry alone, free helplines are listed below — talking to a real person helps.',
                          'यदि यह अकेले उठाना भारी लगे, तो नीचे निःशुल्क हेल्पलाइन दी हैं — किसी वास्तविक व्यक्ति से बात मदद करती है।',
                          lang
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Follow-up chips under the latest Sukhi reply */}
                {isLastBot && !typing && m.tryAsking && m.tryAsking.length > 0 && (
                  <div className="pl-10 sm:pl-11 flex flex-wrap gap-1.5">
                    {m.tryAsking.map((chip, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => send(chip)}
                        className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer transition text-left"
                      >
                        {chip}
                        <ArrowRight className="w-3 h-3 shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {/* Typing indicator */}
          {typing && (
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0 mt-0.5">
                <Flower2 className="w-4 h-4" />
              </div>
              <div className={`rounded-2xl rounded-tl-md px-4 py-3 shadow-sm ${bubbleBot}`}>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-bounce" style={{ animationDelay: '0.15s' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-bounce" style={{ animationDelay: '0.3s' }} />
                  <span className="text-xs text-[var(--text-muted)] ml-1.5">
                    {T('Sukhi is here with you…', 'सुखी आपके साथ है…', lang)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} className="p-3 sm:p-4 border-t border-[var(--border)] bg-[var(--bg-elevated)]">
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={T(
                'Type how you feel… e.g. I feel anxious today',
                'जो महसूस हो रहा है लिखें… जैसे आज मन घबरा रहा है',
                lang
              )}
              className="input-field flex-1"
              maxLength={600}
              autoComplete="off"
              aria-label={T('Message to Sukhi', 'सुखी को संदेश', lang)}
            />
            <button
              type="submit"
              disabled={!input.trim() || typing}
              className="btn-primary py-2.5 px-4 shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label={T('Send message', 'संदेश भेजें', lang)}
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">{T('Send', 'भेजें', lang)}</span>
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-1.5 mt-2 text-[11px] text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1">
              <Lock className="w-3 h-3" />
              {T('Your words are saved only in this browser — never sent anywhere.', 'आपके शब्द केवल इसी ब्राउज़र में सहेजे जाते हैं — कहीं नहीं भेजे जाते।', lang)}
            </span>
            {!report && onOpenReport && (
              <button
                type="button"
                onClick={onOpenReport}
                className="text-[11px] font-bold text-[var(--accent)] inline-flex items-center gap-1 cursor-pointer hover:underline"
              >
                <BookOpen className="w-3 h-3" />
                {T('Generate your report for personalised answers', 'व्यक्तिगत उत्तरों के लिए रिपोर्ट बनाएँ', lang)}
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Helplines strip */}
      <section
        id="sukhi-chat-helplines"
        className={`surface-card p-4 sm:p-5 border-l-4 transition ${
          anyCrisis
            ? 'border-l-[var(--bad)] bg-[var(--bad-soft)]/40'
            : lastBotHelpline || anyHelpline
              ? 'border-l-[var(--good)]'
              : 'border-l-[var(--border)]'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <LifeBuoy className={`w-5 h-5 shrink-0 ${anyCrisis ? 'text-[var(--bad)]' : 'text-[var(--good)]'}`} />
            <div>
              <h3 className="text-sm font-bold leading-tight">
                {T('If you need a human voice — free, confidential helplines', 'यदि किसी मानवीय आवाज़ की ज़रूरत हो — निःशुल्क, गोपनीय हेल्पलाइन', lang)}
              </h3>
              <p className="text-[11px] text-[var(--text-muted)]">
                {T('Available in India, 24×7 (Tele-MANAS & KIRAN support multiple Indian languages).', 'भारत में 24×7 उपलब्ध (टेली-मानस व किरण कई भारतीय भाषाओं में)।', lang)}
              </p>
            </div>
          </div>
          <a href="tel:112" className="btn-secondary py-1.5 px-3 text-xs shrink-0 self-start sm:self-auto">
            <Phone className="w-3.5 h-3.5" />
            {T('Emergency 112', 'आपातकाल 112', lang)}
          </a>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {HELPLINES.slice(0, 3).map((h) => (
            <a
              key={h.number}
              href={`tel:${h.number.replace(/[^+\d]/g, '')}`}
              className="surface-muted p-3 flex items-center gap-2.5 hover:border-[var(--good)] transition group"
            >
              <span className="w-8 h-8 rounded-full bg-[var(--good-soft)] text-[var(--good)] flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-[11px] font-semibold text-[var(--text-muted)] truncate">{h.name}</span>
                <span className="block font-display text-base font-bold text-[var(--text)] group-hover:text-[var(--good)]">
                  {h.number}
                </span>
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Disclaimer */}
      <div className="rounded-[0.875rem] p-3.5 bg-[var(--bg-muted)] border border-[var(--border)] flex items-start gap-2.5 text-[11px] sm:text-xs leading-relaxed text-[var(--text-muted)]">
        <ShieldCheck className="w-4 h-4 text-[var(--good)] shrink-0 mt-0.5" />
        <p>
          {T(
            'Sukhi is a supportive wellness companion built on simple reflection and communication practices — not a therapist, doctor or crisis service, and not a replacement for professional care. If distress lasts more than two weeks or you have thoughts of self-harm, please contact a qualified mental-health professional or call 14416 / 112. Everything runs offline in your browser.',
            'सुखी सरल आत्म-चिंतन और संवाद अभ्यासों पर आधारित एक सहायक वेलनेस साथी है — चिकित्सक, डॉक्टर या संकट-सेवा नहीं, और पेशेवर देखभाल का विकल्प नहीं। यदि कष्ट दो सप्ताह से अधिक रहे या स्वयं को हानि पहुँचाने के विचार आएँ, तो कृपया योग्य मानसिक स्वास्थ्य विशेषज्ञ से संपर्क करें या 14416 / 112 पर कॉल करें। सब कुछ आपके ब्राउज़र में ऑफलाइन चलता है।',
            lang
          )}
        </p>
      </div>
    </div>
  );
}
