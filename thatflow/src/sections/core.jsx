import { useState } from 'react';
import { BRAND, CTA, OFFERINGS, STATS } from '../data/business.js';
import { SECTION_TITLES } from '../data/copy.js';
import { Dfn, Panel, SectionHeading, scrollToSection } from '../components/ui.jsx';

export function heroActions(profile) {
  const buying = profile.mutations.intent === 'buy';
  const layout = profile.axes.layout.id;
  return {
    primary: buying ? CTA.audit : profile.hero.primary,
    secondary: buying ? 'see pricing' : profile.hero.secondary,
    secondaryTarget: buying ? 'pricing' : layout === 'Z' ? 'fit' : layout === 'W' ? 'feed' : 'method',
  };
}

export function Hero({ profile, variant }) {
  const { hero } = profile;
  const actions = heroActions(profile);
  const buttons = (
    <div className="flex flex-wrap gap-3">
      <button type="button" className={`tf-btn tf-transition ${variant === 'sprint' ? 'tf-btn-lg' : ''}`} onClick={() => scrollToSection('cta')}>
        {actions.primary} <span aria-hidden="true">→</span>
      </button>
      <button type="button" className="tf-btn-ghost tf-transition" onClick={() => scrollToSection(actions.secondaryTarget)}>
        {actions.secondary}
      </button>
    </div>
  );

  if (variant === 'study') {
    return (
      <header className="tf-section tf-rise" data-section="hero" id="top">
        <p className="tf-label mb-4">{hero.eyebrow}</p>
        <h1 className="text-[clamp(2.1rem,4.6vw,3.6rem)]">{hero.headline}</h1>
        <p className="tf-dropcap mt-6 max-w-[62ch] text-[1.2rem]">{hero.sub}</p>
        <p className="tf-muted mt-4 text-sm">
          About 8 minutes to read · tailored for <strong className="tf-accent">{profile.archetype}</strong>
        </p>
        <div className="mt-6">{buttons}</div>
      </header>
    );
  }

  if (variant === 'decision') {
    return (
      <header className="tf-section tf-rise" data-section="hero" id="top">
        <div className="grid items-end gap-[var(--density-gap)] lg:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="tf-label mb-4">{hero.eyebrow}</p>
            <h1 className="text-[clamp(2.1rem,4.8vw,3.8rem)]">{hero.headline}</h1>
            <p className="tf-muted mt-5 max-w-[56ch] text-[1.12rem]">{hero.sub}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <button type="button" onClick={() => scrollToSection('cta')} className="tf-card tf-transition text-left hover:-translate-y-0.5">
              <span className="tf-badge">fastest</span>
              <span className="tf-heading mt-2 block text-lg">{CTA.start}</span>
              <span className="tf-muted block text-sm">Pick a tier, first workflow live in 14 days.</span>
            </button>
            <button type="button" onClick={() => scrollToSection('cta')} className="tf-card tf-transition text-left hover:-translate-y-0.5">
              <span className="tf-badge">no commitment</span>
              <span className="tf-heading mt-2 block text-lg">{CTA.audit}</span>
              <span className="tf-muted block text-sm">{BRAND.auditLength}, written plan within five working days.</span>
            </button>
          </div>
        </div>
      </header>
    );
  }

  if (variant === 'feed') {
    return (
      <header className="tf-card tf-transition tf-rise flex flex-col justify-between gap-6 md:col-span-2 md:row-span-2" data-section="hero" id="top">
        <div>
          <p className="tf-label mb-3">{hero.eyebrow}</p>
          <h1 className="text-[clamp(2rem,4.2vw,3.3rem)]">{hero.headline}</h1>
          <p className="tf-muted mt-4 max-w-[48ch] text-[1.05rem]">{hero.sub}</p>
        </div>
        {buttons}
      </header>
    );
  }

  // sprint
  return (
    <header className="tf-rise grid items-center gap-[var(--density-gap)] py-[calc(var(--section-space)/2)] md:grid-cols-[1.5fr_1fr]" data-section="hero" id="top">
      <div>
        <p className="tf-label mb-3">{hero.eyebrow}</p>
        <h1 className="text-[clamp(2rem,4.6vw,3.5rem)]">{hero.headline}</h1>
        <p className="tf-muted mt-4 max-w-[52ch] text-[1.08rem]">{hero.sub}</p>
        <div className="mt-6">{buttons}</div>
      </div>
      <Panel title="tl;dr" className="hidden md:block">
        <ul className="tf-stack text-[0.95rem]">
          <li>
            <strong>What:</strong> automation and internal tools shaped around your team’s habits.
          </li>
          <li>
            <strong>How fast:</strong> first workflow live in 14 days.
          </li>
          <li>
            <strong>Cost:</strong> flat monthly, from £2,400.
          </li>
        </ul>
      </Panel>
    </header>
  );
}

