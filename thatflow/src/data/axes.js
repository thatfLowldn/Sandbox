// The three orthogonal onboarding axes. 4 × 4 × 4 = 64 personas.

export const COGNITIVE = {
  A: {
    id: 'A',
    key: 'visionary',
    label: 'Visionary',
    short: 'big picture',
    prompt: 'Show me where this ends up.',
    blurb: 'Outcomes first. Details once the direction feels right.',
  },
  B: {
    id: 'B',
    key: 'analytical',
    label: 'Analytical',
    short: 'data & specs',
    prompt: 'Show me the numbers.',
    blurb: 'Benchmarks, architecture and ROI before anything else.',
  },
  C: {
    id: 'C',
    key: 'builder',
    label: 'Builder',
    short: 'step by step',
    prompt: 'Show me how I start on Monday.',
    blurb: 'Checklists, first steps and working examples.',
  },
  D: {
    id: 'D',
    key: 'explorer',
    label: 'Explorer',
    short: 'systems & connections',
    prompt: 'Show me how the pieces connect.',
    blurb: 'Maps, modules and what you could build with them.',
  },
};

export const SKINS = {
  1: {
    id: '1',
    key: 'editorial',
    label: 'Editorial Print',
    blurb: 'Warm paper, ink and a serif you could read for an hour.',
    swatch: ['#FAF7F2', '#1C1917', '#9A3412'],
  },
  2: {
    id: '2',
    key: 'minimal',
    label: 'Modern Minimalist',
    blurb: 'White space, clean sans, hairline cards. Nothing extra.',
    swatch: ['#FFFFFF', '#0F172A', '#4F46E5'],
  },
  3: {
    id: '3',
    key: 'retro',
    label: 'Tactile Retro-OS',
    blurb: 'Studio gray windows, bevels and monospace labels.',
    swatch: ['#E5E7EB', '#111827', '#1D4ED8'],
  },
  4: {
    id: '4',
    key: 'spatial',
    label: 'Expressive Dark Spatial',
    blurb: 'Obsidian, glass and a glow of indigo and cyan.',
    swatch: ['#090D16', '#E2E8F0', '#06B6D4'],
  },
};

export const LAYOUTS = {
  X: {
    id: 'X',
    key: 'sprint',
    label: 'Quick Sprint',
    short: 'TL;DR',
    blurb: 'One screen, key stats pinned, everything else folded away.',
  },
  Y: {
    id: 'Y',
    key: 'study',
    label: 'Deep Study',
    short: 'wiki',
    blurb: 'Two columns, a sticky contents list and the full detail.',
  },
  Z: {
    id: 'Z',
    key: 'decision',
    label: 'Guided Decision',
    short: 'compare',
    blurb: 'Side-by-side options, a fit calculator and clear next steps.',
  },
  W: {
    id: 'W',
    key: 'feed',
    label: 'Interactive Feed',
    short: 'cards',
    blurb: 'A bento grid of bite-sized cards you can filter and poke.',
  },
};

export const COGNITIVE_IDS = Object.keys(COGNITIVE);
export const SKIN_IDS = Object.keys(SKINS);
export const LAYOUT_IDS = Object.keys(LAYOUTS);

export const ALL_CODES = COGNITIVE_IDS.flatMap((c) =>
  SKIN_IDS.flatMap((s) => LAYOUT_IDS.map((l) => `${c}${s}${l}`)),
);

export function parseCode(code) {
  const m = /^([ABCD])([1234])([XYZW])$/.exec(String(code || '').toUpperCase());
  if (!m) return null;
  return { cognitive: m[1], skin: m[2], layout: m[3] };
}

export function randomCode() {
  return ALL_CODES[Math.floor(Math.random() * ALL_CODES.length)];
}

export const ONBOARDING_QUESTIONS = [
  {
    axis: 'cognitive',
    eyebrow: 'question 1 of 3',
    title: 'when you size up something new, what do you reach for first?',
    options: COGNITIVE_IDS.map((id) => ({
      id,
      label: COGNITIVE[id].label,
      hint: COGNITIVE[id].prompt,
      detail: COGNITIVE[id].blurb,
    })),
  },
  {
    axis: 'skin',
    eyebrow: 'question 2 of 3',
    title: 'which room would you rather read in?',
    options: SKIN_IDS.map((id) => ({
      id,
      label: SKINS[id].label,
      hint: SKINS[id].blurb,
      swatch: SKINS[id].swatch,
    })),
  },
  {
    axis: 'layout',
    eyebrow: 'question 3 of 3',
    title: 'how much time have you got right now?',
    options: LAYOUT_IDS.map((id) => ({
      id,
      label: LAYOUTS[id].label,
      hint: LAYOUTS[id].blurb,
    })),
  },
];
