export type Lang = 'en' | 'hi';

export type AyanamsaType = 'lahiri' | 'raman' | 'kp';

export type PlanetKey =
  | 'Sun'
  | 'Moon'
  | 'Mars'
  | 'Mercury'
  | 'Jupiter'
  | 'Venus'
  | 'Saturn'
  | 'Rahu'
  | 'Ketu';

export type Gender = 'male' | 'female' | 'other';

export interface BiText {
  en: string;
  hi: string;
}

export interface BirthProfile {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM (24h)
  cityName: string;
  lat: number;
  lon: number;
  tzOffsetMin: number; // e.g., +330 for IST
  gender: Gender;
  ayanamsa: AyanamsaType;
  createdAt: string;
}

export type ActiveTab =
  | 'dashboard'
  | 'modules'
  | 'kundali'
  | 'panchang'
  | 'rashifal'
  | 'eclipse'
  | 'transit'
  | 'lalkitab'
  | 'numerology'
  | 'palmistry'
  | 'vastu'
  | 'sukhi'
  | 'profiles'
  | 'life'
  | 'gems'
  | 'upay'
  | 'learn'
  | 'moon-sign';
