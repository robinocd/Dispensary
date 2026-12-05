import { Medicine, ShelfBayId, ZoneId } from '../types';

export interface ZoneMeta {
  id: ZoneId;
  code: string;
  label: string;
  shortLabel: string;
  subtitle: string;
}

export const ZONES: ZoneMeta[] = [
  {
    id: 'counter',
    code: '00',
    label: 'Counter',
    shortLabel: 'Counter',
    subtitle: 'Reception & Consultation',
  },
  {
    id: 'relief',
    code: '01',
    label: 'Shelf 01: Relief',
    shortLabel: 'Relief',
    subtitle: 'Analgesics & Allergy',
  },
  {
    id: 'daily',
    code: '02',
    label: 'Shelf 02: Daily',
    shortLabel: 'Daily',
    subtitle: 'Vitamins & Recovery',
  },
  {
    id: 'firstaid',
    code: '03',
    label: 'Shelf 03: First Aid',
    shortLabel: 'First Aid',
    subtitle: 'Care & Hydration',
  },
];

export const BAY_META: Record<
  ShelfBayId,
  { code: string; title: string; subtitle: string; accentColor: string }
> = {
  relief: {
    code: '01',
    title: 'RELIEF',
    subtitle: 'Pain, Fever & Allergy',
    accentColor: '#C85A3F', // Terracotta / Vermilion
  },
  daily: {
    code: '02',
    title: 'DAILY CARE',
    subtitle: 'Vitamins & Botanicals',
    accentColor: '#1E4335', // Apothecary Forest Green
  },
  firstaid: {
    code: '03',
    title: 'FIRST AID',
    subtitle: 'Wound & Nasal Care',
    accentColor: '#2E5A88', // Clinical Cobalt Blue
  },
};

export const QUICK_SYMPTOM_CHIPS = [
  'Fever & headache',
  'Dry cough & congestion',
  'Allergy & sneezing',
  'Sleep & stress',
  'Daily immunity',
  'Minor cut & blister',
  'Acid reflux',
  'Dehydration',
];

/**
 * Editorial Apothecary Color-Coded Packaging System:
 * - 01 RELIEF: Warm cream with bold Terracotta (#C85A3F) & Warm Rust (#9E4234) bands
 * - 02 DAILY CARE: Deep Apothecary Forest Green (#1E4335), Honey Ochre (#D4943A) & Sage (#5E7F6B)
 * - 03 FIRST AID: Clinical Cobalt / Slate Blue (#2E5A88) & Soft Eucalyptus Teal (#3D7A74)
 */
