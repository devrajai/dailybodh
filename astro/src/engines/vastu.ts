import type { BiText } from './types';

export type VastuZone = 'NW' | 'N' | 'NE' | 'W' | 'CENTER' | 'E' | 'SW' | 'S' | 'SE';

export type RoomType =
  | 'empty'
  | 'entrance'
  | 'kitchen'
  | 'master_bed'
  | 'puja'
  | 'living'
  | 'bathroom'
  | 'study'
  | 'water_tank'
  | 'staircase'
  | 'store';

export const VASTU_GRID: VastuZone[] = ['NW', 'N', 'NE', 'W', 'CENTER', 'E', 'SW', 'S', 'SE'];

export const ZONE_META: Record<VastuZone, { label: BiText; sanskrit: BiText; element: BiText; planet: BiText; colorHint: string }> = {
  NW: { label: { en: 'North-West', hi: 'उत्तर-पश्चिम' }, sanskrit: { en: 'Vayavya', hi: 'वायव्य' }, element: { en: 'Air', hi: 'वायु' }, planet: { en: 'Moon', hi: 'चंद्र' }, colorHint: 'White / Light Grey' },
  N: { label: { en: 'North', hi: 'उत्तर' }, sanskrit: { en: 'Kubera', hi: 'कुबेर' }, element: { en: 'Water', hi: 'जल' }, planet: { en: 'Mercury', hi: 'बुध' }, colorHint: 'Light Green / Blue' },
  NE: { label: { en: 'North-East', hi: 'उत्तर-पूर्व' }, sanskrit: { en: 'Ishanya', hi: 'ईशान' }, element: { en: 'Water / Space', hi: 'जल / आकाश' }, planet: { en: 'Jupiter', hi: 'गुरु' }, colorHint: 'Off-White / Soft Yellow' },
  W: { label: { en: 'West', hi: 'पश्चिम' }, sanskrit: { en: 'Varuna', hi: 'वरुण' }, element: { en: 'Space', hi: 'आकाश' }, planet: { en: 'Saturn', hi: 'शनि' }, colorHint: 'White / Soft Blue' },
  CENTER: { label: { en: 'Center', hi: 'केंद्र' }, sanskrit: { en: 'Brahmasthan', hi: 'ब्रह्मस्थान' }, element: { en: 'Space', hi: 'आकाश' }, planet: { en: 'All', hi: 'समग्र' }, colorHint: 'Bright Cream / Open' },
  E: { label: { en: 'East', hi: 'पूर्व' }, sanskrit: { en: 'Indra', hi: 'इंद्र' }, element: { en: 'Air / Sun', hi: 'वायु / सूर्य' }, planet: { en: 'Sun', hi: 'सूर्य' }, colorHint: 'Warm Ivory / Light Gold' },
  SW: { label: { en: 'South-West', hi: 'दक्षिण-पश्चिम' }, sanskrit: { en: 'Nairitya', hi: 'नैऋत्य' }, element: { en: 'Earth', hi: 'पृथ्वी' }, planet: { en: 'Rahu', hi: 'राहु' }, colorHint: 'Earthy Beige / Ochre' },
  S: { label: { en: 'South', hi: 'दक्षिण' }, sanskrit: { en: 'Yama', hi: 'यम' }, element: { en: 'Fire / Earth', hi: 'अग्नि / पृथ्वी' }, planet: { en: 'Mars', hi: 'मंगल' }, colorHint: 'Soft Coral / Warm Tan' },
  SE: { label: { en: 'South-East', hi: 'दक्षिण-पूर्व' }, sanskrit: { en: 'Agneya', hi: 'आग्नेय' }, element: { en: 'Fire', hi: 'अग्नि' }, planet: { en: 'Venus', hi: 'शुक्र' }, colorHint: 'Peach / Soft Orange' },
};

