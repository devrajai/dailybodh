import { ChevronRight, ShieldCheck } from 'lucide-react';
import type { ActiveTab, Lang } from '../engines/types';
import { MODULE_COUNT, MODULE_GROUPS, type ModuleAction } from '../components/ModuleCatalog';

interface ModulesViewProps {
  lang: Lang;
  onNavigate: (tab: ActiveTab, view?: string) => void;
  onOpenMuhurat?: () => void;
  onOpenPrivacy?: () => void;
  onInstall?: () => void;
}

/**
 * Modules hub (bottom-nav "Modules"): every tool grouped as Jyotish, Lal Kitab &
 * Numerology, and Home/Hand/Guidance. Rows reuse the same navigation and quick
 * actions as the Bento home so deep links, muhurat scroll and install prompt stay consistent.
 */
export function ModulesView({ lang, onNavigate, onOpenMuhurat, onOpenPrivacy, onInstall }: ModulesViewProps) {
  const T = (en: string, hi: string) => (lang === 'hi' ? hi : en);

  const run = (action: ModuleAction) => {
    if (action.kind === 'tab') {
      onNavigate(action.tab, action.view);
    } else if (action.kind === 'muhurat') {
      if (onOpenMuhurat) onOpenMuhurat();
      else onNavigate('panchang');
    } else if (action.kind === 'privacy') {
      if (onOpenPrivacy) onOpenPrivacy();
      else onNavigate('profiles');
    } else if (onInstall) {
      onInstall();
    }
  };

  return (
    <div className="bento-wrap bento-modules">
      <div className="bento-h">
        <div className="min-w-0">
          <h1 className="bento-h-title">{T('All modules', 'सभी मॉड्यूल')}</h1>
          <p className="bento-lede">
            {T(
              'Every DailyBodh tool, grouped the way people look for them. All free, all on-device.',
              'DailyBodh के सभी उपकरण, सहज समूहों में। सब निःशुल्क, सब आपके डिवाइस पर।'
            )}
          </p>
        </div>
        <span className="tile-chip bento-h-chip">
          {lang === 'hi' ? `${MODULE_COUNT} मॉड्यूल` : `${MODULE_COUNT} modules`}
        </span>
      </div>

      {MODULE_GROUPS.map((group) => (
        <section key={group.id} className="bento-group" aria-label={group.label[lang]}>
          <h2 className="bento-group-label">{group.label[lang]}</h2>
          <div className="bento-mod-list">
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <button key={item.id} type="button" className="mod-row" onClick={() => run(item.action)}>
                  <span className={`mod-row-ic mod-ic-${item.tone}`} aria-hidden="true">
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="mod-row-text">
                    <span className="t">{item.name[lang]}</span>
                    <span className="d">{item.desc[lang]}</span>
                  </span>
                  <ChevronRight className="w-4 h-4 shrink-0 opacity-45" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </section>
      ))}

      <p className="bento-note">
        <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        {T(
          'No account, no server, no analytics. Profiles, reports and chat stay on this device until you erase them.',
          'कोई खाता नहीं, कोई सर्वर नहीं, कोई एनालिटिक्स नहीं। प्रोफ़ाइल, रिपोर्ट और चैट मिटाने तक इसी डिवाइस पर रहते हैं।'
        )}
      </p>
    </div>
  );
}
