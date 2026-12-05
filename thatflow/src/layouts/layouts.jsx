import { useEffect, useState } from 'react';
import { CTA, FAQ, GLOSSARY, OFFERINGS, STATS } from '../data/business.js';
import { SECTION_LABELS, SECTION_TITLES } from '../data/copy.js';
import { Accordion, Panel, displayTerm, scrollToSection } from '../components/ui.jsx';
import { CtaBlock, Faq, FaqList, Pricing, PricingCards } from '../sections/commerce.jsx';
import { Hero, Offerings, Stats, StatsSection, heroActions } from '../sections/core.jsx';
import { Fit, RoiCalculator } from '../sections/fit.jsx';
import { Method, MethodBody } from '../sections/method.jsx';
import { Telemetry, TelemetryWidget } from '../sections/telemetry.jsx';

const FULL_SECTIONS = {
  stats: StatsSection,
  offerings: Offerings,
  method: Method,
  telemetry: Telemetry,
  fit: Fit,
  pricing: Pricing,
  faq: Faq,
  cta: CtaBlock,
};

/* ---------------- X · Quick Sprint ---------------- */
export function SprintLayout({ profile }) {
  const cog = profile.axes.cognitive.id;
  const actions = heroActions(profile);
  const order = profile.tokens.sectionOrder.filter((id) => id !== 'stats' && id !== 'cta');
  const bodies = {
    offerings: () => <Offerings profile={profile} variant="sprint" />,
    method: () => <MethodBody profile={profile} compact />,
    telemetry: () => <TelemetryWidget compact />,
    fit: () => <RoiCalculator compact />,
    pricing: () => <PricingCards compact />,
    faq: () => <FaqList />,
  };
  const subtitles = {
    offerings: 'Four services, one line each',
    method: 'The short version',
    telemetry: 'A live sample board',
    fit: 'Your numbers, three sliders',
    pricing: 'From £2,400 / month, flat',
    faq: `${FAQ.length} quick answers`,
  };
  return (
    <>
      <div className="md:sticky md:top-[3.6rem] z-20 pt-3" data-section="stats" id="stats">
        <Stats profile={profile} variant="pinned" />
      </div>
      <Hero profile={profile} variant="sprint" />
      <div className="tf-stack pb-4">
        {order.map((id, i) => (
          <Accordion
            key={id}
            id={id}
            title={SECTION_TITLES[cog][id]}
            subtitle={subtitles[id]}
            defaultOpen={i === 0}
            badge={profile.mutations.emphasis === id ? 'for you' : null}
          >
            {bodies[id]()}
          </Accordion>
        ))}
      </div>
      <CtaBlock profile={profile} variant="sprint" />
      <div className="h-24" aria-hidden="true" />
      <div className="tf-action-bar fixed inset-x-0 bottom-0 z-30 px-3 pb-3 md:pr-56">
        <div className="tf-panel tf-transition mx-auto flex max-w-4xl flex-wrap items-center gap-3" style={{ padding: '0.75rem 1rem' }}>
          <p className="tf-heading hidden flex-1 text-[1.05rem] sm:block">{profile.hero.headline}</p>
          <button type="button" className="tf-btn tf-btn-lg flex-1 sm:flex-none" onClick={() => scrollToSection('cta')}>
            {actions.primary} →
          </button>
          <button type="button" className="tf-btn-ghost hidden md:inline-flex" onClick={() => scrollToSection('pricing')}>
            pricing
          </button>
        </div>
      </div>
    </>
  );
}

