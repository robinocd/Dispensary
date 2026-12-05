import { MEDICINES } from './medicines';
import { Medicine } from '../types';

export interface PharmacistFollowUp {
  prompt: string;
  medicine: Medicine;
}

export interface PharmacistReply {
  text: string;
  dispenseItems: Medicine[];
  followUp?: PharmacistFollowUp;
}

const byId = (id: string): Medicine => {
  const found = MEDICINES.find((m) => m.id === id);
  if (!found) throw new Error(`Unknown medicine id: ${id}`);
  return found;
};

const DOSAGE_GUIDANCE: Record<string, string> = {
  'paracetamol-500':
    'Take 1–2 caplets (500–1000 mg) every 4–6 hours as needed, up to 8 caplets in 24 hours. It is gentle on the stomach and can be taken with or without food.',
  'ibuprofen-400':
    'Take 1 tablet (400 mg) every 6–8 hours with food or water to protect your stomach, max 3 tablets in 24 hours. Avoid taking on an empty stomach if you are prone to acidity.',
  'cetirizine-10':
    'Take 1 tablet (10 mg) once daily, morning or evening, with water. It is second-generation and non-drowsy for most people.',
  'omeprazole-20':
    'Swallow 1 capsule (20 mg) whole 30–60 minutes before breakfast once daily. Do not crush or chew the delayed-release capsule.',
  'dextro-calm-syrup':
    'Measure 10 mL (30 mg) every 6–8 hours for persistent dry cough, up to 4 doses per day. Shake gently before pouring.',
  'vitamin-d3-2000':
    'Take 1 softgel (2000 IU) once daily, ideally with a meal. Because it is suspended in MCT oil, absorption is already optimized.',
  'magnesium-pure':
    'Take 1–2 capsules (200–400 mg) 45 minutes before bed with water. Magnesium glycinate is well tolerated and supports calm sleep without morning grogginess.',
  'zinc-complex':
    'Take 1 capsule (25 mg with balanced trace copper) daily with a meal to avoid mild stomach sensitivity.',
  'electrolyte-salts':
    'Dissolve 1 citrus sachet in 250–300 mL of cool water and sip slowly after exercise, travel, or fever.',
  'hydrocolloid-strips':
    'Clean and dry the skin first, then apply a sterile dressing directly over the cut or blister. Leave it in place for 2–4 days until edges lift naturally.',
  'antiseptic-mist':
    'Hold 5–10 cm from the minor cut or scrape and spray 2–3 times. It is alcohol-free and sting-free—allow it to air-dry before dressing.',
  'saline-nasal-mist':
    'Spray 1–2 gentle mists into each nostril up to 4–6 times daily as needed to clear congestion and hydrate dry nasal passages.',
};

const RX_ONLY_TERMS = [
  'amoxicillin',
  'antibiotic',
  'antibiotics',
  'azithromycin',
  'penicillin',
  'ciprofloxacin',
  'doxycycline',
  'augmentin',
  'adderall',
  'xanax',
  'valium',
  'codeine',
  'tramadol',
  'oxycodone',
  'morphine',
  'prednisone',
  'steroid',
  'inhaler',
  'albuterol',
  'metformin',
  'insulin',
  'ozempic',
  'statin',
  'atorvastatin',
  'lisinopril',
  'prescription',
];

function uniqueMedicines(list: Medicine[]): Medicine[] {
  const seen = new Set<string>();
  return list.filter((m) => {
    if (seen.has(m.id)) return false;
    seen.add(m.id);
    return true;
  });
}

export const STARTER_PROMPTS = [
  'Headache & fever',
  'Trouble sleeping',
  'Recommend daily vitamins',
];

/**
 * Smart offline clinical consultation engine for Dispensary 01.
 * Handles multi-symptom requests, dosage queries, product comparisons,
 * out-of-stock / prescription-only queries, and contextual follow-ups.
 */
