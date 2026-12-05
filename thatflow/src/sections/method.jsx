import { useState } from 'react';
import { OFFERINGS, SYSTEM_EDGES, SYSTEM_NODES } from '../data/business.js';
import { METHOD_CONTENT, SECTION_TITLES } from '../data/copy.js';
import { Dfn, Panel, SectionHeading } from '../components/ui.jsx';

function Outcomes({ compact }) {
  const { outcomes } = METHOD_CONTENT.A;
  return (
    <div className="tf-stack">
      {outcomes.map((o, i) => (
        <div key={o.before} className={`grid gap-3 ${compact ? '' : 'md:grid-cols-[1fr_auto_1fr]'} items-center`}>
          <div className="tf-surface tf-transition p-[var(--density-pad)]">
            <p className="tf-label mb-1">today</p>
            <p className="tf-muted">{o.before}</p>
          </div>
          {!compact && (
            <span className="tf-accent tf-heading hidden text-2xl md:block" aria-hidden="true">
              →
            </span>
          )}
          <div className="tf-card tf-transition" style={{ borderColor: 'var(--accent)' }}>
            <p className="tf-label tf-accent mb-1">day {30 * (i + 1)}</p>
            <p className="font-medium">{o.after}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function Benchmarks({ compact }) {
  const { benchmarks, layers } = METHOD_CONTENT.B;
  return (
    <div className="tf-stack">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-[0.95rem]">
          <thead>
            <tr className="tf-label">
              <th className="border-b border-[color:var(--border-color)] py-2 pr-4 font-normal">metric</th>
              <th className="border-b border-[color:var(--border-color)] py-2 pr-4 font-normal">value</th>
              {!compact && <th className="border-b border-[color:var(--border-color)] py-2 font-normal">method</th>}
            </tr>
          </thead>
          <tbody>
            {benchmarks.map((b) => (
              <tr key={b.metric}>
                <td className="border-b border-[color:var(--border-color)] py-2 pr-4">{b.metric}</td>
                <td className="tf-mono tf-accent border-b border-[color:var(--border-color)] py-2 pr-4 font-semibold">{b.value}</td>
                {!compact && <td className="tf-muted border-b border-[color:var(--border-color)] py-2 text-sm">{b.note}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!compact && (
        <div className="grid gap-[var(--density-gap)] sm:grid-cols-2">
          {layers.map((l, i) => (
            <Panel key={l.name} title={`layer ${i + 1} · ${l.name}`}>
              <p className="tf-muted text-[0.95rem]">{l.detail}</p>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}

function QuickStart({ compact }) {
  const { checklist, snippet } = METHOD_CONTENT.C;
  const [done, setDone] = useState(() => checklist.map(() => false));
  const count = done.filter(Boolean).length;
  return (
    <div className={`grid gap-[var(--density-gap)] ${compact ? '' : 'lg:grid-cols-[1.2fr_1fr]'}`}>
      <div className="tf-stack">
        <div className="flex items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[color:var(--border-color)]">
            <div className="h-full bg-[color:var(--accent)] transition-all duration-500" style={{ width: `${(count / checklist.length) * 100}%` }} />
          </div>
          <span className="tf-mono text-sm">
            {count}/{checklist.length}
          </span>
        </div>
        {checklist.map((c, i) => (
          <label key={c.title} className="tf-card tf-transition flex cursor-pointer gap-3">
            <input
              type="checkbox"
              className="mt-1.5 h-4 w-4 shrink-0 accent-[color:var(--accent)]"
              checked={done[i]}
              onChange={() => setDone((d) => d.map((v, j) => (j === i ? !v : v)))}
            />
            <span>
              <span className={`tf-heading block text-[1.05rem] ${done[i] ? 'line-through opacity-60' : ''}`}>
                {i + 1}. {c.title}
              </span>
              <span className="tf-muted block text-[0.95rem]">{c.detail}</span>
            </span>
          </label>
        ))}
      </div>
      {!compact && (
        <Panel title="sample workflow · invoice-approval.flow">
          <pre className="tf-mono overflow-x-auto text-[0.82rem] leading-relaxed">
            <code>{snippet}</code>
          </pre>
          <p className="tf-muted mt-3 text-sm">
            Routing is <Dfn term="adaptive template">learned</Dfn>, so approvers are picked from who actually approved similar deals last month.
          </p>
        </Panel>
      )}
    </div>
  );
}

function SystemsMap({ compact }) {
  const [hover, setHover] = useState(null);
  const [picked, setPicked] = useState('you-workflows');
  const byId = Object.fromEntries(SYSTEM_NODES.map((n) => [n.id, n]));
  const isLinked = (a, b) => hover && (a === hover || b === hover);
  const edgeKey = (a, b) => `${a}-${b}`;
  const labelFor = (id) => OFFERINGS.find((o) => o.id === id)?.name ?? 'Your team';
  const pickedNodes = picked.split('-');

  return (
    <div className={`grid gap-[var(--density-gap)] ${compact ? '' : 'lg:grid-cols-[1.4fr_1fr]'}`}>
      <div className="tf-surface tf-transition relative aspect-[4/3] w-full overflow-hidden">
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" role="img" aria-label="How the thatflow modules connect">
          {SYSTEM_EDGES.map(([a, b]) => {
            const key = edgeKey(a, b);
            const active = picked === key || isLinked(a, b);
            return (
              <g key={key} className="cursor-pointer" onClick={() => setPicked(key)}>
                <line x1={byId[a].x} y1={byId[a].y} x2={byId[b].x} y2={byId[b].y} stroke="transparent" strokeWidth="5" />
                <line
                  x1={byId[a].x}
                  y1={byId[a].y}
                  x2={byId[b].x}
                  y2={byId[b].y}
                  stroke={active ? 'var(--accent)' : 'var(--border-color)'}
                  strokeWidth={active ? 0.9 : 0.5}
                  strokeDasharray={active ? '0' : '1.5 1.2'}
                  style={{ transition: 'stroke 300ms, stroke-width 300ms' }}
                />
              </g>
            );
          })}
          {SYSTEM_NODES.map((n) => {
            const on = hover === n.id || pickedNodes.includes(n.id);
            return (
              <g
                key={n.id}
                tabIndex={0}
                role="button"
                aria-label={labelFor(n.id)}
                className="cursor-pointer outline-none"
                onMouseEnter={() => setHover(n.id)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(n.id)}
                onBlur={() => setHover(null)}
                onClick={() => {
                  const first = SYSTEM_EDGES.find(([a, b]) => a === n.id || b === n.id);
                  if (first) setPicked(edgeKey(...first));
                }}
              >
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={n.id === 'you' ? 7 : 5.5}
                  fill={on ? 'var(--accent)' : 'var(--bg-elevated)'}
                  stroke="var(--accent)"
                  strokeWidth="0.8"
                  style={{ transition: 'fill 300ms' }}
                />
                <text
                  x={n.x}
                  y={n.y + (n.id === 'you' ? 12 : 10)}
                  textAnchor="middle"
                  fontSize="3.6"
                  fill="var(--text-primary)"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {n.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <Panel title="connection" aria-live="polite">
        <p className="tf-heading text-[1.1rem]">
          {labelFor(pickedNodes[0])} <span className="tf-accent">↔</span> {labelFor(pickedNodes[1])}
        </p>
        <p className="tf-muted mt-2">{METHOD_CONTENT.D.edges[picked]}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {SYSTEM_EDGES.map(([a, b]) => (
            <button key={edgeKey(a, b)} type="button" className="tf-chip" aria-pressed={picked === edgeKey(a, b)} onClick={() => setPicked(edgeKey(a, b))}>
              {byId[a].label} · {byId[b].label}
            </button>
          ))}
        </div>
      </Panel>
    </div>
  );
}

const BODIES = { A: Outcomes, B: Benchmarks, C: QuickStart, D: SystemsMap };

export function MethodBody({ profile, compact = false }) {
  const Body = BODIES[profile.axes.cognitive.id];
  return <Body compact={compact} />;
}

export function Method({ profile, variant }) {
  const cog = profile.axes.cognitive.id;
  return (
    <section className="tf-section" data-section="method" id="method">
      <SectionHeading eyebrow={variant === 'study' ? '§ 2' : 'method'} title={SECTION_TITLES[cog].method} intro={METHOD_CONTENT[cog].intro} />
      <MethodBody profile={profile} />
    </section>
  );
}