export const MEDICINES: Medicine[] = [
  // BAY 01 — RELIEF (Terracotta / Vermilion & Warm Rust)
  {
    id: 'paracetamol-500',
    sku: 'D01-RLF-01',
    name: 'Paracetamol 500',
    genericName: 'Acetaminophen',
    dosage: '500 mg • 24 Caplets',
    form: 'Film-Coated Caplets',
    bay: 'relief',
    shelfRow: 0,
    shelfSlot: 0,
    price: 4.5,
    keywords: ['fever', 'headache', 'pain', 'ache', 'aches', 'flu', 'cold', 'temperature', 'paracetamol', 'acetaminophen'],
    indicationSummary: 'Fever, headache, aches',
    description: 'Gentle rapid-release antipyretic and analgesic formulated for fever reduction and tension headaches.',
    dimensions: [0.148, 0.192, 0.068],
    palette: {
      base: '#F6F1E7', // Warm apothecary cream
      band: '#C85A3F', // Terracotta / Vermilion
      accent: '#A3432D',
      text: '#1F1B18',
      muted: '#6D6257',
    },
    cardTheme: {
      bg: '#9E3B2E',
      bezel: '#B84D3E',
      text: '#FAF7F2',
      mode: 'dark',
      foilTone: 'gold',
      strengthShort: '500 MG',
    },
  },
  {
    id: 'ibuprofen-400',
    sku: 'D01-RLF-02',
    name: 'Ibuprofen 400',
    genericName: 'Ibuprofen Lysine',
    dosage: '400 mg • 20 Tablets',
    form: 'Rapid Tablets',
    bay: 'relief',
    shelfRow: 0,
    shelfSlot: 1,
    price: 5.8,
    keywords: ['pain', 'inflammation', 'headache', 'migraine', 'muscle', 'back', 'cramps', 'fever', 'ibuprofen', 'sore'],
    indicationSummary: 'Migraine, strain, inflammation',
    description: 'Targeted anti-inflammatory relief for migraines, muscular strain, and acute inflammatory discomfort.',
    dimensions: [0.165, 0.148, 0.065],
    palette: {
      base: '#F4EEE4',
      band: '#9E4234', // Warm Rust
      accent: '#C85A3F',
      text: '#1F1B18',
      muted: '#6C5E56',
    },
    cardTheme: {
      bg: '#8F2D27',
      bezel: '#A83F38',
      text: '#FAF7F2',
      mode: 'dark',
      foilTone: 'gold',
      strengthShort: '400 MG',
    },
  },
  {
    id: 'cetirizine-10',
    sku: 'D01-RLF-03',
    name: 'Cetirizine 10',
    genericName: 'Cetirizine HCl',
    dosage: '10 mg • 30 Tablets',
    form: '24H Non-Drowsy',
    bay: 'relief',
    shelfRow: 1,
    shelfSlot: 0,
    price: 7.2,
    keywords: ['allergy', 'allergies', 'sneezing', 'hayfever', 'itch', 'itchy', 'hives', 'sinus', 'pollen', 'antihistamine', 'cetirizine'],
    indicationSummary: 'Allergy, sneezing, sinus',
    description: 'Once-daily second-generation antihistamine providing 24-hour clarity against seasonal allergens.',
    dimensions: [0.138, 0.178, 0.062],
    palette: {
      base: '#C85A3F', // Bold full-bleed Terracotta box with cream band
      band: '#F5EFE5',
      accent: '#E2A38D',
      text: '#FAF6F0',
      muted: '#F0D5CB',
    },
    cardTheme: {
      bg: '#A94531',
      bezel: '#C25943',
      text: '#FAF7F2',
      mode: 'dark',
      foilTone: 'gold',
      strengthShort: '10 MG',
    },
  },
  {
    id: 'omeprazole-20',
    sku: 'D01-RLF-04',
    name: 'Omeprazole 20',
    genericName: 'Omeprazole Delayed',
    dosage: '20 mg • 14 Capsules',
    form: 'Delayed-Release',
    bay: 'relief',
    shelfRow: 1,
    shelfSlot: 1,
    price: 9.4,
    keywords: ['heartburn', 'acid', 'reflux', 'stomach', 'indigestion', 'gastric', 'nausea', 'omeprazole'],
    indicationSummary: 'Reflux, heartburn, acidity',
    description: 'Delayed-release proton pump inhibitor designed for frequent acid reflux and nocturnal heartburn.',
    dimensions: [0.152, 0.168, 0.072],
    palette: {
      base: '#F5EFE4',
      band: '#B64E38', // Warm Vermilion-Rust
      accent: '#D67B62',
      text: '#1F1B18',
      muted: '#6D6158',
    },
    cardTheme: {
      bg: '#141414',
      bezel: '#242423',
      text: '#F5F3EE',
      mode: 'dark',
      foilTone: 'pearl',
      strengthShort: '20 MG',
    },
  },

  // BAY 02 — DAILY CARE (Forest Green, Honey Ochre & Sage)
  {
    id: 'dextro-calm-syrup',
    sku: 'D01-DLY-05',
    name: 'Dextro-Calm Syrup',
    genericName: 'Dextromethorphan HBr',
    dosage: '15 mg/5mL • 120 mL',
    form: 'Botanical Elixir',
    bay: 'daily',
    shelfRow: 0,
    shelfSlot: 0,
    price: 8.6,
    keywords: ['cough', 'dry cough', 'throat', 'chest', 'cold', 'syrup', 'dextro', 'calm'],
    indicationSummary: 'Dry cough, throat',
    description: 'Soothing antitussive formulation that quiets persistent dry cough without heavy daytime sedation.',
    dimensions: [0.118, 0.235, 0.088],
    palette: {
      base: '#9E4234', // Rich warm rust cough elixir box
      band: '#F5EFE4',
      accent: '#D4943A',
      text: '#FAF6EF',
      muted: '#E8CFC6',
    },
    cardTheme: {
      bg: '#863026',
      bezel: '#A34337',
      text: '#FAF7F2',
      mode: 'dark',
      foilTone: 'gold',
      strengthShort: '120 ML',
    },
  },
  {
    id: 'vitamin-d3-2000',
    sku: 'D01-DLY-06',
    name: 'Vitamin D3 2000',
    genericName: 'Cholecalciferol',
    dosage: '2000 IU • 60 Softgels',
    form: 'MCT Oil Softgels',
    bay: 'daily',
    shelfRow: 0,
    shelfSlot: 1,
    price: 11.0,
    keywords: ['vitamin', 'vitamins', 'immunity', 'immune', 'fatigue', 'tired', 'bone', 'sun', 'mood', 'daily', 'd3'],
    indicationSummary: 'Immunity, mood, fatigue',
    description: 'Cold-pressed cholecalciferol suspended in organic MCT oil for optimal daily immune and mood support.',
    dimensions: [0.13, 0.205, 0.082],
    palette: {
      base: '#F6F1E7',
      band: '#D4943A', // Warm Ochre / Honey Amber
      accent: '#B57A25',
      text: '#1E1B16',
      muted: '#6E6455',
    },
    cardTheme: {
      bg: '#E6B84C',
      bezel: '#F0C968',
      text: '#161411',
      mode: 'light',
      foilTone: 'gold',
      strengthShort: '2000 IU',
    },
  },
  {
    id: 'magnesium-pure',
    sku: 'D01-DLY-07',
    name: 'Magnesium Pure',
    genericName: 'Magnesium Glycinate',
    dosage: '400 mg • 60 Capsules',
    form: 'Chelated Capsules',
    bay: 'daily',
    shelfRow: 1,
    shelfSlot: 0,
    price: 13.5,
    keywords: ['sleep', 'insomnia', 'stress', 'anxiety', 'cramps', 'muscle', 'calm', 'rest', 'magnesium', 'recovery'],
    indicationSummary: 'Sleep, stress, recovery',
    description: 'High-bioavailability chelated magnesium glycinate crafted for evening nervous system restoration and deep sleep.',
    dimensions: [0.136, 0.202, 0.084],
    palette: {
      base: '#1E4335', // Deep Apothecary Forest Green
      band: '#F4EFE5',
      accent: '#82A794',
      text: '#F7F4EC',
      muted: '#B8CEC2',
    },
    cardTheme: {
      bg: '#1D3B2E',
      bezel: '#2B5241',
      text: '#F5F3EE',
      mode: 'dark',
      foilTone: 'pearl',
      strengthShort: '400 MG',
    },
  },
  {
    id: 'zinc-complex',
    sku: 'D01-DLY-08',
    name: 'Zinc Complex',
    genericName: 'Zinc Picolinate + Cu',
    dosage: '25 mg • 60 Capsules',
    form: 'Trace Mineral Blend',
    bay: 'daily',
    shelfRow: 1,
    shelfSlot: 1,
    price: 10.2,
    keywords: ['immunity', 'immune', 'cold', 'zinc', 'recovery', 'skin', 'fatigue', 'vitamin', 'defense', 'daily'],
    indicationSummary: 'Immunity, defense, recovery',
    description: 'Precision-balanced zinc picolinate paired with trace copper to fortify cellular defense and recovery.',
    dimensions: [0.128, 0.195, 0.078],
    palette: {
      base: '#F5F0E6',
      band: '#5E7F6B', // Botanical Sage
      accent: '#1E4335',
      text: '#1C221E',
      muted: '#5D6B62',
    },
    cardTheme: {
      bg: '#3B5848',
      bezel: '#4E705D',
      text: '#F5F3EE',
      mode: 'dark',
      foilTone: 'pearl',
      strengthShort: '25 MG',
    },
  },

  // BAY 03 — FIRST AID (Clinical Cobalt / Slate Blue & Soft Eucalyptus Teal)
  {
    id: 'electrolyte-salts',
    sku: 'D01-AID-09',
    name: 'Electrolyte Salts',
    genericName: 'Oral Rehydration Formula',
    dosage: '10 Sachets • Citrus',
    form: 'Mineral Powder',
    bay: 'firstaid',
    shelfRow: 0,
    shelfSlot: 0,
    price: 6.4,
    keywords: ['dehydration', 'dehydrated', 'hangover', 'fatigue', 'sports', 'water', 'electrolyte', 'electrolytes', 'nausea', 'fever', 'salts'],
    indicationSummary: 'Dehydration, fatigue, balance',
    description: 'Clinical-ratio sodium, potassium, and citrate sachets for rapid cellular rehydration.',
    dimensions: [0.165, 0.162, 0.07],
    palette: {
      base: '#F5F1E8',
      band: '#D4943A', // Warm Honey Citrus Ochre
      accent: '#5E7F6B',
      text: '#1E1D1A',
      muted: '#6A655C',
    },
    cardTheme: {
      bg: '#DFB14B',
      bezel: '#ECC367',
      text: '#161411',
      mode: 'light',
      foilTone: 'gold',
      strengthShort: '10 PACK',
    },
  },
  {
    id: 'hydrocolloid-strips',
    sku: 'D01-AID-10',
    name: 'Hydrocolloid Strips',
    genericName: 'Sterile Moisture Barrier',
    dosage: '18 Assorted Dressings',
    form: 'Ultra-Thin Matte',
    bay: 'firstaid',
    shelfRow: 0,
    shelfSlot: 1,
    price: 8.0,
    keywords: ['cut', 'cuts', 'blister', 'blisters', 'wound', 'scrape', 'burn', 'skin', 'bandage', 'plaster', 'hydrocolloid', 'first aid'],
    indicationSummary: 'Blisters, cuts, scrapes',
    description: 'Breathable waterproof hydrocolloid dressings engineered to accelerate clean epidermal healing.',
    dimensions: [0.155, 0.195, 0.048],
    palette: {
      base: '#F4F0E7',
      band: '#2E5A88', // Clinical Cobalt / Slate Blue
      accent: '#5A85B0',
      text: '#181E26',
      muted: '#5D6875',
    },
    cardTheme: {
      bg: '#CBCBC6',
      bezel: '#DCDCD6',
      text: '#151514',
      mode: 'light',
      foilTone: 'pearl',
      strengthShort: '18 PACK',
    },
  },
  {
    id: 'antiseptic-mist',
    sku: 'D01-AID-11',
    name: 'Antiseptic Mist',
    genericName: 'Chlorhexidine 0.2%',
    dosage: '60 mL • Sting-Free',
    form: 'Fine Atomizer',
    bay: 'firstaid',
    shelfRow: 1,
    shelfSlot: 0,
    price: 7.9,
    keywords: ['cut', 'cuts', 'wound', 'clean', 'infection', 'scrape', 'disinfect', 'antiseptic', 'spray', 'mist', 'first aid'],
    indicationSummary: 'Abrasions, cuts, cleansing',
    description: 'Alcohol-free micro-mist antiseptic spray for gentle, thorough cleansing of minor abrasions.',
    dimensions: [0.108, 0.225, 0.072],
    palette: {
      base: '#3D7A74', // Soft Eucalyptus Teal
      band: '#F5F0E6',
      accent: '#91BEB9',
      text: '#F7F5EF',
      muted: '#C8DFDC',
    },
    cardTheme: {
      bg: '#2A5954',
      bezel: '#3B726C',
      text: '#F5F3EE',
      mode: 'dark',
      foilTone: 'pearl',
      strengthShort: '60 ML',
    },
  },
  {
    id: 'saline-nasal-mist',
    sku: 'D01-AID-12',
    name: 'Saline Nasal Mist',
    genericName: 'Isotonic Sea Water 0.9%',
    dosage: '50 mL • Micro-Spray',
    form: 'Isotonic Spray',
    bay: 'firstaid',
    shelfRow: 1,
    shelfSlot: 1,
    price: 6.8,
    keywords: ['congestion', 'blocked', 'nose', 'sinus', 'cold', 'allergy', 'dry nose', 'nasal', 'saline', 'spray', 'mist', 'sneezing'],
    indicationSummary: 'Congestion, sinus, dryness',
    description: 'Sterile micro-diffused isotonic sea water mist to clear nasal passages and hydrate dry sinuses.',
    dimensions: [0.108, 0.22, 0.072],
    palette: {
      base: '#2E5A88', // Clinical Cobalt Blue
      band: '#F5F1E8',
      accent: '#8CB0D4',
      text: '#F7F6F2',
      muted: '#C4D6E8',
    },
    cardTheme: {
      bg: '#26486B',
      bezel: '#355E88',
      text: '#F5F3EE',
      mode: 'dark',
      foilTone: 'pearl',
      strengthShort: '50 ML',
    },
  },
];

/**
 * Matches user-entered symptoms or product names to up to 4 most relevant OTC medicines.
 */
export function matchMedicinesFromNote(note: string): Medicine[] {
  const cleaned = note.toLowerCase().trim();
  if (!cleaned) return [];

  const tokens = cleaned
    .split(/[\s,;.+/&]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  const scored = MEDICINES.map((med) => {
    let score = 0;
    const nameLower = med.name.toLowerCase();
    const genericLower = med.genericName.toLowerCase();

    if (cleaned.includes(nameLower)) score += 12;
    if (cleaned.includes(genericLower)) score += 10;

    for (const kw of med.keywords) {
      if (cleaned.includes(kw)) {
        score += kw.includes(' ') ? 7 : 5;
      } else {
        for (const token of tokens) {
          if (kw.startsWith(token) && token.length >= 3) {
            score += 3;
          } else if (nameLower.includes(token) && token.length >= 3) {
            score += 4;
          }
        }
      }
    }

    return { med, score };
  });

  const matched = scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((s) => s.med);

  if (matched.length === 0) {
    return [MEDICINES[0], MEDICINES[5], MEDICINES[8]];
  }

  return matched;
}
