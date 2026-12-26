import type { AyanamsaType, BiText, BirthProfile, Gender, PlanetKey } from './types';
import type { KundaliData } from './vedic';

export type RelationshipStatus = 'single' | 'committed' | 'complicated' | 'prefer-not';

export interface SukhiInput {
  name: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM 24h
  cityName: string;
  lat: number;
  lon: number;
  tzOffsetMin: number;
  gender: Gender;
  ayanamsa: AyanamsaType;
  relationshipStatus: RelationshipStatus;
}

export interface SukhiPlace {
  cityName: string;
  lat: number;
  lon: number;
  tzOffsetMin: number;
  tz?: string;
}

export interface SukhiScores {
  career: number;
  finance: number;
  health: number;
  relationships: number;
}

export interface SukhiAntardashaSpan {
  lord: PlanetKey;
  from: Date;
  to: Date;
  isActiveNow: boolean;
}

export interface SukhiYearPlan {
  year: number;
  label: string; // e.g. 2026-27
  age: number;
  isCurrent: boolean;
  mahadasha: PlanetKey;
  antardashas: SukhiAntardashaSpan[];
  mainAntardasha: PlanetKey;
  theme: BiText;
  summary: BiText;
  career: BiText;
  love: BiText;
  health: BiText;
  transitStrength: number;
  outcomeScore: number;
  focusPhrase: BiText;
  increase: BiText[];
  avoid: BiText[];
  growthWindow: BiText;
  cautionWindow: BiText;
  transitNote: BiText;
  saturnRashi: number;
  jupiterRashi: number;
  rahuRashi: number;
}

export interface SukhiScript {
  situation: BiText;
  script: BiText;
}

export interface SukhiReport {
  id: string;
  generatedAt: string;
  input: SukhiInput;
  profile: BirthProfile;
  kundali: KundaliData;
  birth: {
    dateLabel: string;
    timeLabel: string;
    place: string;
    lagna: BiText;
    moonRashi: BiText;
    sunRashi: BiText;
    nakshatra: BiText;
    nakshatraLord: BiText;
    gana: BiText;
    currentDasha: BiText;
  };
  snapshot: {
    scores: SukhiScores;
    overall: number;
    oneLine: BiText;
    strengths: BiText[];
    growthEdges: BiText[];
    tags: BiText[];
  };
  heart: {
    headline: BiText;
    moonNature: BiText;
    venusLove: BiText;
    seventhHouse: {
      rashi: number;
      rashiName: BiText;
      lord: PlanetKey;
      lordHouse: number;
      occupants: PlanetKey[];
      analysis: BiText;
    };
    loveLanguage: {
      primaryId: string;
      primaryName: BiText;
      secondaryName: BiText;
      essence: BiText;
      need: BiText;
      hurt: BiText;
      ask: BiText;
      give: BiText;
      secondaryEssence: BiText;
    };
    magneticAura: BiText;
    attachmentStyle: BiText;
    manglikNote: BiText;
    currentLoveChapter: BiText;
    healingEdge: BiText;
    compatibilityNotes: BiText[];
  };
  purpose: {
    tenthRashi: number;
    tenthRashiName: BiText;
    lord: PlanetKey;
    lordHouse: number;
    occupants: PlanetKey[];
    headline: BiText;
    analysis: BiText;
    careerFields: BiText[];
    purposeSentence: BiText;
    wealthNote: BiText;
    studyAdvice: BiText;
  };
  communication: {
    style: BiText;
    strength: BiText;
    watchOut: BiText;
    scripts: SukhiScript[];
    listeningTips: BiText[];
  };
  healing: {
    theme: BiText;
    innerChild: Array<{ prompt: BiText; practice: BiText }>;
    selfLove: BiText[];
    dailyRoutine: BiText[];
    breathing: Array<{ name: BiText; how: BiText; best: BiText }>;
    journalingPrompts: BiText[];
    shadowWork: BiText;
    supportNote: BiText;
  };
  remedies: Array<{ title: BiText; why: BiText; how: BiText }>;
  mantra: {
    text: string;
    translit: string;
    planet: BiText;
    deity: BiText;
    day: BiText;
    meaning: BiText;
    when: BiText;
  };
  years: SukhiYearPlan[];
  timeline: {
    currentMd: PlanetKey;
    currentAd: PlanetKey;
    mdStart: Date;
    mdEnd: Date;
    adEnd: Date;
    upcoming: Array<{ md: PlanetKey; ad: PlanetKey; from: Date; to: Date }>;
  };
  closing: BiText;
  helplines: Array<{ name: string; number: string; note: BiText }>;
}
