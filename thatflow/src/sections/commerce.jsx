import { useState } from 'react';
import { BRAND, CTA, FAQ, PRICING } from '../data/business.js';
import { SECTION_TITLES } from '../data/copy.js';
import { Accordion, SectionHeading, scrollToSection } from '../components/ui.jsx';

export function PricingCards({ compact = false }) {
  return (
    <div className={`grid gap-[var(--density-gap)] ${compact ? 'sm:grid-cols-3' : 'md:grid-cols-3'}`}>
      {PRICING.map((p) => (
        <div
          key={p.id}
          className="tf-card tf-transition flex flex-col"
          style={p.highlight ? { borderColor: 'var(--accent)', boxShadow: '0 0 0 1px var(--accent), var(--shadow)' } : undefined}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-[1.2rem]">{p.name}</h3>
            {p.highlight && <span className="tf-badge">most picked</span>}
          </div>
          <p className="mt-2">
            <span className="tf-heading text-[1.9rem]">{p.price}</span>
            <span className="tf-muted text-sm"> {p.period}</span>
          </p>
          <p className="tf-muted mt-1 text-[0.92rem]">{p.for}</p>
          {!compact && (
            <ul className="mt-4 flex-1 space-y-1.5 text-[0.93rem]">
              {p.features.map((f) => (
                <li key={f} className="flex gap-2">
                  <span className="tf-accent" aria-hidden="true">
                    ✓
                  </span>
                  {f}
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            className={`${p.highlight ? 'tf-btn' : 'tf-btn-ghost'} tf-transition mt-4 w-full`}
            onClick={() => scrollToSection('cta')}
          >
            {p.cta}
          </button>
        </div>
      ))}
    </div>
  );
}

export function Pricing({ profile, variant }) {
  const cog = profile.axes.cognitive.id;
  return (
    <section className="tf-section" data-section="pricing" id="pricing">
      <SectionHeading
        eyebrow={variant === 'study' ? '§ 5' : 'pricing'}
        title={SECTION_TITLES[cog].pricing}
        intro="Flat monthly fees. No per-seat pricing, 30 days notice to stop."
      />
      <PricingCards />
    </section>
  );
}

export function FaqList() {
  return (
    <div className="tf-stack !gap-2">
      {FAQ.map((f, i) => (
        <Accordion key={f.q} title={f.q} defaultOpen={i === 0}>
          <p className="tf-muted">{f.a}</p>
        </Accordion>
      ))}
    </div>
  );
}

export function Faq({ profile, variant }) {
  const cog = profile.axes.cognitive.id;
  return (
    <section className="tf-section" data-section="faq" id="faq">
      <SectionHeading eyebrow={variant === 'study' ? '§ 6' : 'faq'} title={SECTION_TITLES[cog].faq} />
      <FaqList />
    </section>
  );
}

export function ContactForm({ profile }) {
  const [form, setForm] = useState({ name: '', email: '', team: '', note: '', kind: 'audit' });
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const subject = form.kind === 'audit' ? `${CTA.audit}: ${form.name}` : `${CTA.start}: ${form.name}`;
    const body = [
      `Name: ${form.name}`,
      `Email: ${form.email}`,
      `Team size: ${form.team || 'not given'}`,
      `Persona: ${profile.code} (${profile.archetype})`,
      '',
      form.note,
    ].join('\n');
    window.location.href = `mailto:${BRAND.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <form onSubmit={submit} className="tf-stack">
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="What would you like?">
        {[
          ['audit', CTA.audit],
          ['start', CTA.start],
        ].map(([k, label]) => (
          <button key={k} type="button" role="radio" aria-checked={form.kind === k} aria-pressed={form.kind === k} className="tf-chip" onClick={() => setForm((f) => ({ ...f, kind: k }))}>
            {label}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          Name
          <input required className="tf-input mt-1" value={form.name} onChange={set('name')} autoComplete="name" />
        </label>
        <label className="block text-sm">
          Work email
          <input required type="email" className="tf-input mt-1" value={form.email} onChange={set('email')} autoComplete="email" />
        </label>
      </div>
      <label className="block text-sm">
        Team size
        <input inputMode="numeric" className="tf-input mt-1" value={form.team} onChange={set('team')} placeholder="e.g. 40" />
      </label>
      <label className="block text-sm">
        The process that hurts most
        <textarea rows={3} className="tf-input mt-1" value={form.note} onChange={set('note')} placeholder="Invoices wait three days for approval because…" />
      </label>
      <button type="submit" className="tf-btn tf-btn-lg tf-transition">
        {form.kind === 'audit' ? CTA.audit : CTA.start} <span aria-hidden="true">→</span>
      </button>
      {sent && (
        <p className="tf-footnote text-sm" role="status">
          Your email app should have opened with the details filled in. If it did not, write to {BRAND.email}.
        </p>
      )}
    </form>
  );
}

export function CtaBlock({ profile, variant }) {
  const cog = profile.axes.cognitive.id;
  const lines = {
    A: 'One process, fourteen days, and you will know whether this is the shape of your next year.',
    B: 'Bring two systems’ read access and a baseline. We bring the cost model.',
    C: 'Book it today and the plan lands in your inbox within five working days.',
    D: 'Start with one module. The rest connect when you are ready.',
  };
  return (
    <section className="tf-section" data-section="cta" id="cta">
      <div className="tf-card tf-transition grid gap-[var(--density-gap)] md:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="tf-label mb-2">{variant === 'study' ? '§ 7 · ' : ''}get started</p>
          <h2 className="text-[clamp(1.7rem,3.2vw,2.5rem)]">{SECTION_TITLES[cog].cta}</h2>
          <p className="tf-muted mt-3">{lines[cog]}</p>
          <p className="tf-muted mt-4 text-sm">
            Or write to{' '}
            <a className="tf-accent underline" href={`mailto:${BRAND.email}`}>
              {BRAND.email}
            </a>
          </p>
        </div>
        <ContactForm profile={profile} />
      </div>
    </section>
  );
}
