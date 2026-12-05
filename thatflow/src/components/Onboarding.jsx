import { useEffect, useRef, useState } from 'react';
import { ONBOARDING_QUESTIONS, parseCode, randomCode } from '../data/axes.js';
import { PERSONA_MATRIX } from '../data/personaMatrix.js';
import { useFlow } from '../state/FlowContext.jsx';
import { useEscape } from './chrome.jsx';
import { Wordmark } from './ui.jsx';

export function Onboarding() {
  const { state, dispatch } = useFlow();
  const [step, setStep] = useState(0);
  const dialogRef = useRef(null);
  const open = state.onboardingOpen;
  const current = parseCode(state.code);

  useEffect(() => {
    if (open) {
      setStep(0);
      dialogRef.current?.focus();
    }
  }, [open]);

  const finish = () => {
    dispatch({ type: 'COMPLETE_ONBOARDING' });
    window.scrollTo({ top: 0 });
  };
  useEscape(finish, open);
  if (!open) return null;

  const q = ONBOARDING_QUESTIONS[step];
  const done = step >= ONBOARDING_QUESTIONS.length;

  const choose = (id) => {
    dispatch({ type: 'SET_AXIS', axis: q.axis, value: id, source: 'onboarding', reason: `answered ${q.axis}: ${id}` });
    setStep((s) => s + 1);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center p-3 sm:items-center sm:p-6" role="presentation">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[3px]" aria-hidden="true" />
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
        className="tf-panel tf-modal tf-rise relative max-h-[92vh] w-full max-w-3xl overflow-y-auto outline-none"
      >
        <div className="tf-panel-head">
          <span className="tf-panel-dots" aria-hidden="true">
            <i />
          </span>
          <span>three questions · then the site rearranges itself</span>
          <span className="ml-auto flex gap-1" aria-hidden="true">
            {ONBOARDING_QUESTIONS.map((_, i) => (
              <span
                key={i}
                className="h-1.5 w-6 rounded-full transition-all duration-500"
                style={{ background: i < step ? 'var(--accent)' : 'var(--border-color)' }}
              />
            ))}
          </span>
        </div>
        <div className="p-5 sm:p-7">
          {!done ? (
            <>
              <div className="mb-1 flex items-center gap-3">
                <Wordmark />
                <span className="tf-label">{q.eyebrow}</span>
              </div>
              <h2 id="onboarding-title" className="mt-3 text-[clamp(1.5rem,3.4vw,2.2rem)]">
                {q.title}
              </h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {q.options.map((o) => {
                  const selected = current[q.axis] === o.id && step > 0 && q.axis !== 'cognitive';
                  return (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => choose(o.id)}
                      onMouseEnter={() => q.axis === 'skin' && dispatch({ type: 'SET_AXIS', axis: 'skin', value: o.id, source: 'onboarding', reason: `previewing skin ${o.id}` })}
                      className="tf-card tf-transition group text-left hover:-translate-y-0.5"
                      style={selected ? { borderColor: 'var(--accent)' } : undefined}
                    >
                      <span className="flex items-center gap-2">
                        <span className="tf-mono tf-badge">{o.id}</span>
                        <span className="tf-heading text-[1.1rem]">{o.label}</span>
                      </span>
                      {o.swatch && (
                        <span className="mt-3 flex gap-1.5" aria-hidden="true">
                          {o.swatch.map((c) => (
                            <span key={c} className="h-5 w-8 border border-black/15" style={{ background: c }} />
                          ))}
                        </span>
                      )}
                      <span className="mt-2 block text-[0.95rem]">{o.hint}</span>
                      {o.detail && <span className="tf-muted mt-1 block text-[0.85rem]">{o.detail}</span>}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="text-center">
              <p className="tf-label">your persona</p>
              <p className="tf-mono tf-accent mt-2 text-[2.6rem] font-bold">{state.code}</p>
              <h2 id="onboarding-title" className="text-[clamp(1.6rem,3.6vw,2.4rem)]">
                {PERSONA_MATRIX[state.code].archetype}
              </h2>
              <p className="tf-muted mx-auto mt-2 max-w-md">{PERSONA_MATRIX[state.code].tagline}</p>
              <p className="tf-muted mx-auto mt-3 max-w-md text-sm">
                The page keeps adjusting as you use it. Open the inspector in the corner to watch it happen.
              </p>
              <button type="button" className="tf-btn tf-btn-lg mt-5" onClick={finish} autoFocus>
                Show me my site →
              </button>
            </div>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-[color:var(--border-color)] pt-4">
            {step > 0 && !done && (
              <button type="button" className="tf-btn-ghost !py-2 text-sm" onClick={() => setStep((s) => s - 1)}>
                ← back
              </button>
            )}
            <button
              type="button"
              className="tf-btn-ghost !py-2 text-sm"
              onClick={() => {
                dispatch({ type: 'SET_CODE', code: randomCode(), source: 'onboarding', reason: 'randomised persona from onboarding' });
                finish();
              }}
            >
              shuffle: random persona
            </button>
            <button type="button" className="tf-muted ml-auto text-sm underline underline-offset-4" onClick={finish}>
              skip, keep {state.code}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