export function getPharmacistResponse(rawInput: string): PharmacistReply {
  const q = rawInput.toLowerCase().trim();

  // 1. Greetings / polite openers
  if (/^(hi|hello|hey|good morning|good afternoon|good evening|thanks|thank you)[!. ]*$/.test(q)) {
    if (q.startsWith('thank')) {
      return {
        text: "You're very welcome. Let me know if you'd like anything else dispensed to the tray, or tap Checkout whenever you're ready.",
        dispenseItems: [],
      };
    }
    return {
      text: 'Welcome to Dispensary 01. Tell me what symptoms you are experiencing, ask about dosage, or let me know if you need an OTC recommendation.',
      dispenseItems: [],
    };
  }

  // 2. Prescription-only / antibiotic requests
  const matchedRx = RX_ONLY_TERMS.find((term) => q.includes(term));
  if (matchedRx) {
    const label = matchedRx === 'prescription' ? 'prescription-only medications' : matchedRx.charAt(0).toUpperCase() + matchedRx.slice(1);
    const supportive = q.includes('throat') || q.includes('cough')
      ? [byId('dextro-calm-syrup'), byId('paracetamol-500')]
      : q.includes('cut') || q.includes('wound') || q.includes('infection')
        ? [byId('antiseptic-mist'), byId('hydrocolloid-strips')]
        : [byId('paracetamol-500'), byId('zinc-complex')];

    return {
      text: `${label} require a valid physician prescription and aren't dispensed over the counter here. For immediate OTC symptom relief while you consult a doctor, I can prepare our closest in-stock support formulations.`,
      dispenseItems: supportive,
    };
  }

  // 3. Explicit out-of-stock OTC brands / unlisted ingredients with smart in-stock substitutions
  if (q.includes('aspirin') || q.includes('bayer')) {
    return {
      text: "We don't stock Aspirin on our OTC shelf. For anti-inflammatory pain relief I recommend Ibuprofen 400, or Paracetamol 500 if you prefer an option that is gentler on the stomach.",
      dispenseItems: [byId('ibuprofen-400'), byId('paracetamol-500')],
      followUp: {
        prompt: 'Want me to add Omeprazole 20 alongside for stomach protection?',
        medicine: byId('omeprazole-20'),
      },
    };
  }

  if (q.includes('melatonin')) {
    return {
      text: "We don't carry standalone Melatonin, as many guests prefer avoiding morning grogginess. Our Magnesium Pure (chelated glycinate 400 mg) is our most popular non-habit-forming formulation for deep evening calm.",
      dispenseItems: [byId('magnesium-pure')],
    };
  }

  if (q.includes('vitamin c') || q.includes('multivitamin') || q.includes('emergen')) {
    return {
      text: "We don't stock standalone Vitamin C or generic multivitamins. For daily immune defense and energy, we pair Zinc Complex (with trace copper) and Vitamin D3 2000 in organic MCT oil.",
      dispenseItems: [byId('vitamin-d3-2000'), byId('zinc-complex')],
    };
  }

  if (q.includes('benadryl') || q.includes('claritin') || q.includes('zyrtec') || q.includes('allegra')) {
    return {
      text: "We don't carry that specific brand, though our Cetirizine 10 delivers crisp 24-hour second-generation antihistamine relief without the drowsiness associated with older formulas.",
      dispenseItems: [byId('cetirizine-10')],
      followUp: {
        prompt: 'Add Saline Nasal Mist to soothe dry or congested sinuses?',
        medicine: byId('saline-nasal-mist'),
      },
    };
  }

  if (q.includes('tylenol') || q.includes('panadol')) {
    return {
      text: 'Our house equivalent is Paracetamol 500 (pure Acetaminophen 500 mg film-coated caplets) for gentle, rapid fever and headache relief.',
      dispenseItems: [byId('paracetamol-500')],
    };
  }

  if (q.includes('advil') || q.includes('motrin') || q.includes('nurofen')) {
    return {
      text: 'Our equivalent is Ibuprofen 400 (fast-acting Ibuprofen Lysine) for targeted inflammatory relief, migraines, and muscular strain.',
      dispenseItems: [byId('ibuprofen-400')],
      followUp: {
        prompt: 'Want me to add Omeprazole 20 alongside for stomach protection?',
        medicine: byId('omeprazole-20'),
      },
    };
  }

  if (q.includes('tums') || q.includes('pepto') || q.includes('gaviscon') || q.includes('prilosec')) {
    return {
      text: "We don't stock chewable antacids under that brand, but our Omeprazole 20 delayed-release capsules provide sustained 24-hour protection against acid reflux and nocturnal heartburn.",
      dispenseItems: [byId('omeprazole-20')],
    };
  }

  if (q.includes('band-aid') || q.includes('bandaid') || q.includes('neosporin') || q.includes('ointment')) {
    return {
      text: 'Instead of heavy ointments, we stock a cleaner two-step protocol: sting-free Antiseptic Mist (Chlorhexidine 0.2%) followed by breathable waterproof Hydrocolloid Strips.',
      dispenseItems: [byId('antiseptic-mist'), byId('hydrocolloid-strips')],
    };
  }

  // 4. Direct product comparison queries (e.g., Paracetamol vs Ibuprofen)
  if (
    (q.includes('vs') || q.includes('versus') || q.includes('compare') || q.includes('difference')) &&
    (q.includes('paracetamol') || q.includes('ibuprofen'))
  ) {
    return {
      text: 'Paracetamol 500 is ideal for fever, tension headaches, and sensitive stomachs. Ibuprofen 400 adds anti-inflammatory action for migraines, muscle strain, or swelling—best taken with food.',
      dispenseItems: [byId('paracetamol-500'), byId('ibuprofen-400')],
    };
  }

  // 5. Dosage / "How do I take [medicine]?" queries
  const asksDosage = /(how|take|dosage|dose|many|often|when|empty stomach|with food|safe|use)/.test(q);
  const mentionedMeds = MEDICINES.filter(
    (m) =>
      q.includes(m.name.toLowerCase()) ||
      q.includes(m.name.toLowerCase().split(' ')[0]) ||
      q.includes(m.genericName.toLowerCase().split(' ')[0])
  );
  if (asksDosage && mentionedMeds.length > 0) {
    const primary = mentionedMeds[0];
    return {
      text: `${primary.name} (${primary.dosage.replace(/•/g, '·')}): ${DOSAGE_GUIDANCE[primary.id]}`,
      dispenseItems: [primary],
    };
  }

  // 6. Multi-symptom clinical intelligence
  const hasAcidity = /(acid|acidity|reflux|heartburn|stomach|indigestion|gastric)/.test(q);
  const hasHeadacheOrFever = /(headache|fever|temperature|ache|flu)/.test(q);
  const hasMigraineOrInflam = /(migraine|muscle|strain|back|cramps|sore|swelling|inflammation|pain)/.test(q);
  const hasColdOrNose = /(cold|blocked|congestion|stuffy|sinus|nose|nasal|runny)/.test(q);
  const hasCough = /(cough|throat|chest)/.test(q);
  const hasAllergy = /(allergy|allergies|sneez|hayfever|pollen|itch|hives)/.test(q);
  const hasSleepOrStress = /(sleep|insomnia|stress|anxi|restless|calm|wake)/.test(q);
  const hasVitaminsOrImmunity = /(vitamin|daily|immun|fatigue|tired|energy|defense|supplement)/.test(q);
  const hasDehydration = /(dehydrat|hangover|electrolyte|sports|dizzy|hydration)/.test(q);
  const hasWound = /(cut|blister|wound|scrape|burn|abrasion|bleed|first aid)/.test(q);

  // Special clinical pairing: headache/pain + acidity -> explicitly choose Paracetamol (stomach-safe) + Omeprazole!
  if (hasAcidity && (hasHeadacheOrFever || hasMigraineOrInflam)) {
    return {
      text: 'Because you are experiencing acidity, I recommend Paracetamol 500 instead of Ibuprofen so it stays gentle on your stomach, paired with Omeprazole 20 to calm reflux.',
      dispenseItems: [byId('paracetamol-500'), byId('omeprazole-20')],
    };
  }

  const picks: Medicine[] = [];
  const reasons: string[] = [];
  let followUp: PharmacistFollowUp | undefined;

  if (hasHeadacheOrFever) {
    picks.push(byId('paracetamol-500'));
    reasons.push('Paracetamol 500 for fast fever and headache relief');
    if (!hasDehydration && !hasColdOrNose) {
      followUp = {
        prompt: 'Add Electrolyte Salts to stay hydrated while recovering?',
        medicine: byId('electrolyte-salts'),
      };
    }
  } else if (hasMigraineOrInflam) {
    picks.push(byId('ibuprofen-400'));
    reasons.push('Ibuprofen 400 for targeted anti-inflammatory relief');
    if (!hasAcidity) {
      followUp = {
        prompt: 'Want me to add Omeprazole 20 alongside for stomach protection?',
        medicine: byId('omeprazole-20'),
      };
    }
  }

  if (hasColdOrNose) {
    picks.push(byId('saline-nasal-mist'));
    reasons.push('Saline Nasal Mist to gently clear nasal congestion');
    if (!hasHeadacheOrFever && !hasCough) {
      picks.push(byId('paracetamol-500'));
    }
  }

  if (hasCough) {
    picks.push(byId('dextro-calm-syrup'));
    reasons.push('Dextro-Calm Syrup to quiet persistent dry cough without heavy drowsiness');
  }

  if (hasAllergy) {
    picks.push(byId('cetirizine-10'));
    reasons.push('Cetirizine 10 for 24-hour non-drowsy allergen clarity');
    if (!hasColdOrNose) {
      followUp = {
        prompt: 'Add Saline Nasal Mist to rinse pollen from nasal passages?',
        medicine: byId('saline-nasal-mist'),
      };
    }
  }

  if (hasAcidity) {
    picks.push(byId('omeprazole-20'));
    reasons.push('Omeprazole 20 delayed-release capsules for sustained acid control');
  }

  if (hasSleepOrStress) {
    picks.push(byId('magnesium-pure'));
    reasons.push('Magnesium Pure (glycinate 400 mg) to relax the nervous system before bed');
  }

  if (hasVitaminsOrImmunity) {
    picks.push(byId('vitamin-d3-2000'), byId('zinc-complex'));
    reasons.push('Vitamin D3 2000 in organic MCT oil paired with Zinc Complex for daily immune and mood resilience');
  }

  if (hasDehydration) {
    picks.push(byId('electrolyte-salts'));
    reasons.push('Electrolyte Salts for clinical-ratio cellular rehydration');
  }

  if (hasWound) {
    picks.push(byId('antiseptic-mist'), byId('hydrocolloid-strips'));
    reasons.push('sting-free Antiseptic Mist to cleanse and waterproof Hydrocolloid Strips to seal and heal');
  }

  const uniquePicks = uniqueMedicines(picks).slice(0, 3);
  if (uniquePicks.length > 0) {
    const joined =
      reasons.length === 1
        ? `For that, I recommend ${reasons[0]}.`
        : `I suggest pairing ${reasons.slice(0, 2).join(' with ')}.`;
    return {
      text: `${joined} Tap below and I'll place it straight onto the counter tray for you.`,
      dispenseItems: uniquePicks,
      followUp,
    };
  }

  // 7. Direct mention of an in-stock product without dosage keyword
  if (mentionedMeds.length > 0) {
    const m = mentionedMeds[0];
    return {
      text: `We have ${m.name} (${m.genericName}, ${m.dosage.replace(/•/g, '·')}) in stock at $${m.price.toFixed(2)}. ${m.description}`,
      dispenseItems: [m],
    };
  }

  // 8. Fallback for unrecognized / out-of-stock item query
  return {
    text: "That specific item isn't in our current 12-formulation OTC dispensary. If you tell me the symptom you're treating—such as pain, sleep, allergy, digestion, or daily immunity—I can dispense our closest in-stock match.",
    dispenseItems: [byId('paracetamol-500'), byId('vitamin-d3-2000')],
  };
}