export function Stats({ profile, variant = 'strip' }) {
  const cog = profile.axes.cognitive.id;
  const pinned = variant === 'pinned';
  return (
    <div
      className={`tf-grid grid-cols-2 md:grid-cols-4 ${pinned ? 'tf-surface tf-transition' : ''}`}
      style={pinned ? { padding: 'calc(var(--density-pad) * 0.6) var(--density-pad)', gap: '0.5rem 1.25rem' } : undefined}
      aria-label={SECTION_TITLES[cog].stats}
    >
      {STATS.map((s) => (
        <div key={s.id} className={pinned ? '' : 'tf-card tf-transition'}>
          <div className={`tf-heading tf-accent ${pinned ? 'text-[1.35rem]' : 'text-[2rem]'}`}>{s.value}</div>
          <div className={`${pinned ? 'text-[0.8rem]' : 'text-[0.95rem]'} leading-snug`}>{s.label}</div>
          {variant === 'full' && <div className="tf-muted mt-1 text-xs">{s.detail}</div>}
        </div>
      ))}
    </div>
  );
}

export function StatsSection({ profile, variant }) {
  const cog = profile.axes.cognitive.id;
  return (
    <section className="tf-section" data-section="stats" id="stats">
      <SectionHeading eyebrow="figures" title={SECTION_TITLES[cog].stats} />
      <Stats profile={profile} variant={variant === 'study' ? 'full' : 'strip'} />
      <p className="tf-footnote mt-[var(--density-gap)] text-sm">
        Medians from thatflow rollouts. Your own baseline is measured in the audit, before anything ships.
      </p>
    </section>
  );
}

function OfferingDetail({ o, cog, long }) {
  return (
    <>
      <p className="mt-2">{o.frames[cog]}</p>
      {long && (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <p className="tf-label mb-2">specs</p>
            <ul className="tf-muted list-disc space-y-1 pl-5 text-[0.95rem]">
              {o.specs.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="tf-label mb-2">first steps</p>
            <ol className="tf-muted list-decimal space-y-1 pl-5 text-[0.95rem]">
              {o.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </>
  );
}

export function Offerings({ profile, variant }) {
  const cog = profile.axes.cognitive.id;
  const [active, setActive] = useState(OFFERINGS[0].id);

  if (variant === 'study') {
    return (
      <section className="tf-section" data-section="offerings" id="offerings">
        <SectionHeading
          eyebrow="§ 1"
          title={SECTION_TITLES[cog].offerings}
          intro={
            <>
              Four services that share one aim: cut the <Dfn term="handoff">handoffs</Dfn> and side spreadsheets that pile up as{' '}
              <Dfn term="flow debt" /> when tools do not fit the people using them.
            </>
          }
        />
        <div className="tf-stack">
          {OFFERINGS.map((o, i) => (
            <article key={o.id} className="tf-card tf-transition">
              <p className="tf-label">
                1.{i + 1} · {o.tags.join(' / ')}
              </p>
              <h3 className="mt-1 text-[1.4rem]">
                <span className="tf-accent mr-2" aria-hidden="true">
                  {o.glyph}
                </span>
                {o.name}
              </h3>
              <p className="tf-muted mt-1">{o.summary}</p>
              <OfferingDetail o={o} cog={cog} long />
            </article>
          ))}
        </div>
      </section>
    );
  }

  if (variant === 'decision') {
    const current = OFFERINGS.find((o) => o.id === active);
    return (
      <section className="tf-section" data-section="offerings" id="offerings">
        <SectionHeading eyebrow="compare services" title={SECTION_TITLES[cog].offerings} />
        <div className="grid gap-[var(--density-gap)] md:grid-cols-[18rem_1fr]">
          <div role="tablist" aria-label="Offerings" className="tf-stack !gap-2">
            {OFFERINGS.map((o) => (
              <button
                key={o.id}
                role="tab"
                aria-selected={o.id === active}
                type="button"
                onClick={() => setActive(o.id)}
                className="tf-card tf-transition text-left"
                style={
                  o.id === active
                    ? { borderColor: 'var(--accent)', boxShadow: '0 0 0 1px var(--accent)', padding: '0.85rem 1rem' }
                    : { padding: '0.85rem 1rem' }
                }
              >
                <span className="tf-accent mr-2">{o.glyph}</span>
                <span className="font-semibold">{o.name}</span>
              </button>
            ))}
          </div>
          <Panel title={current.name} role="tabpanel">
            <p className="text-[1.1rem]">{current.summary}</p>
            <OfferingDetail o={current} cog={cog} long />
          </Panel>
        </div>
      </section>
    );
  }

  // sprint: compact rows
  return (
    <div className="grid gap-[var(--density-gap)] sm:grid-cols-2">
      {OFFERINGS.map((o) => (
        <div key={o.id} className="tf-card tf-transition">
          <p className="tf-heading text-[1.05rem]">
            <span className="tf-accent mr-2" aria-hidden="true">
              {o.glyph}
            </span>
            {o.name}
          </p>
          <p className="tf-muted mt-1 text-[0.95rem]">{o.frames[cog]}</p>
        </div>
      ))}
    </div>
  );
}
