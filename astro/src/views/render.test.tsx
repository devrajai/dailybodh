import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DashboardView } from './DashboardView';
import { PanchangView } from './PanchangView';
import { KundaliView } from './KundaliView';
import { LalKitabView } from './LalKitabView';
import { NumerologyView } from './NumerologyView';
import { ProfilesView } from './ProfilesView';
import { ModulesView } from './ModulesView';
import { RashifalView } from './RashifalView';
import { LifeAreasView } from './LifeAreasView';
import { GemsView } from './GemsView';
import { UpayView } from './UpayView';
import { LearnView } from './LearnView';
import { MoonSignView } from './MoonSignView';
import { SearchDialog } from '../components/SearchDialog';
import { DEFAULT_PROFILE } from '../engines/storage';
import { RASHIS, calculateKundali, calculatePanchang } from '../engines/vedic';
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
    expect(html).toContain('Find a Shubh Muhurat (offline)');
    expect(html).toContain('Find Muhurats');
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

  it('renders Lal Kitab chart with its Kaalsarp card, remedies and Gyan Kosh switch', () => {
    const html = renderToStaticMarkup(
      <LalKitabView profile={profile} kundali={kundali} lalKitab={lalKitab} lang="en" />
    );
    expect(html).toContain('Lal Kitab Analysis &amp; Upays');
    expect(html).toContain('Kaalsarp Yoga (12 Types)');
    expect(html).toContain('Kaalsarp lessons');
    expect(html).toContain('Gyan Kosh');
    expect(html).toContain('Zero-Cost Practical Remedies');
    expect(html).toContain('Chart &amp; Upays');
    expect(html).toMatch(/Rahu in house \d+, Ketu in house \d+/);
    // Chart view must not trigger the lazy lesson-index fetch/loading panel.
    expect(html).not.toContain('Loading the lesson index');

    const hi = renderToStaticMarkup(
      <LalKitabView profile={profile} kundali={kundali} lalKitab={lalKitab} lang="hi" />
    );
    expect(hi).toContain('लाल किताब विश्लेषण व उपाय');
    expect(hi).toContain('कालसर्प योग (12 प्रकार)');
    expect(hi).toContain('ज्ञान कोश');
  });

  it('renders Lal Kitab Gyan Kosh mode (lazy loading state) with view props', () => {
    const html = renderToStaticMarkup(
      <LalKitabView profile={profile} kundali={kundali} lalKitab={lalKitab} lang="en" view="gyan" />
    );
    expect(html).toContain('Lal Kitab Gyan Kosh');
    expect(html).toContain('Free lessons');
    expect(html).toContain('Loading the lesson index');
    expect(html).not.toContain('Zero-Cost Practical Remedies');

    const hi = renderToStaticMarkup(
      <LalKitabView profile={profile} kundali={kundali} lalKitab={lalKitab} lang="hi" view="gyan" />
    );
    expect(hi).toContain('लाल किताब ज्ञान कोश');
    expect(hi).toContain('ज्ञान कोश लोड हो रहा है');
  });

  it('renders Numerology with a story-card download in safe-share mode', () => {
    const html = renderToStaticMarkup(
      <NumerologyView
        profile={profile}
        numerology={numerology}
        lang="en"
        safeShare
        onShareWhatsApp={() => {}}
        onToast={() => {}}
      />
    );
    expect(html).toContain('Numerology &amp; Lo Shu Grid');
    expect(html).toContain('Download Card');
    expect(html).toContain('Lo Shu Grid (3×3)');

    const hi = renderToStaticMarkup(
      <NumerologyView
        profile={profile}
        numerology={numerology}
        lang="hi"
        safeShare
        onShareWhatsApp={() => {}}
        onToast={() => {}}
      />
    );
    expect(hi).toContain('स्टोरी कार्ड');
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

  it('renders the Modules hub with grouped modules in English and Hindi', () => {
    const html = renderToStaticMarkup(<ModulesView lang="en" onNavigate={() => {}} />);
    expect(html).toContain('All modules');
    expect(html).toContain('17 modules');
    expect(html).toContain('Jyotish');
    expect(html).toContain('Upay &amp; Learning');
    expect(html).toContain('Lal Kitab &amp; Numerology');
    expect(html).toContain('Home, Hand &amp; Guidance');
    expect(html).toContain('Muhurat finder');
    expect(html).toContain('Privacy &amp; Security');

    const hi = renderToStaticMarkup(<ModulesView lang="hi" onNavigate={() => {}} />);
    expect(hi).toContain('सभी मॉड्यूल');
    expect(hi).toContain('17 मॉड्यूल');
    expect(hi).toContain('ज्योतिष');
    expect(hi).toContain('उपाय व ज्ञान');
    expect(hi).toContain('लाल किताब');
  });

  it('renders the 12-rashi Rashifal view with the profile Moon sign preselected and five period tabs', () => {
    const html = renderToStaticMarkup(
      <RashifalView dateStr="2027-01-02" moonRashi={4} lang="en" />
    );
    expect(html).toContain('Rashifal &amp; Horoscope');
    expect(html).toContain('By Moon sign (Chandra rashi)');
    expect(html).toContain('Choose your Moon sign');
    expect(html).toContain('Your profile');
    expect(html).toContain('Leo');
    expect(html).toContain('Loading today');
    expect(html).toContain('aria-label="Rashifal period"');
    expect(html).toContain('role="tab"');
    expect((html.match(/role="tab"/g) || []).length).toBe(5);
    expect((html.match(/aria-selected="true"/g) || []).length).toBe(1);
    for (const period of ['Today', 'Tomorrow', 'Weekly', 'Monthly', 'Yearly']) {
      expect(html).toContain(`>${period}</button>`);
    }
    expect((html.match(/aria-pressed="true"/g) || []).length).toBe(1);
    expect((html.match(/aria-pressed="(?:true|false)"/g) || []).length).toBe(12);

    const hi = renderToStaticMarkup(
      <RashifalView dateStr="2027-01-02" moonRashi={4} lang="hi" />
    );
    expect(hi).toContain('राशिफल व होरोस्कोप');
    expect(hi).toContain('चंद्र राशि');
    expect(hi).toContain('आज');
    expect(hi).toContain('साप्ताहिक');

    const future = renderToStaticMarkup(
      <RashifalView dateStr="2031-01-02" moonRashi={4} lang="en" />
    );
    expect(future).toContain('No 2031 file is shipped yet');
  });

  it('renders Life Areas for all six areas in English and Hindi', () => {
    const html = renderToStaticMarkup(
      <LifeAreasView profile={profile} kundali={kundali} lang="en" onNavigate={() => {}} />
    );
    expect(html).toContain('Life Areas');
    expect(html).toContain('Career &amp; Work');
    expect(html).toContain('Business &amp; Enterprise');
    expect(html).toContain('Marriage &amp; Partnership');
    expect(html).toContain('Health &amp; Vitality');
    expect(html).toContain('Foreign Settlement');
    expect(html).toContain('Love &amp; Relationships');
    expect(html).toContain('This is not a medical assessment');
    expect(html).toContain('Practical guidance');
    expect(html).toContain('Explore traditional support for these areas');
    expect(html).toContain('Gems &amp; Rudraksha');

    const hi = renderToStaticMarkup(
      <LifeAreasView profile={profile} kundali={kundali} lang="hi" onNavigate={() => {}} />
    );
    expect(hi).toContain('जीवन क्षेत्र');
    expect(hi).toContain('करियर व कार्य');
    expect(hi).toContain('विदेश में बसना');
    expect(hi).toContain('व्यावहारिक मार्गदर्शन');
  });

  it('renders Gems & Rudraksha suggestions with cautions in English and Hindi', () => {
    const html = renderToStaticMarkup(<GemsView kundali={kundali} lang="en" onNavigate={() => {}} />);
    expect(html).toContain('Gems &amp; Rudraksha');
    expect(html).toContain('Lagna lord');
    expect(html).toContain('Rudraksha suggestions');
    expect(html).toContain('5-Mukhi Rudraksha');
    expect(html).toContain('Important cautions');
    expect(html).toContain('traditionally treated as sensitive stones');
    expect(html).toContain('Open Upay &amp; Mantras');
    expect(html.indexOf('Lagna lord')).toBeLessThan(html.indexOf('Rudraksha suggestions'));

    const hi = renderToStaticMarkup(<GemsView kundali={kundali} lang="hi" />);
    expect(hi).toContain('रत्न व रुद्राक्ष');
    expect(hi).toContain('रुद्राक्ष सुझाव');
    expect(hi).toContain('जरूरी सावधानियाँ');
    expect(hi).toContain('लग्नेश');
  });

  it('renders Upay and Jyotish Guide views with their lazy loading states', () => {
    const upayEn = renderToStaticMarkup(<UpayView lang="en" />);
    expect(upayEn).toContain('Upay, Mantras &amp; Puja');
    expect(upayEn).toContain('Loading remedies, mantras and puja guides');
    expect(upayEn).toContain('traditional faith practices');
    expect(upayEn).toContain('role="tab"');
    expect((upayEn.match(/role="tab"/g) || []).length).toBe(3);

    const upayHi = renderToStaticMarkup(<UpayView lang="hi" />);
    expect(upayHi).toContain('उपाय, मंत्र व पूजा');
    expect(upayHi).toContain('लोड हो रहा है');
    expect(upayHi).toContain('पारंपरिक श्रद्धा-अभ्यास');

    const learnEn = renderToStaticMarkup(<LearnView lang="en" />);
    expect(learnEn).toContain('Jyotish Guide');
    expect(learnEn).toContain('Loading the Jyotish guide');
    expect((learnEn.match(/role="tab"/g) || []).length).toBe(3);

    const learnHi = renderToStaticMarkup(<LearnView lang="hi" />);
    expect(learnHi).toContain('ज्योतिष मार्गदर्शिका');
    expect(learnHi).toContain('ज्योतिष मार्गदर्शिका लोड हो रही है');
  });

  it('renders Moon Sign & Naamakaran with the computed profile sign and padas', () => {
    const moonRashi = RASHIS[kundali.moonRashi];
    const html = renderToStaticMarkup(<MoonSignView profile={profile} lang="en" />);
    expect(html).toContain('Moon Sign &amp; Naamakaran');
    expect(html).toContain('Your Moon sign');
    expect(html).toContain('Naamakaran syllables');
    expect(html).toContain('Birth nakshatra');
    expect(html).toContain(moonRashi.en);
    expect(html).toContain('New Delhi');
    expect(html).toContain('Syllable for your pada');
    expect((html.match(/>Pada [1-4]</g) || []).length).toBeGreaterThanOrEqual(4);

    const hi = renderToStaticMarkup(<MoonSignView profile={profile} lang="hi" />);
    expect(hi).toContain('चंद्र राशि व नामकरण');
    expect(hi).toContain('नामकरण अक्षर');
    expect(hi).toContain(moonRashi.hi);
  });
});
