import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, CornerDownLeft, Loader2, Search, X } from 'lucide-react';
import type { ActiveTab, Lang } from '../engines/types';
import {
  APP_SHORTCUTS,
  knowledgeKindLabel,
  loadKnowledgeIndex,
  searchKnowledge,
  searchShortcuts,
  type AppShortcut,
  type KnowledgeEntry,
} from '../engines/search';

interface SearchDialogProps {
  open: boolean;
  onClose: () => void;
  lang: Lang;
  onNavigate: (tab: ActiveTab, view?: string) => void;
}

export function SearchDialog({ open, onClose, lang, onNavigate }: SearchDialogProps) {
  const [query, setQuery] = useState('');
  const [entries, setEntries] = useState<KnowledgeEntry[] | null>(null);
  const [loadingIndex, setLoadingIndex] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Reset the dialog each time it opens and focus the search box.
  useEffect(() => {
    if (!open) return;
    setQuery('');
    setEntries(null);
    setExpanded(null);
    setLoadingIndex(false);
    const t = setTimeout(() => inputRef.current?.focus(), 30);
    return () => clearTimeout(t);
  }, [open]);

  // Esc closes; lock background scrolling while open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  const trimmed = query.trim();
  const ready = trimmed.length >= 2;

  // Load the 592 KB knowledge index lazily, only once a real query is typed.
  // Keyed on the `ready` boolean (not the full query) so fast typing never
  // cancels an in-flight load and leaves the spinner stuck.
  useEffect(() => {
    if (!open || !ready || entries !== null) return;
    let alive = true;
    setLoadingIndex(true);
    loadKnowledgeIndex().then((list) => {
      if (!alive) return;
      setEntries(list);
      setLoadingIndex(false);
    });
    return () => {
      alive = false;
    };
  }, [open, ready, entries]);

  const shortcutHits = useMemo(() => {
    if (!trimmed) return APP_SHORTCUTS.slice(0, 8);
    return searchShortcuts(trimmed, lang, 6);
  }, [trimmed, lang]);

  const knowledgeHits = useMemo(() => {
    if (!entries || !ready) return [];
    return searchKnowledge(entries, trimmed, 24);
  }, [entries, trimmed, ready]);

  if (!open) return null;

  const openShortcut = (shortcut: AppShortcut) => {
    onNavigate(shortcut.tab, shortcut.view);
    onClose();
  };

  const nothingFound = ready && shortcutHits.length === 0 && entries !== null && knowledgeHits.length === 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm px-3 pt-[6vh] sm:pt-[8vh] no-print"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={lang === 'hi' ? 'खोजें' : 'Search DailyBodh'}
        className="mx-auto w-full max-w-2xl surface-card overflow-hidden flex flex-col max-h-[86vh]"
      >
        {/* Search input */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-[var(--border)]">
          <Search className="w-5 h-5 text-[var(--accent)] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setExpanded(null);
            }}
            placeholder={
              lang === 'hi'
                ? 'मॉड्यूल, शास्त्र, पाठ, प्रश्नोत्तर, शब्दकोश खोजें…'
                : 'Search modules, scriptures, lessons, Q&A, glossary…'
            }
            aria-label={lang === 'hi' ? 'खोज पाठ' : 'Search text'}
            className="flex-1 bg-transparent outline-none text-base text-[var(--text)] placeholder:text-[var(--text-muted)]"
          />
          {loadingIndex && <Loader2 className="w-4 h-4 animate-spin text-[var(--text-muted)]" />}
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'hi' ? 'बंद करें' : 'Close search'}
            className="btn-secondary !p-2"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="overflow-y-auto p-3 sm:p-4 space-y-4">
          {shortcutHits.length > 0 && (
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)] px-1 mb-1.5">
                {trimmed
                  ? lang === 'hi' ? 'ऐप में खोलें' : 'Open in the app'
                  : lang === 'hi' ? 'लोकप्रिय मॉड्यूल' : 'Popular modules'}
              </div>
              <div className="space-y-1">
                {shortcutHits.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => openShortcut(s)}
                    className="w-full text-left flex items-start gap-3 px-3 py-2.5 rounded-xl hover:bg-[var(--bg-muted)] transition cursor-pointer group"
                  >
                    <CornerDownLeft className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                    <span className="min-w-0">
                      <span className="block text-sm font-bold group-hover:text-[var(--accent)] transition">
                        {lang === 'hi' ? s.hi : s.en}
                      </span>
                      <span className="block text-xs text-[var(--text-muted)] mt-0.5">
                        {lang === 'hi' ? s.descHi : s.descEn}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {trimmed.length >= 2 && entries !== null && knowledgeHits.length > 0 && (
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)] px-1 mb-1.5 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                {lang === 'hi' ? 'बोध ज्ञानकोश — शास्त्र, पाठ, प्रश्नोत्तर, शब्दकोश' : 'Bodh Library — scriptures, lessons, Q&A, glossary'}
                <span className="font-normal normal-case tracking-normal">({knowledgeHits.length})</span>
              </div>
              <div className="space-y-1.5">
                {knowledgeHits.map((e, i) => {
                  const isOpen = expanded === i;
                  return (
                    <div key={`${e.t}-${i}`} className="surface-muted px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => setExpanded(isOpen ? null : i)}
                        className="w-full text-left cursor-pointer"
                        aria-expanded={isOpen}
                      >
                        <span className="flex items-start justify-between gap-2">
                          <span className="text-sm font-bold leading-snug">{e.t}</span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
                            {knowledgeKindLabel(e.k, lang)}
                          </span>
                        </span>
                        <span className={`block text-xs text-[var(--text-muted)] mt-1 leading-relaxed ${isOpen ? '' : 'line-clamp-2'}`}>
                          {e.s}
                        </span>
                      </button>
                      {isOpen && (
                        <a
                          href={`${import.meta.env.BASE_URL}bodh/#${e.tab}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] mt-2 hover:underline"
                        >
                          {lang === 'hi' ? 'बोध लाइब्रेरी में पढ़ें' : 'Read more in Bodh Library'}
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {loadingIndex && trimmed.length >= 2 && (
            <p className="text-xs text-[var(--text-muted)] px-1 inline-flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              {lang === 'hi' ? 'ज्ञानकोश लोड हो रहा है…' : 'Loading the knowledge index…'}
            </p>
          )}

          {nothingFound && (
            <p className="text-sm text-[var(--text-muted)] px-1 py-2">
              {lang === 'hi'
                ? 'कोई मेल नहीं मिला। छोटा शब्द आज़माएँ — जैसे “कर्म”, “मांगलिक”, “दशा”।'
                : 'No matches. Try a shorter word like “karma”, “manglik” or “dasha”.'}
            </p>
          )}

          {!trimmed && (
            <p className="text-xs text-[var(--text-muted)] px-1 leading-relaxed">
              {lang === 'hi'
                ? 'टाइप करते ही ऐप के सभी मॉड्यूल और बोध ज्ञानकोश (शास्त्र, पाठ, प्रश्नोत्तर, शब्दकोश) खोजे जाएँगे। ज्ञानकोश पहली बार खोलने पर एक बार डाउनलोड होकर ऑफलाइन सहेजा जाता है।'
                : 'Start typing to search every app module and the Bodh knowledge index (scriptures, lessons, Q&A, glossary). The index downloads once on first use and is then available offline.'}
            </p>
          )}
        </div>

        <div className="hidden sm:flex items-center justify-between px-4 py-2 border-t border-[var(--border)] text-[11px] text-[var(--text-muted)]">
          <span>
            {lang === 'hi' ? 'खोजने के लिए टाइप करें • बंद करने के लिए Esc' : 'Type to search • Esc to close'}
          </span>
          <span>Ctrl / ⌘ + K</span>
        </div>
      </div>
    </div>
  );
}
