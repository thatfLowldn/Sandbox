// Instant local engine. Turns a typed request or behaviour signals into a state patch with no model download.
import { parseCode } from '../data/axes.js';
import { SECTION_LABELS } from '../data/copy.js';
import { SECTION_IDS, shiftDensity } from '../data/personaMatrix.js';

// Each rule: pattern, then a function that mutates the draft { axes, mutations } and returns a short note.
const PROMPT_RULES = [
  {
    id: 'reset',
    re: /\b(reset|start over|default|undo (all|everything))\b/i,
    apply: (d) => {
      d.reset = true;
      return 'cleared live adaptations';
    },
  },
  {
    id: 'eyes',
    re: /\b(eyes?|eye strain|tired|softer|gentle|easier to read|hurts?|glare)\b/i,
    apply: (d) => {
      d.mutations.contrast = 'soft';
      d.mutations.fontScale = Math.min(1.3, (d.mutations.fontScale ?? 1) + 0.08);
      d.mutations.motion = 'reduced';
      if (d.axes.skin === '3') d.axes.skin = '1';
      return 'softened contrast, larger type, calmer motion';
    },
  },
  {
    id: 'dark',
    re: /\b(dark( mode)?|night|dim|black background)\b/i,
    apply: (d) => {
      d.axes.skin = '4';
      return 'switched to the dark spatial skin';
    },
  },
  {
    id: 'light',
    re: /\b(light mode|brighter|white background|too dark)\b/i,
    apply: (d) => {
      d.axes.skin = '2';
      return 'switched to the light minimalist skin';
    },
  },
  {
    id: 'paper',
    re: /\b(paper|print|serif|editorial|magazine|newspaper|book)\b/i,
    apply: (d) => {
      d.axes.skin = '1';
      return 'moved to the editorial print skin';
    },
  },
  {
    id: 'retro',
    re: /\b(retro|old[- ]school|terminal|desktop|90s|vintage|os)\b/i,
    apply: (d) => {
      d.axes.skin = '3';
      return 'moved to the retro desktop skin';
    },
  },
  {
    id: 'glass',
    re: /\b(glass|futuristic|spatial|glow|neon|sci-?fi)\b/i,
    apply: (d) => {
      d.axes.skin = '4';
      return 'moved to the glass spatial skin';
    },
  },
  {
    id: 'minimal',
    re: /\b(minimal|clean|plain|notion|linear|less decoration)\b/i,
    apply: (d) => {
      d.axes.skin = '2';
      return 'moved to the minimalist skin';
    },
  },
  {
    id: 'bigger',
    re: /\b(bigger|larger|zoom|can'?t read|hard to read|small text|tiny)\b/i,
    apply: (d) => {
      d.mutations.fontScale = Math.min(1.3, (d.mutations.fontScale ?? 1) + 0.1);
      return 'increased type size';
    },
  },
  {
    id: 'smaller',
    re: /\b(smaller( text)?|text (is )?too big|shrink)\b/i,
    apply: (d) => {
      d.mutations.fontScale = Math.max(0.85, (d.mutations.fontScale ?? 1) - 0.1);
      return 'reduced type size';
    },
  },
  {
    id: 'contrast',
    re: /\b(more contrast|high contrast|sharper|crisper|washed out)\b/i,
    apply: (d) => {
      d.mutations.contrast = 'high';
      return 'raised contrast';
    },
  },
  {
    id: 'technical',
    re: /\b(technical|tech specs?|specs?|numbers|data|benchmarks?|architecture|latency|roi|metrics|evidence|proof)\b/i,
    apply: (d) => {
      d.axes.cognitive = 'B';
      d.mutations.emphasis = 'method';
      return 'reframed around specs and benchmarks';
    },
  },
  {
    id: 'vision',
    re: /\b(big picture|vision|why|outcomes?|results|inspire|story)\b/i,
    apply: (d) => {
      d.axes.cognitive = 'A';
      return 'reframed around outcomes';
    },
  },
  {
    id: 'steps',
    re: /\b(how (do|can) i start|get started|steps?|practical|example|checklist|onboard(ing)?|setup|set up|monday)\b/i,
    apply: (d) => {
      d.axes.cognitive = 'C';
      d.mutations.emphasis = 'method';
      return 'reframed around first steps';
    },
  },
  {
    id: 'systems',
    re: /\b(connect(ions?|s)?|modules?|map|systems?|integrations?|explore|ecosystem|graph)\b/i,
    apply: (d) => {
      d.axes.cognitive = 'D';
      return 'reframed around how the modules connect';
    },
  },
  {
    id: 'buy',
    re: /\b(ready to (buy|start|go|sign)|pricing|prices?|cost|buy|purchase|sign up|budget|quote|plans?|how much)\b/i,
    apply: (d) => {
      d.axes.layout = 'Z';
      d.mutations.emphasis = 'pricing';
      d.mutations.intent = 'buy';
      return 'opened comparison mode with pricing first';
    },
  },
  {
    id: 'compare',
    re: /\b(compare|comparison|options|versus|vs\.?|alternatives?|calculator)\b/i,
    apply: (d) => {
      d.axes.layout = 'Z';
      return 'switched to comparison mode';
    },
  },
  {
    id: 'tldr',
    re: /\b(tl;?dr|quick(ly)?|short(er)?|busy|skim|summary|summarise|summarize|in a hurry|just the gist)\b/i,
    apply: (d) => {
      d.axes.layout = 'X';
      d.mutations.density = 'compact';
      return 'condensed to the TL;DR sprint view';
    },
  },
  {
    id: 'deep',
    re: /\b(detail(ed|s)?|deep|everything|docs?|documentation|read more|long form|thorough|wiki)\b/i,
    apply: (d) => {
      d.axes.layout = 'Y';
      return 'expanded to the deep study view';
    },
  },
  {
    id: 'cards',
    re: /\b(cards?|browse|play|interactive|feed|bento|grid|widgets?)\b/i,
    apply: (d) => {
      d.axes.layout = 'W';
      return 'switched to the interactive card feed';
    },
  },
  {
    id: 'airy',
    re: /\b(clutter(ed)?|more space|breath(e|ing)|cramped|spacious|whitespace)\b/i,
    apply: (d) => {
      d.mutations.density = 'airy';
      return 'opened up spacing';
    },
  },
  {
    id: 'dense',
    re: /\b(denser|compact|tighter|more on screen|less scrolling)\b/i,
    apply: (d) => {
      d.mutations.density = 'compact';
      return 'tightened density';
    },
  },
  {
    id: 'calm',
    re: /\b(less motion|no animation|reduce(d)? motion|calm(er)?|distracting|stop moving)\b/i,
    apply: (d) => {
      d.mutations.motion = 'reduced';
      return 'reduced motion';
    },
  },
];

export const PROMPT_EXAMPLES = [
  'make it easier on my eyes',
  'show me technical specs',
  'I’m ready to buy',
  'just the tl;dr',
  'how do I get started?',
  'dark mode, bigger text',
];

export function interpretPrompt(text, code, mutations) {
  const axes = { ...parseCode(code) };
  const draft = { axes, mutations: { ...mutations }, reset: false };
  const notes = [];
  const matched = [];
  for (const rule of PROMPT_RULES) {
    if (rule.re.test(text)) {
      notes.push(rule.apply(draft));
      matched.push(rule.id);
    }
  }
  if (!matched.length) {
    return {
      matched,
      reason: 'No clear signal in that request. Try mentioning comfort, detail, price or how you like to read.',
      patch: null,
    };
  }
  const nextCode = `${draft.axes.cognitive}${draft.axes.skin}${draft.axes.layout}`;
  return {
    matched,
    reason: notes.join('; '),
    patch: { code: nextCode, mutations: draft.mutations, reset: draft.reset },
  };
}

// Sanitise a patch from any source (including the LLM) before it reaches state.
export function sanitizePatch(raw, code, mutations) {
  if (!raw || typeof raw !== 'object') return null;
  const axes = { ...parseCode(code) };
  if (/^[ABCD]$/.test(raw.cognitive)) axes.cognitive = raw.cognitive;
  if (/^[1234]$/.test(String(raw.skin))) axes.skin = String(raw.skin);
  if (/^[XYZW]$/.test(raw.layout)) axes.layout = raw.layout;
  const next = { ...mutations };
  if (['compact', 'regular', 'airy'].includes(raw.density)) next.density = raw.density;
  if (['normal', 'soft', 'high'].includes(raw.contrast)) next.contrast = raw.contrast;
  if (Number.isFinite(Number(raw.fontScale)) && raw.fontScale !== null && raw.fontScale !== '') {
    next.fontScale = Math.max(0.85, Math.min(1.3, Number(raw.fontScale)));
  }
  if (SECTION_IDS.includes(raw.emphasis)) next.emphasis = raw.emphasis;
  const reason = typeof raw.reason === 'string' ? raw.reason.slice(0, 160) : 'model suggestion';
  return { code: `${axes.cognitive}${axes.skin}${axes.layout}`, mutations: next, reason };
}

// Behaviour evaluation, run every few seconds. Returns at most one adaptation per tick.
export function evaluateBehaviour(signals, profile, memory) {
  const now = Date.now();
  if (now - (memory.lastAdaptAt ?? 0) < 9000) return null;

  const dwellEntries = Object.entries(signals.dwell).filter(([id]) => SECTION_IDS.includes(id));
  const totalDwell = dwellEntries.reduce((s, [, ms]) => s + ms, 0);

  // Interest: a section that has held attention or drawn repeated clicks moves to the top.
  const scored = dwellEntries
    .map(([id, ms]) => ({ id, score: ms / 1000 + (signals.clicks[id] ?? 0) * 3, ms }))
    .sort((a, b) => b.score - a.score);
  const top = scored[0];
  if (
    top &&
    top.score >= 14 &&
    totalDwell > 0 &&
    top.ms / totalDwell >= 0.38 &&
    profile.mutations.emphasis !== top.id &&
    !memory.emphasised?.includes(top.id) &&
    profile.tokens.sectionOrder[0] !== top.id
  ) {
    const secs = Math.round(top.ms / 1000);
    const patch = { mutations: { emphasis: top.id } };
    if (top.id === 'pricing') patch.mutations.intent = 'buy';
    return {
      kind: 'interest',
      section: top.id,
      patch,
      reason: `${secs}s on ${SECTION_LABELS[top.id].toLowerCase()}${signals.clicks[top.id] ? ` and ${signals.clicks[top.id]} clicks` : ''}, so it moved up`,
    };
  }

  // Skimming: repeated fast scroll bursts tighten density and offer TL;DR mode.
  if (signals.rapidScrolls >= 3 && !memory.skimHandled) {
    const tighter = shiftDensity(profile.tokens.density, -1);
    return {
      kind: 'skim',
      patch: { mutations: { density: tighter } },
      suggestion: profile.axes.layout.id !== 'X' ? 'tldr' : null,
      reason: 'fast scrolling detected, tightened spacing',
    };
  }

  return null;
}