export const ROOM_OPTIONS: Array<{ id: RoomType; label: BiText; emoji: string; ideal: VastuZone[]; avoid: VastuZone[] }> = [
  { id: 'empty', label: { en: 'Unassigned / Open', hi: 'खाली / खुला' }, emoji: '◻️', ideal: ['CENTER'], avoid: [] },
  { id: 'entrance', label: { en: 'Main Entrance', hi: 'मुख्य द्वार' }, emoji: '🚪', ideal: ['N', 'NE', 'E'], avoid: ['SW', 'S'] },
  { id: 'kitchen', label: { en: 'Kitchen', hi: 'रसोई घर' }, emoji: '🔥', ideal: ['SE', 'NW'], avoid: ['NE', 'SW', 'CENTER'] },
  { id: 'master_bed', label: { en: 'Master Bedroom', hi: 'मुख्य शयनकक्ष' }, emoji: '🛏️', ideal: ['SW', 'W', 'S'], avoid: ['NE', 'SE', 'CENTER'] },
  { id: 'puja', label: { en: 'Puja / Meditation', hi: 'पूजा / ध्यान कक्ष' }, emoji: '🪔', ideal: ['NE', 'E', 'N'], avoid: ['S', 'SW', 'SE'] },
  { id: 'living', label: { en: 'Living Room', hi: 'बैठक कक्ष' }, emoji: '🛋️', ideal: ['N', 'E', 'NE', 'NW'], avoid: ['SW'] },
  { id: 'bathroom', label: { en: 'Bathroom / Toilet', hi: 'बाथरूम / शौचालय' }, emoji: '🚿', ideal: ['NW', 'W', 'S'], avoid: ['NE', 'CENTER', 'SW'] },
  { id: 'study', label: { en: 'Study / Office', hi: 'अध्ययन / कार्यालय' }, emoji: '💻', ideal: ['W', 'N', 'NE', 'E'], avoid: ['CENTER'] },
  { id: 'water_tank', label: { en: 'Water Source / Tank', hi: 'जल स्रोत / टंकी' }, emoji: '💧', ideal: ['NE', 'N', 'E'], avoid: ['SE', 'CENTER'] },
  { id: 'staircase', label: { en: 'Staircase', hi: 'सीढ़ियाँ' }, emoji: '🪜', ideal: ['SW', 'S', 'W'], avoid: ['NE', 'CENTER'] },
  { id: 'store', label: { en: 'Store / Heavy Storage', hi: 'स्टोर / भारी सामान' }, emoji: '📦', ideal: ['SW', 'W', 'S', 'NW'], avoid: ['NE', 'CENTER'] },
];

export const DEFAULT_VASTU_PLAN: Record<VastuZone, RoomType> = {
  NW: 'bathroom',
  N: 'living',
  NE: 'puja',
  W: 'study',
  CENTER: 'empty',
  E: 'entrance',
  SW: 'master_bed',
  S: 'store',
  SE: 'kitchen',
};

export interface VastuZoneReport {
  zone: VastuZone;
  room: RoomType;
  status: 'ideal' | 'neutral' | 'remedy';
  message: BiText;
  remedy: BiText;
}

export interface VastuEvaluation {
  score: number;
  reports: VastuZoneReport[];
  summary: BiText;
}

