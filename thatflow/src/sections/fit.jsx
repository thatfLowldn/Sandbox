import { useState } from 'react';
import { COMPARISON_ROWS, PRICING, PROS_CONS, ROI_DEFAULTS } from '../data/business.js';
import { SECTION_TITLES } from '../data/copy.js';
import { Panel, SectionHeading, scrollToSection } from '../components/ui.jsx';

const gbp = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 });

export function recommendTier(team) {
  return PRICING.find((p) => team >= p.seats[0] && team <= p.seats[1]) ?? PRICING[PRICING.length - 1];
}

export function RoiCalculator({ compact = false }) {
  const [team, setTeam] = useState(ROI_DEFAULTS.team);
  const [hours, setHours] = useState(ROI_DEFAULTS.hoursPerWeek);
  const [rate, setRate] = useState(ROI_DEFAULTS.hourlyCost);
  const weeklyHours = team * hours * ROI_DEFAULTS.recoveryRate;
  const annualValue = weeklyHours * rate * 46;
  const tier = recommendTier(team);
  const monthlyFee = Number(tier.price.replace(/[^\d]/g, '')) || null;
  const paybackWeeks = monthlyFee ? Math.max(1, Math.round((monthlyFee * 3) / (weeklyHours * rate))) : null;

  const field = (label, value, set, min, max, step, suffix, prefix = '') => (
    <label className="block">
      <span className="flex justify-between text-[0.92rem]">
        <span>{label}</span>
        <span className="tf-mono tf-accent font-semibold">
          {prefix}
          {value}
          {suffix}
        </span>
      </span>
      <input type="range" className="tf-range mt-1" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} />
    </label>
  );

  return (
    <Panel title="fit & roi calculator">
      <div className={`grid gap-[var(--density-gap)] ${compact ? '' : 'md:grid-cols-2'}`}>
        <div className="tf-stack">
          {field('People on the team', team, setTeam, 3, 400, 1, '')}
          {field('Hours each per week on repetitive ops', hours, setHours, 1, 20, 1, 'h')}
          {field('Loaded hourly cost', rate, setRate, 20, 150, 5, '', '£')}
        </div>
        <div className="tf-surface tf-transition p-[var(--density-pad)]" aria-live="polite">
          <p className="tf-label">hours back each week</p>
          <p className="tf-heading text-[2.2rem]">{Math.round(weeklyHours)}h</p>
          <p className="tf-label mt-2">value per year</p>
          <p className="tf-heading tf-accent text-[1.7rem]">{gbp.format(annualValue)}</p>
          <hr className="tf-divider my-3" />
          <p className="text-[0.95rem]">
            Best fit: <strong>{tier.name}</strong>
            {paybackWeeks ? ` · pays back a quarter’s fees in about ${paybackWeeks} weeks` : ' · scoped in the audit'}
          </p>
          <button type="button" className="tf-btn mt-3 w-full" onClick={() => scrollToSection('cta')}>
            {tier.cta}
          </button>
        </div>
      </div>
      <p className="tf-muted mt-3 text-xs">
        Assumes {Math.round(ROI_DEFAULTS.recoveryRate * 100)}% of repetitive hours recovered over 46 working weeks, the same rate we use when scoping.
      </p>
    </Panel>
  );
}

export function ComparisonMatrix() {
  return (
    <div className="tf-panel tf-transition overflow-x-auto">
      <table className="w-full min-w-[36rem] border-collapse text-left text-[0.93rem]">
        <thead>
          <tr>
            <th className="tf-label p-3 font-normal" scope="col" />
            <th className="p-3" scope="col" style={{ background: 'color-mix(in srgb, var(--accent) 12%, transparent)' }}>
              <span className="tf-heading tf-accent">thatflow</span>
            </th>
            <th className="tf-label p-3 font-normal" scope="col">
              template saas
            </th>
            <th className="tf-label p-3 font-normal" scope="col">
              build in-house
            </th>
          </tr>
        </thead>
        <tbody>
          {COMPARISON_ROWS.map((r) => (
            <tr key={r.label} className="border-t border-[color:var(--border-color)]">
              <th scope="row" className="p-3 font-medium">
                {r.label}
              </th>
              <td className="p-3 font-semibold" style={{ background: 'color-mix(in srgb, var(--accent) 7%, transparent)' }}>
                {r.thatflow}
              </td>
              <td className="tf-muted p-3">{r.template}</td>
              <td className="tf-muted p-3">{r.inhouse}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ProsCons() {
  return (
    <div className="grid gap-[var(--density-gap)] md:grid-cols-2">
      <div className="tf-card tf-transition">
        <p className="tf-label tf-accent mb-2">why teams pick us</p>
        <ul className="space-y-2">
          {PROS_CONS.pros.map((p) => (
            <li key={p} className="flex gap-2">
              <span className="tf-accent" aria-hidden="true">
                ✓
              </span>
              {p}
            </li>
          ))}
        </ul>
      </div>
      <div className="tf-card tf-transition">
        <p className="tf-label mb-2">worth knowing</p>
        <ul className="space-y-2">
          {PROS_CONS.cons.map((p) => (
            <li key={p} className="tf-muted flex gap-2">
              <span aria-hidden="true">–</span>
              {p}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Fit({ profile, variant }) {
  const cog = profile.axes.cognitive.id;
  return (
    <section className="tf-section" data-section="fit" id="fit">
      <SectionHeading
        eyebrow={variant === 'study' ? '§ 4' : 'fit'}
        title={SECTION_TITLES[cog].fit}
        intro="Move the sliders to your team. The numbers update as you go."
      />
      <div className="tf-stack">
        <RoiCalculator />
        <ComparisonMatrix />
        <ProsCons />
      </div>
    </section>
  );
}
