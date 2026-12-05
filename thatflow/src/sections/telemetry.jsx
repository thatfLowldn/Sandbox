import { useEffect, useMemo, useState } from 'react';
import { SECTION_TITLES } from '../data/copy.js';
import { Dfn, Panel, SectionHeading } from '../components/ui.jsx';

const VIEWS = {
  cycle: { label: 'cycle time', unit: 'h', base: 18, spread: 6, good: 'down' },
  queue: { label: 'queue depth', unit: '', base: 42, spread: 14, good: 'down' },
  flow: { label: 'flow efficiency', unit: '%', base: 64, spread: 8, good: 'up' },
};

const TEAM = ['Ana', 'Kofi', 'Mei', 'Ravi', 'Sam'];

function seedSeries(view) {
  const { base, spread } = VIEWS[view];
  return Array.from({ length: 32 }, (_, i) => base + Math.sin(i / 3) * spread * 0.5 + (Math.random() - 0.5) * spread * 0.6);
}

function Sparkline({ data, height = 70 }) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const pts = data.map((v, i) => [(i / (data.length - 1)) * 100, height - ((v - min) / (max - min || 1)) * (height - 8) - 4]);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
  const last = pts[pts.length - 1];
  return (
    <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" className="h-[70px] w-full" aria-hidden="true">
      <path d={`${d} L100,${height} L0,${height} Z`} fill="var(--accent)" opacity="0.12" />
      <path d={d} fill="none" stroke="var(--accent)" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
      <circle cx={last[0]} cy={last[1]} r="1.6" fill="var(--accent)" />
    </svg>
  );
}

export function TelemetryWidget({ compact = false }) {
  const [view, setView] = useState('cycle');
  const [series, setSeries] = useState(() => ({ cycle: seedSeries('cycle'), queue: seedSeries('queue'), flow: seedSeries('flow') }));
  const [load, setLoad] = useState(() => TEAM.map(() => 2 + Math.round(Math.random() * 5)));

  useEffect(() => {
    const id = window.setInterval(() => {
      setSeries((s) =>
        Object.fromEntries(
          Object.entries(s).map(([k, arr]) => {
            const { base, spread } = VIEWS[k];
            const prev = arr[arr.length - 1];
            const next = Math.max(1, prev + (base - prev) * 0.18 + (Math.random() - 0.5) * spread * 0.55);
            return [k, [...arr.slice(1), next]];
          }),
        ),
      );
      setLoad((l) => l.map((v) => Math.max(0, Math.min(9, v + Math.round((Math.random() - 0.5) * 2)))));
    }, 1400);
    return () => window.clearInterval(id);
  }, []);

  const data = series[view];
  const current = data[data.length - 1];
  const prev = data[data.length - 8];
  const delta = ((current - prev) / prev) * 100;
  const improving = VIEWS[view].good === 'down' ? delta < 0 : delta > 0;
  const hot = useMemo(() => load.map((v, i) => ({ name: TEAM[i], v })).filter((p) => p.v >= 7), [load]);

  return (
    <Panel
      title="live ops · sample feed"
      right={
        <span className="tf-mono inline-flex items-center gap-1.5 text-[0.7rem]">
          <span className="tf-pulse inline-block h-2 w-2 rounded-full bg-[color:var(--accent)]" /> streaming
        </span>
      }
    >
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Metric">
        {Object.entries(VIEWS).map(([k, v]) => (
          <button key={k} type="button" className="tf-chip" aria-pressed={view === k} onClick={() => setView(k)}>
            {v.label}
          </button>
        ))}
      </div>
      <div className="flex items-baseline gap-3">
        <span className="tf-heading text-[2.2rem]">
          {current.toFixed(view === 'queue' ? 0 : 1)}
          <span className="tf-muted text-base">{VIEWS[view].unit}</span>
        </span>
        <span className="tf-mono text-sm" style={{ color: improving ? 'var(--accent)' : 'var(--text-muted)' }}>
          {delta > 0 ? '▲' : '▼'} {Math.abs(delta).toFixed(1)}% vs 10 min ago
        </span>
      </div>
      <Sparkline data={data} />
      {!compact && (
        <div className="mt-4">
          <p className="tf-label mb-2">
            <Dfn term="wip">WIP</Dfn> per person
          </p>
          <div className="grid grid-cols-5 gap-2">
            {load.map((v, i) => (
              <div key={TEAM[i]} className="text-center">
                <div className="relative mx-auto h-16 w-full max-w-[2.5rem] overflow-hidden rounded-[var(--radius)] bg-[color:var(--border-color)]">
                  <div
                    className="absolute inset-x-0 bottom-0 transition-all duration-700"
                    style={{ height: `${(v / 9) * 100}%`, background: v >= 7 ? 'var(--accent-2)' : 'var(--accent)' }}
                  />
                </div>
                <span className="tf-mono mt-1 block text-[0.7rem]">{TEAM[i]}</span>
              </div>
            ))}
          </div>
          <p className="tf-footnote mt-3 text-sm" aria-live="polite">
            {hot.length
              ? `${hot.map((p) => p.name).join(' and ')} ${hot.length > 1 ? 'are' : 'is'} over the WIP limit. New requests route to the next free person.`
              : 'Load is balanced. No reroutes needed right now.'}
          </p>
        </div>
      )}
    </Panel>
  );
}

export function Telemetry({ profile, variant }) {
  const cog = profile.axes.cognitive.id;
  return (
    <section className="tf-section" data-section="telemetry" id="telemetry">
      <SectionHeading
        eyebrow={variant === 'study' ? '§ 3' : 'live ops & telemetry'}
        title={SECTION_TITLES[cog].telemetry}
        intro={
          <>
            Every workflow step emits timing events. The board shows <Dfn term="cycle time" />, queue depth and load per person, and reroutes work when
            someone is overloaded. This one runs on sample data.
          </>
        }
      />
      <TelemetryWidget />
    </section>
  );
}
