import { useEffect, useRef, useState } from 'react';
import { COGNITIVE, COGNITIVE_IDS, LAYOUTS, LAYOUT_IDS, SKINS, SKIN_IDS, randomCode } from '../data/axes.js';
import { BRAND, CTA } from '../data/business.js';
import { PROMPT_EXAMPLES } from '../engine/heuristics.js';
import { useFlow } from '../state/FlowContext.jsx';
import { usePromptEngine } from '../state/hooks.js';
import { Wordmark, scrollToSection } from './ui.jsx';

function AxisSelect({ label, value, options, onChange }) {
  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="tf-input tf-mono tf-transition !w-auto cursor-pointer appearance-none !py-1.5 !pl-2.5 !pr-7 text-[0.78rem]"
        title={label}
      >
        {options.map(([id, text]) => (
          <option key={id} value={id}>
            {id} · {text}
          </option>
        ))}
      </select>
      <span aria-hidden="true" className="pointer-events-none absolute right-2 text-[0.6rem]">
        ▼
      </span>
    </label>
  );
}

export function TuneBar({ autoFocus = false, onDone, className = '' }) {
  const { state } = useFlow();
  const { submit } = usePromptEngine();
  const [text, setText] = useState('');
  const thinking = state.llm.status === 'thinking';
  return (
    <form
      className={`relative flex items-center ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        submit(text);
        setText('');
        onDone?.();
      }}
    >
      <label htmlFor="tune-input" className="sr-only">
        Tune my flow
      </label>
      <span aria-hidden="true" className="tf-accent pointer-events-none absolute left-3 text-sm">
        ✦
      </span>
      <input
        id="tune-input"
        autoFocus={autoFocus}
        className="tf-input tf-transition !py-1.5 !pl-8 !pr-16 text-[0.88rem]"
        placeholder={`Tune my flow · “${PROMPT_EXAMPLES[0]}”`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        list="tune-examples"
        autoComplete="off"
      />
      <datalist id="tune-examples">
        {PROMPT_EXAMPLES.map((p) => (
          <option key={p} value={p} />
        ))}
      </datalist>
      <button type="submit" className="tf-mono tf-accent absolute right-2 text-[0.72rem] font-semibold uppercase" disabled={!text.trim()}>
        {thinking ? '…' : 'adapt'}
      </button>
    </form>
  );
}

export function TopBar() {
  const { state, dispatch, profile } = useFlow();
  const axes = profile.axes;
  const setAxis = (axis, value) => dispatch({ type: 'SET_AXIS', axis, value, source: 'manual', reason: `set ${axis} to ${value}` });
  const [mobileTune, setMobileTune] = useState(false);

  return (
    <header
      className="tf-transition sticky top-0 z-40 border-b border-[color:var(--border-color)] backdrop-blur-md"
      style={{ background: 'color-mix(in srgb, var(--bg-primary) 86%, transparent)' }}
    >
      <div className="mx-auto flex h-[3.6rem] max-w-7xl items-center gap-3 px-4">
        <a href="#top" className="shrink-0" onClick={() => window.scrollTo({ top: 0 })}>
          <Wordmark />
        </a>
        <div className="ml-2 hidden items-center gap-1.5 lg:flex" role="group" aria-label="Persona switcher">
          <AxisSelect label="Cognitive style" value={axes.cognitive.id} onChange={(v) => setAxis('cognitive', v)} options={COGNITIVE_IDS.map((id) => [id, COGNITIVE[id].label])} />
          <AxisSelect label="Visual skin" value={axes.skin.id} onChange={(v) => setAxis('skin', v)} options={SKIN_IDS.map((id) => [id, SKINS[id].label])} />
          <AxisSelect label="Layout pacing" value={axes.layout.id} onChange={(v) => setAxis('layout', v)} options={LAYOUT_IDS.map((id) => [id, LAYOUTS[id].label])} />
          <button
            type="button"
            className="tf-chip whitespace-nowrap !py-1.5 text-[0.75rem]"
            onClick={() => dispatch({ type: 'SET_CODE', code: randomCode(), source: 'manual', reason: 'randomised persona' })}
            title="Random persona"
          >
            shuffle
          </button>
        </div>
        <TuneBar className="ml-auto hidden w-72 md:flex xl:w-80" />
        <button type="button" className="tf-chip ml-auto !py-1.5 text-[0.75rem] md:hidden" onClick={() => setMobileTune((o) => !o)} aria-expanded={mobileTune}>
          ✦ tune
        </button>
        <button
          type="button"
          className="tf-chip tf-mono !py-1.5 text-[0.75rem]"
          onClick={() => dispatch({ type: 'OPEN_ONBOARDING' })}
          title="Retake the three questions"
        >
          {state.code}
        </button>
        <button type="button" className="tf-btn hidden !py-2 text-[0.85rem] sm:inline-flex" onClick={() => scrollToSection('cta')}>
          {profile.mutations.intent === 'buy' ? CTA.audit : CTA.start}
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-1.5 px-4 pb-2 lg:hidden" role="group" aria-label="Persona switcher">
        <AxisSelect label="Cognitive style" value={axes.cognitive.id} onChange={(v) => setAxis('cognitive', v)} options={COGNITIVE_IDS.map((id) => [id, COGNITIVE[id].label])} />
        <AxisSelect label="Visual skin" value={axes.skin.id} onChange={(v) => setAxis('skin', v)} options={SKIN_IDS.map((id) => [id, SKINS[id].label])} />
        <AxisSelect label="Layout pacing" value={axes.layout.id} onChange={(v) => setAxis('layout', v)} options={LAYOUT_IDS.map((id) => [id, LAYOUTS[id].label])} />
      </div>
      {mobileTune && (
        <div className="px-4 pb-3 md:hidden">
          <TuneBar autoFocus onDone={() => setMobileTune(false)} />
        </div>
      )}
    </header>
  );
}

export function AdaptationToast() {
  const { state, dispatch } = useFlow();
  const { toast } = state;
  useEffect(() => {
    if (!toast) return undefined;
    const id = window.setTimeout(() => dispatch({ type: 'DISMISS_TOAST', id: toast.id }), 4200);
    return () => window.clearTimeout(id);
  }, [toast, dispatch]);
  if (!toast) return null;
  const label = { heuristic: 'heuristic engine', webllm: 'qwen2.5 · on device', behaviour: 'usage adaptation' }[toast.source] ?? toast.source;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[4.4rem] z-50 flex justify-center px-4" role="status" aria-live="polite">
      <div className="tf-panel tf-rise pointer-events-auto max-w-md" style={{ padding: '0.6rem 0.9rem' }}>
        <p className="tf-label tf-accent">{label}</p>
        <p className="text-[0.9rem]">{toast.msg}</p>
      </div>
    </div>
  );
}

export function SuggestionBanner() {
  const { state, dispatch } = useFlow();
  if (state.suggestion !== 'tldr') return null;
  return (
    <div className="fixed bottom-24 left-4 z-40 max-w-sm" role="dialog" aria-label="Suggestion">
      <div className="tf-panel tf-rise" style={{ padding: '0.85rem 1rem' }}>
        <p className="tf-label tf-accent">you seem to be skimming</p>
        <p className="mt-1 text-[0.93rem]">Switch to the condensed TL;DR view? Key numbers pinned, everything else folded.</p>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            className="tf-btn !py-2 text-sm"
            onClick={() => {
              dispatch({ type: 'SET_AXIS', axis: 'layout', value: 'X', source: 'behaviour', reason: 'accepted TL;DR suggestion' });
              window.scrollTo({ top: 0 });
            }}
          >
            Condense it
          </button>
          <button type="button" className="tf-btn-ghost !py-2 text-sm" onClick={() => dispatch({ type: 'DISMISS_SUGGESTION' })}>
            Keep this view
          </button>
        </div>
      </div>
    </div>
  );
}

export function Footer() {
  const { profile } = useFlow();
  return (
    <footer className="tf-transition mt-[var(--section-space)] border-t border-[color:var(--border-color)]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-4 py-8 text-sm md:pr-56">
        <Wordmark />
        <p className="tf-muted">Adaptive workflows and flow-first software. {BRAND.city}.</p>
        <p className="tf-muted ml-auto">
          You are viewing <span className="tf-mono tf-accent">{profile.code}</span> · {profile.archetype}
        </p>
      </div>
    </footer>
  );
}

export function useEscape(handler, active) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    if (!active) return undefined;
    const onKey = (e) => e.key === 'Escape' && ref.current();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);
}
