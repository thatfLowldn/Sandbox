import { useMemo, useState } from 'react';
import { COGNITIVE, COGNITIVE_IDS, LAYOUT_IDS, SKIN_IDS } from '../data/axes.js';
import { SECTION_LABELS } from '../data/copy.js';
import { PERSONA_MATRIX } from '../data/personaMatrix.js';
import { SKIN_TOKENS } from '../data/skins.js';
import { WEBLLM_MODEL, webgpuSupported } from '../engine/webllm.js';
import { useFlow } from '../state/FlowContext.jsx';
import { usePromptEngine } from '../state/hooks.js';
import { TuneBar, useEscape } from './chrome.jsx';

const TABS = [
  ['grid', '64 grid'],
  ['state', 'json'],
  ['signals', 'signals'],
  ['engine', 'engine'],
];

function PersonaGrid() {
  const { state, dispatch } = useFlow();
  return (
    <div>
      <p className="tf-muted mb-3 text-xs">Rows are skins 1 to 4, columns are layouts X Y Z W. One click previews any persona.</p>
      <div className="grid grid-cols-2 gap-3">
        {COGNITIVE_IDS.map((c) => (
          <div key={c}>
            <p className="tf-label mb-1">
              {c} · {COGNITIVE[c].label}
            </p>
            <div className="grid grid-cols-4 gap-1">
              {SKIN_IDS.flatMap((s) =>
                LAYOUT_IDS.map((l) => {
                  const code = `${c}${s}${l}`;
                  const base = SKIN_TOKENS[s];
                  const accent = base.accents[c].accent;
                  const active = state.code === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      title={`${code} · ${PERSONA_MATRIX[code].archetype}`}
                      aria-label={`${code}, ${PERSONA_MATRIX[code].archetype}`}
                      aria-pressed={active}
                      onClick={() => dispatch({ type: 'SET_CODE', code, source: 'manual', reason: `previewed ${code} from grid` })}
                      className="relative h-8 overflow-hidden text-[0.6rem] font-semibold transition-transform duration-200 hover:scale-110"
                      style={{
                        background: s === '4' ? '#090D16' : base.base['--bg-primary'],
                        color: s === '4' ? '#E2E8F0' : base.base['--text-primary'],
                        border: `${s === '3' ? 2 : 1}px solid ${active ? accent : s === '4' ? 'rgba(148,163,184,0.3)' : base.base['--border-color']}`,
                        borderRadius: s === '3' ? 0 : s === '1' ? 2 : 6,
                        fontFamily: base.base['--font-mono'],
                        outline: active ? `2px solid ${accent}` : 'none',
                        outlineOffset: 1,
                      }}
                    >
                      <span className="absolute inset-x-0 bottom-0 h-1" style={{ background: accent }} />
                      {code}
                    </button>
                  );
                }),
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Signals() {
  const { state } = useFlow();
  const { dwell, clicks, rapidScrolls } = state.signals;
  const ids = Object.keys(SECTION_LABELS);
  const max = Math.max(1, ...ids.map((id) => dwell[id] ?? 0));
  return (
    <div className="tf-stack !gap-2">
      {ids.map((id) => (
        <div key={id} className="grid grid-cols-[5.5rem_1fr_3.5rem] items-center gap-2 text-xs">
          <span>{SECTION_LABELS[id]}</span>
          <span className="h-2 overflow-hidden rounded-full bg-[color:var(--border-color)]">
            <span className="block h-full bg-[color:var(--accent)] transition-all duration-500" style={{ width: `${((dwell[id] ?? 0) / max) * 100}%` }} />
          </span>
          <span className="tf-mono text-right">
            {Math.round((dwell[id] ?? 0) / 1000)}s · {clicks[id] ?? 0}c
          </span>
        </div>
      ))}
      <p className="tf-mono mt-2 text-xs">rapid scroll bursts: {rapidScrolls}</p>
      <p className="tf-muted text-xs">
        Hold attention on a section (or click around in it) and it moves up. Skim fast and spacing tightens, with an offer to switch to TL;DR.
      </p>
    </div>
  );
}

function Engine() {
  const { state } = useFlow();
  const { enableLLM, disableLLM } = usePromptEngine();
  const { llm } = state;
  const supported = webgpuSupported();
  return (
    <div className="tf-stack !gap-3">
      <div className="tf-surface p-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">Heuristic engine</p>
            <p className="tf-muted text-xs">Keyword and behaviour rules. Instant, always on.</p>
          </div>
          <span className="tf-badge">on</span>
        </div>
      </div>
      <div className="tf-surface p-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">WebLLM refinement</p>
            <p className="tf-mono tf-muted text-[0.68rem] break-all">{WEBLLM_MODEL}</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={llm.enabled}
            aria-label="Enable WebLLM"
            disabled={llm.status === 'loading'}
            onClick={() => (llm.enabled ? disableLLM() : enableLLM())}
            className="relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300"
            style={{ background: llm.enabled ? 'var(--accent)' : 'var(--border-color)' }}
          >
            <span
              className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all duration-300"
              style={{ left: llm.enabled ? '1.4rem' : '0.15rem' }}
            />
          </button>
        </div>
        {!supported && <p className="tf-muted mt-2 text-xs">No WebGPU in this browser, so the model cannot run here. Heuristics still work.</p>}
        {llm.status === 'loading' && (
          <div className="mt-2">
            <div className="h-1.5 overflow-hidden rounded-full bg-[color:var(--border-color)]">
              <div className="h-full bg-[color:var(--accent)] transition-all duration-300" style={{ width: `${llm.progress}%` }} />
            </div>
            <p className="tf-mono tf-muted mt-1 line-clamp-2 text-[0.66rem]">{llm.text}</p>
          </div>
        )}
        {['ready', 'thinking', 'error', 'unsupported'].includes(llm.status) && <p className="tf-muted mt-2 text-xs">{llm.text}</p>}
        <p className="tf-muted mt-2 text-[0.7rem]">
          Downloads roughly 400 MB once, then runs fully on this device. Typed requests get an instant heuristic answer first, then the model refines it.
        </p>
      </div>
      <div>
        <p className="tf-label mb-1">recent adaptations</p>
        <ol className="tf-mono max-h-40 space-y-1 overflow-y-auto text-[0.68rem]">
          {state.log.slice(0, 14).map((l) => (
            <li key={`${l.t}-${l.msg}`} className="flex gap-2">
              <span className="tf-accent shrink-0">{l.source}</span>
              <span className="tf-muted">{l.msg}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export function Inspector() {
  const { state, dispatch, profile } = useFlow();
  const [tab, setTab] = useState('grid');
  const open = state.inspectorOpen;
  useEscape(() => dispatch({ type: 'TOGGLE_INSPECTOR', open: false }), open);

  const json = useMemo(
    () =>
      JSON.stringify(
        {
          code: profile.code,
          archetype: profile.archetype,
          axes: Object.fromEntries(Object.entries(profile.axes).map(([k, v]) => [k, `${v.id} · ${v.label}`])),
          tokens: profile.tokens,
          mutations: profile.mutations,
          hero: { headline: profile.hero.headline, primary: profile.hero.primary },
          engine: { last: state.lastEngine, webllm: state.llm.status },
        },
        null,
        2,
      ),
    [profile, state.lastEngine, state.llm.status],
  );

  const adapted =
    profile.mutations.emphasis || profile.mutations.contrast !== 'normal' || profile.mutations.fontScale !== 1 || profile.mutations.intent;

  return (
    <div className="tf-inspector fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
      {open && (
        <div
          className="tf-panel tf-modal tf-rise flex max-h-[min(78vh,40rem)] w-[min(26rem,calc(100vw-2rem))] flex-col"
          role="dialog"
          aria-label="Flow State Inspector"
        >
          <div className="tf-panel-head">
            <span className="tf-panel-dots" aria-hidden="true">
              <i />
            </span>
            <span>flow state inspector</span>
            <button type="button" className="ml-auto text-base leading-none" aria-label="Close inspector" onClick={() => dispatch({ type: 'TOGGLE_INSPECTOR', open: false })}>
              ×
            </button>
          </div>
          <div className="border-b border-[color:var(--border-color)] p-3">
            <div className="flex items-center gap-3">
              <span className="tf-mono tf-accent text-[1.6rem] font-bold">{profile.code}</span>
              <span className="min-w-0">
                <span className="tf-heading block truncate">{profile.archetype}</span>
                <span className="tf-muted block truncate text-xs">{profile.tagline}</span>
              </span>
            </div>
            <TuneBar className="mt-3" />
          </div>
          <div className="flex gap-1 border-b border-[color:var(--border-color)] px-3 py-2" role="tablist">
            {TABS.map(([k, label]) => (
              <button key={k} type="button" role="tab" aria-selected={tab === k} className="tf-chip !px-2.5 !py-1 text-[0.72rem]" aria-pressed={tab === k} onClick={() => setTab(k)}>
                {label}
              </button>
            ))}
            <button
              type="button"
              className="tf-muted ml-auto text-[0.72rem] underline underline-offset-2"
              onClick={() => dispatch({ type: 'RESET_MUTATIONS' })}
              title="Clear live adaptations and signals"
            >
              reset
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-3" role="tabpanel">
            {tab === 'grid' && <PersonaGrid />}
            {tab === 'state' && <pre className="tf-mono overflow-x-auto text-[0.68rem] leading-relaxed">{json}</pre>}
            {tab === 'signals' && <Signals />}
            {tab === 'engine' && <Engine />}
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={() => dispatch({ type: 'TOGGLE_INSPECTOR' })}
        aria-expanded={open}
        className="tf-panel tf-transition flex items-center gap-2 !rounded-full px-3.5 py-2 text-[0.8rem] shadow-lg"
      >
        <span className={`inline-block h-2 w-2 rounded-full bg-[color:var(--accent)] ${adapted ? 'tf-pulse' : ''}`} aria-hidden="true" />
        <span className="tf-mono font-semibold">{profile.code}</span>
        <span className="tf-muted hidden sm:inline">flow state</span>
      </button>
    </div>
  );
}
