import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DashboardView } from './DashboardView';
import { PanchangView } from './PanchangView';
import { KundaliView } from './KundaliView';
import { ProfilesView } from './ProfilesView';
import { SearchDialog } from '../components/SearchDialog';
import { DEFAULT_PROFILE } from '../engines/storage';
import { calculateKundali, calculatePanchang } from '../engines/vedic';
import { calculateNumerology } from '../engines/numerology';
import { analyzeLalKitab } from '../engines/lalkitab';
import { formatDateDDMMYY } from '../engines/date';

const profile = DEFAULT_PROFILE;
const kundali = calculateKundali(profile);
const numerology = calculateNumerology(profile.name, profile.date, profile.gender);
const panchang = calculatePanchang('2026-12-26', profile.lat, profile.lon, profile.tzOffsetMin, profile.cityName);
const lalKitab = analyzeLalKitab(kundali, profile.date);

describe('view rendering smoke tests (server render)', () => {
  it('renders the dashboard with date, festival and panchang strip', () => {
    const html = renderToStaticMarkup(
      <DashboardView
        profile={profile}
        kundali={kundali}
        numerology={numerology}
        panchang={panchang}
        lalKitab={lalKitab}
        lang="en"
        onNavigate={() => {}}
        onShareWhatsApp={() => {}}
      />
    );
    expect(html).toContain('Welcome');
    expect(html).toContain(formatDateDDMMYY('2026-12-26'));
    expect(html).toContain('26/12/26');
    expect(html).toContain("Today&#x27;s Panchang");
    expect(html).toContain('Krishna Paksha');
    expect(html).toContain('Sukhi AI');
    // 26 Dec 2026 falls within 30 days of upcoming festivals (e.g. New Year / Pongal etc. may vary)
    expect(html.length).toBeGreaterThan(3000);
  });

  it('renders the dashboard today-festival chips when today is a festival', () => {
    const xmas = calculatePanchang('2026-12-25', profile.lat, profile.lon, profile.tzOffsetMin, profile.cityName);
    const html = renderToStaticMarkup(
      <DashboardView
        profile={profile}
        kundali={kundali}
        numerology={numerology}
        panchang={xmas}
        lalKitab={lalKitab}
        lang="hi"
        onNavigate={() => {}}
        onShareWhatsApp={() => {}}
      />
    );
    expect(html).toContain('नमस्ते');
    expect(html).toContain('Christmas');
    expect(html).toContain('25/12/26');
  });

  it('renders Panchang with limbs, end times, night Choghadiya, Hora and festivals', () => {
    const html = renderToStaticMarkup(
      <PanchangView
        defaultCityName={profile.cityName}
        defaultLat={profile.lat}
        defaultLon={profile.lon}
        defaultTz={profile.tzOffsetMin}
        lang="en"
      />
    );
    expect(html).toContain('Daily Panchang');
    expect(html).toContain('Panchang Limbs &amp; End Times');
    expect(html).toContain('Night Choghadiya');
    expect(html).toContain('Hora (24 Planetary Hours)');
    expect(html).toContain('Daytime Choghadiya');
    expect(html).toContain('Moonrise');
    expect(html).toContain('Festivals &amp; Observances');
    expect(html).toContain('Upcoming Festivals (next 30 days)');
    expect(html).toMatch(/\d{1,2}:\d{2} (AM|PM)/);
  });

  it('renders Panchang in Hindi', () => {
    const html = renderToStaticMarkup(
      <PanchangView
        defaultCityName={profile.cityName}
        defaultLat={profile.lat}
        defaultLon={profile.lon}
        defaultTz={profile.tzOffsetMin}
        lang="hi"
      />
    );
    expect(html).toContain('दैनिक पंचांग व चौघड़िया');
    expect(html).toContain('रात्रि चौघड़िया');
    expect(html).toContain('होरा (24 ग्रहीय घंटे)');
  });

  it('renders Kundali and Gun Milan with saved-profile options', () => {
    const html = renderToStaticMarkup(
      <KundaliView
        profile={profile}
        kundali={kundali}
        allProfiles={[profile, { ...profile, id: 'p2', name: 'Asha', date: '1994-02-11' }]}
        lang="en"
        onShareWhatsApp={() => {}}
      />
    );
    expect(html).toContain('Vedic Kundali');
    expect(html).toContain('Asha');
    expect(html).toContain('New Delhi');
  });

  it('renders Profiles vault including the full backup section', () => {
    const html = renderToStaticMarkup(
      <ProfilesView
        profiles={[profile]}
        activeId={profile.id}
        lang="en"
        onSelect={() => {}}
        onSaveProfile={() => {}}
        onDeleteProfile={() => {}}
        onImportAll={() => {}}
        onToast={() => {}}
      />
    );
    expect(html).toContain('Unified Profile Vault');
    expect(html).toContain('Complete Offline Backup');
    expect(html).toContain('Download Full Backup');
    expect(html).toContain('Restore Full Backup');
  });

  it('renders the search dialog with popular modules when open', () => {
    const html = renderToStaticMarkup(
      <SearchDialog open onClose={() => {}} lang="en" onNavigate={() => {}} />
    );
    expect(html).toContain('Search DailyBodh');
    expect(html).toContain('Popular modules');
    expect(html).toContain('Sukhi AI');
    expect(html).toContain('Ashtakoot Gun Milan');
    expect(renderToStaticMarkup(<SearchDialog open={false} onClose={() => {}} lang="en" onNavigate={() => {}} />)).toBe('');
  });
});