/* ---------------- Y · Deep Study ---------------- */
export function StudyLayout({ profile }) {
  const cog = profile.axes.cognitive.id;
  const order = profile.tokens.sectionOrder;
  const [active, setActive] = useState(order[0]);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: '-20% 0px -60% 0px' },
    );
    order.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [order]);

  return (
    <div className="grid gap-[calc(var(--density-gap)*1.5)] md:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="md:sticky md:top-20 md:h-[calc(100vh-6rem)] md:overflow-y-auto">
        <nav aria-label="Contents" className="tf-panel tf-transition">
          <div className="tf-panel-head">
            <span className="tf-panel-dots" aria-hidden="true">
              <i />
            </span>
            <span>contents</span>
          </div>
          <ol className="p-2 text-[0.93rem]">
            <li>
              <a href="#top" className="block rounded-[var(--radius)] px-3 py-1.5 hover:text-[color:var(--accent)]">
                Introduction
              </a>
            </li>
            {order.map((id, i) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={active === id ? 'true' : undefined}
                  className="tf-transition flex gap-2 rounded-[var(--radius)] px-3 py-1.5"
                  style={
                    active === id
                      ? { background: 'color-mix(in srgb, var(--accent) 12%, transparent)', color: 'var(--accent)', fontWeight: 600 }
                      : undefined
                  }
                >
                  <span className="tf-mono tf-muted w-5 text-xs leading-6">{i + 1}</span>
                  <span>{SECTION_TITLES[cog][id]}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="tf-panel tf-transition mt-3 hidden md:block">
          <div className="tf-panel-head">
            <span>glossary</span>
          </div>
          <dl className="space-y-2 p-3 text-[0.82rem]">
            {Object.entries(GLOSSARY)
              .slice(0, 3)
              .map(([term, def]) => (
                <div key={term}>
                  <dt className="font-semibold">{displayTerm(term)}</dt>
                  <dd className="tf-muted">{def}</dd>
                </div>
              ))}
          </dl>
        </div>
      </aside>
      <article className="min-w-0 max-w-[48rem] text-[1.06rem]">
        <Hero profile={profile} variant="study" />
        {order.map((id) => {
          const C = FULL_SECTIONS[id];
          return <C key={id} profile={profile} variant="study" />;
        })}
      </article>
    </div>
  );
}

/* ---------------- Z · Guided Decision ---------------- */
export function DecisionLayout({ profile }) {
  return (
    <>
      <Hero profile={profile} variant="decision" />
      <div className="tf-surface tf-transition mb-4 flex flex-wrap items-center gap-2 p-3" role="navigation" aria-label="Decision steps">
        <span className="tf-label mr-2">decide in</span>
        {profile.tokens.sectionOrder
          .filter((id) => id !== 'cta')
          .map((id, i) => (
            <button key={id} type="button" className="tf-chip" onClick={() => scrollToSection(id)}>
              <span className="tf-mono text-xs opacity-70">{i + 1}</span> {SECTION_LABELS[id]}
            </button>
          ))}
      </div>
      {profile.tokens.sectionOrder.map((id) => {
        const C = FULL_SECTIONS[id];
        return <C key={id} profile={profile} variant="decision" />;
      })}
    </>
  );
}

/* ---------------- W · Interactive Feed ---------------- */
const FILTERS = [
  ['all', 'all'],
  ['services', 'services'],
  ['data', 'data'],
  ['how', 'how it works'],
  ['pricing', 'pricing'],
  ['questions', 'questions'],
];

function FlipCard({ section, tag, front, back, className = '' }) {
  const [open, setOpen] = useState(false);
  return (
    <button
      type="button"
      data-section={section}
      data-tag={tag}
      onClick={() => setOpen((o) => !o)}
      aria-expanded={open}
      className={`tf-card tf-transition tf-rise text-left hover:-translate-y-0.5 ${className}`}
    >
      {open ? back : front}
      <span className="tf-label mt-3 block">{open ? 'tap to close' : 'tap to open'}</span>
    </button>
  );
}

function feedCards(profile) {
  const cog = profile.axes.cognitive.id;
  const cards = [];
  for (const id of profile.tokens.sectionOrder) {
    if (id === 'offerings') {
      OFFERINGS.forEach((o) =>
        cards.push({
          key: o.id,
          tag: 'services',
          node: (
            <FlipCard
              section="offerings"
              tag="services"
              front={
                <>
                  <span className="tf-heading tf-accent text-[2rem] leading-none">{o.glyph}</span>
                  <span className="tf-heading mt-3 block text-[1.15rem]">{o.name}</span>
                  <span className="tf-muted mt-1 block text-[0.93rem]">{o.summary}</span>
                </>
              }
              back={
                <>
                  <span className="tf-heading block text-[1.05rem]">{o.name}</span>
                  <span className="mt-2 block text-[0.93rem]">{o.frames[cog]}</span>
                  <span className="mt-2 flex flex-wrap gap-1">
                    {o.tags.map((t) => (
                      <span key={t} className="tf-badge">
                        {t}
                      </span>
                    ))}
                  </span>
                </>
              }
            />
          ),
        }),
      );
    }
    if (id === 'telemetry')
      cards.push({ key: 'telemetry', tag: 'data', node: <div data-section="telemetry" className="tf-rise md:col-span-2"><TelemetryWidget compact /></div> });
    if (id === 'method')
      cards.push({
        key: 'method',
        tag: 'how',
        node: (
          <div data-section="method" className="tf-rise md:col-span-2 lg:col-span-4">
            <Panel title={SECTION_TITLES[cog].method}>
              <MethodBody profile={profile} compact={cog !== 'D'} />
            </Panel>
          </div>
        ),
      });
    if (id === 'stats')
      STATS.forEach((s) =>
        cards.push({
          key: s.id,
          tag: 'data',
          node: (
            <div data-section="stats" className="tf-card tf-transition tf-rise">
              <p className="tf-heading tf-accent text-[2.2rem]">{s.value}</p>
              <p className="font-medium">{s.label}</p>
              <p className="tf-muted mt-1 text-xs">{s.detail}</p>
            </div>
          ),
        }),
      );
    if (id === 'pricing')
      cards.push({
        key: 'pricing',
        tag: 'pricing',
        node: (
          <div data-section="pricing" id="pricing" className="tf-rise md:col-span-2 lg:col-span-4">
            <PricingCards compact />
          </div>
        ),
      });
    if (id === 'fit')
      cards.push({ key: 'fit', tag: 'pricing', node: <div data-section="fit" id="fit" className="tf-rise md:col-span-2"><RoiCalculator compact /></div> });
    if (id === 'faq')
      FAQ.slice(0, 4).forEach((f) =>
        cards.push({
          key: f.q,
          tag: 'questions',
          node: (
            <FlipCard
              section="faq"
              tag="questions"
              front={
                <>
                  <span className="tf-label">question</span>
                  <span className="tf-heading mt-2 block text-[1.1rem]">{f.q}</span>
                </>
              }
              back={<span className="block text-[0.95rem]">{f.a}</span>}
            />
          ),
        }),
      );
  }
  return cards;
}

export function FeedLayout({ profile }) {
  const [filter, setFilter] = useState('all');
  const cards = feedCards(profile);
  const visible = filter === 'all' ? cards : cards.filter((c) => c.tag === filter);
  return (
    <>
      <div className="grid gap-[var(--density-gap)] pt-[calc(var(--section-space)/3)] md:grid-cols-4">
        <Hero profile={profile} variant="feed" />
        <div className="tf-card tf-transition md:col-span-2">
          <p className="tf-label mb-2">your feed is tuned for</p>
          <p className="tf-heading text-[1.4rem]">{profile.archetype}</p>
          <p className="tf-muted mt-1 text-[0.93rem]">{profile.tagline}</p>
        </div>
        <button type="button" className="tf-card tf-transition text-left md:col-span-2" onClick={() => scrollToSection('cta')}>
          <span className="tf-label">quickest route in</span>
          <span className="tf-heading tf-accent mt-1 block text-[1.3rem]">{CTA.audit} →</span>
          <span className="tf-muted block text-[0.93rem]">45 minutes. Written plan within five working days.</span>
        </button>
      </div>
      <div id="feed" className="sticky top-[3.6rem] z-20 -mx-1 mt-[var(--density-gap)] flex flex-wrap gap-2 px-1 py-3" role="group" aria-label="Filter cards">
        {FILTERS.map(([k, label]) => (
          <button key={k} type="button" className="tf-chip" aria-pressed={filter === k} onClick={() => setFilter(k)}>
            {label}
            <span className="tf-mono text-[0.7rem] opacity-70">{k === 'all' ? cards.length : cards.filter((c) => c.tag === k).length}</span>
          </button>
        ))}
      </div>
      <div className="grid grid-flow-dense gap-[var(--density-gap)] md:grid-cols-2 lg:grid-cols-4">
        {visible.map((c) => (
          <div key={c.key} className="contents">
            {c.node}
          </div>
        ))}
      </div>
      <CtaBlock profile={profile} variant="feed" />
    </>
  );
}

export const LAYOUT_COMPONENTS = {
  sprint: SprintLayout,
  study: StudyLayout,
  decision: DecisionLayout,
  feed: FeedLayout,
};
