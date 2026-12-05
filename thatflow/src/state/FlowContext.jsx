import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { parseCode } from '../data/axes.js';
import { DEFAULT_MUTATIONS, PERSONA_MATRIX, composeProfile } from '../data/personaMatrix.js';

const STORAGE_KEY = 'thatflow:state:v1';
const FlowContext = createContext(null);

const BASE_MUTATIONS = { ...DEFAULT_MUTATIONS, intent: null };

function codeFromHash() {
  if (typeof window === 'undefined') return null;
  const m = /p=([A-D][1-4][XYZW])/i.exec(window.location.hash);
  return m ? m[1].toUpperCase() : null;
}

function loadInitial() {
  const fallback = {
    code: 'A2X',
    onboarded: false,
    mutations: BASE_MUTATIONS,
  };
  let saved = {};
  try {
    saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    saved = {};
  }
  const hashCode = codeFromHash();
  const code = hashCode ?? (PERSONA_MATRIX[saved.code] ? saved.code : fallback.code);
  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  return {
    code,
    onboarded: Boolean(hashCode) || Boolean(saved.onboarded),
    mutations: {
      ...BASE_MUTATIONS,
      ...(saved.mutations ?? {}),
      motion: prefersReduced ? 'reduced' : saved.mutations?.motion ?? 'full',
    },
    signals: { dwell: {}, clicks: {}, rapidScrolls: 0, interactions: 0 },
    memory: { lastAdaptAt: 0, emphasised: [], skimHandled: false },
    log: [{ t: Date.now(), source: 'system', msg: `loaded persona ${code}` }],
    suggestion: null,
    toast: null,
    inspectorOpen: false,
    onboardingOpen: !(Boolean(hashCode) || Boolean(saved.onboarded)),
    llm: { enabled: false, status: 'idle', progress: 0, text: '' },
    lastEngine: 'heuristic',
  };
}

function pushLog(state, source, msg) {
  return [{ t: Date.now(), source, msg }, ...state.log].slice(0, 40);
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_CODE': {
      if (!PERSONA_MATRIX[action.code]) return state;
      return {
        ...state,
        code: action.code,
        mutations: action.keepMutations ? state.mutations : { ...BASE_MUTATIONS, motion: state.mutations.motion },
        memory: { ...state.memory, emphasised: [], skimHandled: false },
        suggestion: null,
        log: pushLog(state, action.source ?? 'manual', action.reason ?? `switched to ${action.code}`),
      };
    }
    case 'SET_AXIS': {
      const axes = { ...parseCode(state.code), [action.axis]: action.value };
      const code = `${axes.cognitive}${axes.skin}${axes.layout}`;
      return reducer(state, { type: 'SET_CODE', code, keepMutations: true, source: action.source, reason: action.reason });
    }
    case 'APPLY_PATCH': {
      const { patch } = action;
      if (!patch) return state;
      const base = patch.reset ? { ...BASE_MUTATIONS, motion: state.mutations.motion } : state.mutations;
      const mutations = { ...base, ...(patch.reset ? {} : patch.mutations ?? {}) };
      const code = patch.code && PERSONA_MATRIX[patch.code] ? patch.code : state.code;
      const emphasised = mutations.emphasis
        ? Array.from(new Set([...state.memory.emphasised, mutations.emphasis]))
        : state.memory.emphasised;
      const toast = action.toast === false ? state.toast : { id: Date.now(), source: action.source, msg: action.reason };
      return {
        ...state,
        code,
        mutations,
        memory: { ...state.memory, emphasised, lastAdaptAt: Date.now(), ...(action.memory ?? {}) },
        suggestion: action.suggestion ?? state.suggestion,
        toast,
        lastEngine: action.source,
        log: pushLog(state, action.source, `${code !== state.code ? `${state.code} → ${code}: ` : ''}${action.reason}`),
      };
    }
    case 'RESET_MUTATIONS':
      return {
        ...state,
        mutations: { ...BASE_MUTATIONS, motion: state.mutations.motion },
        signals: { dwell: {}, clicks: {}, rapidScrolls: 0, interactions: 0 },
        memory: { lastAdaptAt: 0, emphasised: [], skimHandled: false },
        suggestion: null,
        log: pushLog(state, 'manual', 'reset live adaptations and signals'),
      };
    case 'DWELL': {
      const dwell = { ...state.signals.dwell };
      for (const [id, ms] of Object.entries(action.add)) dwell[id] = (dwell[id] ?? 0) + ms;
      return { ...state, signals: { ...state.signals, dwell } };
    }
    case 'CLICK': {
      const clicks = { ...state.signals.clicks, [action.section]: (state.signals.clicks[action.section] ?? 0) + 1 };
      return { ...state, signals: { ...state.signals, clicks, interactions: state.signals.interactions + 1 } };
    }
    case 'RAPID_SCROLL':
      return { ...state, signals: { ...state.signals, rapidScrolls: state.signals.rapidScrolls + 1 } };
    case 'DISMISS_SUGGESTION':
      return { ...state, suggestion: null };
    case 'DISMISS_TOAST':
      return state.toast?.id === action.id ? { ...state, toast: null } : state;
    case 'COMPLETE_ONBOARDING':
      return {
        ...state,
        onboarded: true,
        onboardingOpen: false,
        log: pushLog(state, 'onboarding', `matched persona ${state.code} · ${PERSONA_MATRIX[state.code].archetype}`),
      };
    case 'OPEN_ONBOARDING':
      return { ...state, onboardingOpen: true };
    case 'TOGGLE_INSPECTOR':
      return { ...state, inspectorOpen: action.open ?? !state.inspectorOpen };
    case 'LLM':
      return { ...state, llm: { ...state.llm, ...action.patch } };
    case 'LOG':
      return { ...state, log: pushLog(state, action.source, action.msg) };
    default:
      return state;
  }
}

export function FlowProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitial);
  const profile = useMemo(() => composeProfile(state.code, state.mutations), [state.code, state.mutations]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ code: state.code, onboarded: state.onboarded, mutations: state.mutations }),
      );
    } catch {
      // Storage can be unavailable in private modes; the site still works without persistence.
    }
    const hash = `#p=${state.code}`;
    if (window.location.hash !== hash) window.history.replaceState(null, '', hash);
  }, [state.code, state.onboarded, state.mutations]);

  useEffect(() => {
    const onHash = () => {
      const code = codeFromHash();
      if (code) dispatch({ type: 'SET_CODE', code, source: 'manual', reason: `opened link to ${code}` });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const value = useMemo(() => ({ state, dispatch, profile }), [state, profile]);
  return <FlowContext.Provider value={value}>{children}</FlowContext.Provider>;
}

export function useFlow() {
  const ctx = useContext(FlowContext);
  if (!ctx) throw new Error('useFlow must be used inside <FlowProvider>');
  return ctx;
}
