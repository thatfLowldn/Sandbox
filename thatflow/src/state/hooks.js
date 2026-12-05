import { useCallback, useEffect, useRef } from 'react';
import { evaluateBehaviour, interpretPrompt, sanitizePatch } from '../engine/heuristics.js';
import { inferPatch, loadEngine, webgpuSupported } from '../engine/webllm.js';
import { useFlow } from './FlowContext.jsx';

// Writes the active profile's tokens onto <html> as CSS custom properties.
export function useThemeTokens(profile) {
  useEffect(() => {
    const root = document.documentElement;
    for (const [k, v] of Object.entries(profile.cssVars)) root.style.setProperty(k, v);
    root.dataset.skin = profile.tokens.skin;
    root.dataset.layout = profile.tokens.layout;
    root.dataset.density = profile.tokens.density;
    root.dataset.motion = profile.mutations.motion;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', profile.cssVars['--theme-color']);
  }, [profile]);
}

// Tracks section dwell, clicks and scroll speed, and feeds them to the store.
export function useBehaviourTracking(dispatch, layoutKey) {
  useEffect(() => {
    const visible = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const id = e.target.getAttribute('data-section');
          if (e.isIntersecting && e.intersectionRatio >= 0.35) visible.set(id, e.intersectionRatio);
          else visible.delete(id);
        }
      },
      { threshold: [0, 0.35, 0.6, 1] },
    );
    const observeAll = () => document.querySelectorAll('[data-section]').forEach((el) => observer.observe(el));
    observeAll();
    const mo = new MutationObserver(observeAll);
    mo.observe(document.getElementById('root'), { childList: true, subtree: true });

    const tick = window.setInterval(() => {
      if (document.hidden || !visible.size) return;
      // Credit the most-visible section (and ties) with one second of dwell.
      const max = Math.max(...visible.values());
      const add = {};
      for (const [id, r] of visible) if (r >= max - 0.05) add[id] = 1000;
      dispatch({ type: 'DWELL', add });
    }, 1000);

    const onClick = (e) => {
      const el = e.target.closest?.('[data-section]');
      if (el) dispatch({ type: 'CLICK', section: el.getAttribute('data-section') });
    };
    document.addEventListener('click', onClick, true);

    let lastY = window.scrollY;
    let lastT = performance.now();
    let fastSamples = 0;
    let lastBurst = 0;
    const onScroll = () => {
      const now = performance.now();
      const dt = now - lastT;
      if (dt < 80) return;
      const speed = (Math.abs(window.scrollY - lastY) / dt) * 1000;
      lastY = window.scrollY;
      lastT = now;
      fastSamples = speed > 2600 ? fastSamples + 1 : Math.max(0, fastSamples - 1);
      if (fastSamples >= 3 && now - lastBurst > 1500) {
        lastBurst = now;
        fastSamples = 0;
        dispatch({ type: 'RAPID_SCROLL' });
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      mo.disconnect();
      window.clearInterval(tick);
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('scroll', onScroll);
    };
  }, [dispatch, layoutKey]);
}

// Periodically turns accumulated signals into live mutations.
export function useAdaptiveLoop() {
  const { state, dispatch, profile } = useFlow();
  const ref = useRef({ state, profile });
  ref.current = { state, profile };

  useEffect(() => {
    const id = window.setInterval(() => {
      const { state: s, profile: p } = ref.current;
      if (s.onboardingOpen) return;
      const result = evaluateBehaviour(s.signals, p, s.memory);
      if (!result) return;
      dispatch({
        type: 'APPLY_PATCH',
        patch: result.patch,
        source: 'behaviour',
        reason: result.reason,
        suggestion: result.suggestion ?? null,
        memory: result.kind === 'skim' ? { skimHandled: true } : undefined,
      });
    }, 3000);
    return () => window.clearInterval(id);
  }, [dispatch]);
}

// The "tune my flow" engine: instant heuristics, optionally refined by WebLLM.
export function usePromptEngine() {
  const { state, dispatch, profile } = useFlow();
  const engineRef = useRef(null);
  const live = useRef({ state, profile });
  live.current = { state, profile };

  const enableLLM = useCallback(async () => {
    if (!webgpuSupported()) {
      dispatch({ type: 'LLM', patch: { enabled: false, status: 'unsupported', text: 'WebGPU is not available in this browser. The heuristic engine stays on.' } });
      return;
    }
    dispatch({ type: 'LLM', patch: { enabled: true, status: 'loading', progress: 0, text: 'Fetching model weights…' } });
    try {
      engineRef.current = await loadEngine((r) =>
        dispatch({ type: 'LLM', patch: { progress: Math.round((r.progress ?? 0) * 100), text: r.text ?? '' } }),
      );
      dispatch({ type: 'LLM', patch: { status: 'ready', progress: 100, text: 'Qwen2.5 0.5B ready on device.' } });
      dispatch({ type: 'LOG', source: 'webllm', msg: 'model loaded, typed requests now go through the LLM' });
    } catch (err) {
      dispatch({ type: 'LLM', patch: { enabled: false, status: 'error', text: `Could not load the model: ${err.message}` } });
    }
  }, [dispatch]);

  const disableLLM = useCallback(() => {
    dispatch({ type: 'LLM', patch: { enabled: false, status: engineRef.current ? 'ready' : 'idle' } });
  }, [dispatch]);

  const submit = useCallback(
    async (text) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const { state: s } = live.current;
      const heuristic = interpretPrompt(trimmed, s.code, s.mutations);
      if (heuristic.patch) {
        dispatch({ type: 'APPLY_PATCH', patch: heuristic.patch, source: 'heuristic', reason: heuristic.reason });
      } else if (!(s.llm.enabled && engineRef.current)) {
        dispatch({ type: 'APPLY_PATCH', patch: { mutations: {} }, source: 'heuristic', reason: heuristic.reason });
      }

      if (s.llm.enabled && engineRef.current && s.llm.status === 'ready') {
        dispatch({ type: 'LLM', patch: { status: 'thinking' } });
        try {
          const { state: after, profile: p } = live.current;
          const raw = await inferPatch(engineRef.current, trimmed, p, after.signals);
          const clean = sanitizePatch(raw, after.code, after.mutations);
          if (clean) {
            dispatch({
              type: 'APPLY_PATCH',
              patch: { code: clean.code, mutations: clean.mutations },
              source: 'webllm',
              reason: clean.reason,
            });
          }
        } catch (err) {
          dispatch({ type: 'LOG', source: 'webllm', msg: `inference failed, kept heuristic result (${err.message})` });
        } finally {
          dispatch({ type: 'LLM', patch: { status: 'ready' } });
        }
      }
    },
    [dispatch],
  );

  return { submit, enableLLM, disableLLM };
}
