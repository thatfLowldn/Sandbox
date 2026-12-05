// Deterministic 64-state persona map. Built once at module load, so switching personas is a lookup.
import { ALL_CODES, COGNITIVE, LAYOUTS, SKINS, parseCode } from './axes.js';
import { HERO_COPY, archetypeName, archetypeTagline } from './copy.js';
import { CONTRAST_OVERLAYS, DENSITY_STEPS, DENSITY_TOKENS, SKIN_TOKENS } from './skins.js';

export const SECTION_IDS = ['stats', 'offerings', 'method', 'telemetry', 'fit', 'pricing', 'faq', 'cta'];

const LAYOUT_BASE_ORDER = {
  X: ['stats', 'offerings', 'pricing', 'method', 'telemetry', 'faq', 'cta'],
  Y: ['offerings', 'method', 'telemetry', 'fit', 'pricing', 'faq', 'cta'],
  Z: ['fit', 'pricing', 'offerings', 'method', 'telemetry', 'faq', 'cta'],
  W: ['offerings', 'telemetry', 'method', 'stats', 'pricing', 'fit', 'faq', 'cta'],
};

// Which sections each cognitive style wants to see sooner.
const COGNITIVE_PRIORITY = {
  A: ['method'],
  B: ['telemetry', 'method'],
  C: ['method', 'pricing'],
  D: ['method', 'telemetry'],
};

const LAYOUT_DENSITY = { X: 'compact', Y: 'airy', Z: 'regular', W: 'regular' };

function promote(order, wanted, slot) {
  const rest = order.filter((id) => !wanted.includes(id));
  const present = wanted.filter((id) => order.includes(id));
  return [...rest.slice(0, slot), ...present, ...rest.slice(slot)];
}

function buildSectionOrder(cognitive, layout) {
  const base = LAYOUT_BASE_ORDER[layout];
  // Sprint and Decision keep their lead section (stats / fit) in first place.
  const slot = layout === 'X' || layout === 'Z' ? 1 : 0;
  return promote(base, COGNITIVE_PRIORITY[cognitive], slot);
}

function buildPersona(code) {
  const { cognitive, skin, layout } = parseCode(code);
  const skinTokens = SKIN_TOKENS[skin];
  const accent = skinTokens.accents[cognitive];
  return {
    code,
    archetype: archetypeName(cognitive, skin, layout),
    tagline: archetypeTagline(cognitive, skin, layout),
    axes: {
      cognitive: { id: cognitive, label: COGNITIVE[cognitive].label },
      skin: { id: skin, label: SKINS[skin].label },
      layout: { id: layout, label: LAYOUTS[layout].label },
    },
    hero: HERO_COPY[cognitive][layout],
    tokens: {
      skin: skinTokens.key,
      layout: LAYOUTS[layout].key,
      density: LAYOUT_DENSITY[layout],
      accentColor: accent.accent,
      accentName: accent.name,
      fontPair: skinTokens.fontPair,
      borderStyle: skinTokens.borderStyle,
      sectionOrder: buildSectionOrder(cognitive, layout),
    },
  };
}

export const PERSONA_MATRIX = Object.freeze(
  Object.fromEntries(ALL_CODES.map((code) => [code, Object.freeze(buildPersona(code))])),
);

export const DEFAULT_MUTATIONS = Object.freeze({
  density: null,
  fontScale: 1,
  contrast: 'normal',
  emphasis: null,
  motion: 'full',
});

export function shiftDensity(current, delta) {
  const i = DENSITY_STEPS.indexOf(current);
  return DENSITY_STEPS[Math.max(0, Math.min(DENSITY_STEPS.length - 1, i + delta))];
}

// Merge a persona with live mutations into the profile the UI renders, including its CSS variables.
export function composeProfile(code, mutations = DEFAULT_MUTATIONS) {
  const persona = PERSONA_MATRIX[code] ?? PERSONA_MATRIX.A2X;
  const { cognitive, skin } = parseCode(persona.code);
  const skinTokens = SKIN_TOKENS[skin];
  const accent = skinTokens.accents[cognitive];
  const density = mutations.density ?? persona.tokens.density;
  const fontScale = Math.max(0.85, Math.min(1.3, Number(mutations.fontScale) || 1));
  const contrast = CONTRAST_OVERLAYS[mutations.contrast] ? mutations.contrast : 'normal';

  let sectionOrder = persona.tokens.sectionOrder;
  if (mutations.emphasis && sectionOrder.includes(mutations.emphasis)) {
    sectionOrder = [mutations.emphasis, ...sectionOrder.filter((id) => id !== mutations.emphasis)];
  }

  const cssVars = {
    ...skinTokens.base,
    ...DENSITY_TOKENS[density],
    ...(CONTRAST_OVERLAYS[contrast][skin] ?? {}),
    '--accent': accent.accent,
    '--accent-2': accent.accent2,
    '--accent-contrast': accent.contrast,
    '--font-scale': String(fontScale),
    '--transition-speed': mutations.motion === 'reduced' ? '0ms' : '500ms',
  };

  return {
    ...persona,
    tokens: { ...persona.tokens, density, sectionOrder },
    mutations: { ...mutations, density, fontScale, contrast },
    cssVars,
  };
}