export function evaluateVastu(plan: Record<VastuZone, RoomType>): VastuEvaluation {
  let totalPoints = 0;
  let assignedCount = 0;
  const reports: VastuZoneReport[] = [];

  for (const zone of VASTU_GRID) {
    const room = plan[zone] || 'empty';
    const meta = ROOM_OPTIONS.find((r) => r.id === room)!;

    if (room === 'empty') {
      const isCenter = zone === 'CENTER';
      if (isCenter) {
        totalPoints += 100;
        assignedCount += 1;
      }
      reports.push({
        zone,
        room,
        status: isCenter ? 'ideal' : 'neutral',
        message: isCenter
          ? { en: 'Brahmasthan kept open — ideal airflow & light.', hi: 'ब्रह्मस्थान खुला है — उत्तम प्रकाश व ऊर्जा प्रवाह।' }
          : { en: 'Open or unassigned zone.', hi: 'खुला या अनावंटित क्षेत्र।' },
        remedy: { en: 'Keep clean, bright, and clutter-free.', hi: 'स्वच्छ, प्रकाशित व अव्यवस्था-मुक्त रखें।' },
      });
      continue;
    }

    assignedCount += 1;
    if (meta.ideal.includes(zone)) {
      totalPoints += 100;
      reports.push({
        zone,
        room,
        status: 'ideal',
        message: { en: 'Ideal Vastu alignment for this room.', hi: 'इस कक्ष के लिए अत्यंत शुभ वास्तु स्थिति।' },
        remedy: {
          en: `Maintain ${ZONE_META[zone].colorHint} accents and good ventilation.`,
          hi: `${ZONE_META[zone].colorHint} रंग व अच्छा वेंटिलेशन बनाए रखें।`,
        },
      });
    } else if (meta.avoid.includes(zone)) {
      totalPoints += 35;
      reports.push({
        zone,
        room,
        status: 'remedy',
        message: {
          en: `${meta.label.en} creates elemental tension in ${ZONE_META[zone].label.en} (${ZONE_META[zone].element.en}).`,
          hi: `${ZONE_META[zone].label.hi} (${ZONE_META[zone].element.hi}) में ${meta.label.hi} तत्व असंतुलन बनाता है।`,
        },
        remedy: getNoDemoRemedy(zone, room),
      });
    } else {
      totalPoints += 72;
      reports.push({
        zone,
        room,
        status: 'neutral',
        message: { en: 'Acceptable placement with light balancing.', hi: 'सामान्य स्थिति — हल्के संतुलन से बेहतर होगी।' },
        remedy: {
          en: `Use balanced lighting and ${ZONE_META[zone].colorHint} tones.`,
          hi: `संतुलित प्रकाश और ${ZONE_META[zone].colorHint} रंग उपयोग करें।`,
        },
      });
    }
  }

  const score = assignedCount > 0 ? Math.round(totalPoints / assignedCount) : 0;
  let summary: BiText;
  if (score >= 85) summary = { en: 'Harmonious Vastu layout — strong elemental flow.', hi: 'अत्यंत संतुलित वास्तु — उत्तम तत्व प्रवाह।' };
  else if (score >= 65) summary = { en: 'Balanced overall — a few renter-friendly tweaks will uplift energy.', hi: 'सामान्यतः संतुलित — कुछ बिना-तोड़फोड़ उपाय ऊर्जा बढ़ाएंगे।' };
  else summary = { en: 'Several zones need elemental balancing (no demolition needed!).', hi: 'कई क्षेत्रों में तत्व संतुलन की आवश्यकता (बिना तोड़फोड़ संभव!)।' };

  return { score, reports, summary };
}

function getNoDemoRemedy(zone: VastuZone, room: RoomType): BiText {
  if (room === 'bathroom' && zone === 'NE') {
    return {
      en: 'Keep door closed, keep dry & airy, place a bowl of sea salt (replace weekly), use soft cream/light blue tiles/mat.',
      hi: 'दरवाज़ा बंद व स्थान सूखा रखें, समुद्री नमक की कटोरी रखें (साप्ताहिक बदलें), हल्का क्रीम/नीला रंग उपयोग करें।',
    };
  }
  if (room === 'kitchen' && (zone === 'NE' || zone === 'SW')) {
    return {
      en: 'Place a light yellow/green mat under gas stove, keep stove clean, ensure proper exhaust, avoid dark black countertops.',
      hi: 'गैस चूल्हे के नीचे हल्का पीला/हरा मैट रखें, अच्छा एग्जॉस्ट रखें और गहरे काले रंग से बचें।',
    };
  }
  if (room === 'entrance' && (zone === 'SW' || zone === 'S')) {
    return {
      en: 'Keep entrance well-lit, place warm earthy doormat, ensure door swings smoothly without creaking.',
      hi: 'प्रवेश द्वार उज्जवल रखें, मिट्टी/सुनहरे रंग का पायदान रखें और दरवाज़ा सुचारू रूप से खोलें।',
    };
  }
  if (room === 'master_bed' && zone === 'NE') {
    return {
      en: 'Sleep with head pointing South or East, keep bed minimal without heavy storage underneath, use soothing cream shades.',
      hi: 'सिर दक्षिण या पूर्व की ओर रखकर सोएँ, बेड के नीचे भारी सामान न रखें और शांत क्रीम रंग अपनाएँ।',
    };
  }
  return {
    en: `No-demolition balance: keep ${ZONE_META[zone].label.en} clutter-free, well-lit, and decorate with ${ZONE_META[zone].colorHint} colors.`,
    hi: `बिना-तोड़फोड़ उपाय: ${ZONE_META[zone].label.hi} को अव्यवस्था-मुक्त, प्रकाशित रखें और ${ZONE_META[zone].colorHint} रंग उपयोग करें।`,
  };
}
