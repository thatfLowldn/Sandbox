// Copy that changes with the visitor. Hero copy is keyed by cognitive style × layout (16 variants);
// archetype names are composed from cognitive × layout adjectives and skin × cognitive nouns (64 names).
import { CTA } from './business.js';

export const HERO_COPY = {
  A: {
    X: {
      eyebrow: 'adaptive workflow studio · london',
      headline: 'work that moves on its own.',
      sub: 'We rebuild the messy middle of your operations so requests reach the right person and status updates write themselves. Fridays go back to being for actual work.',
      primary: CTA.start,
      secondary: 'see the outcomes',
    },
    Y: {
      eyebrow: 'the long read',
      headline: 'the long version of a shorter week.',
      sub: 'How thatflow turns a team’s workarounds into software that fits them, and what changes in the first ninety days. The contents list follows you down the page.',
      primary: CTA.audit,
      secondary: 'start reading',
    },
    Z: {
      eyebrow: 'before and after',
      headline: 'pick the future you can actually afford.',
      sub: 'Compare where you are now with where a thatflow rollout lands you. Run your own numbers, then choose a tier.',
      primary: CTA.audit,
      secondary: 'run the numbers',
    },
    W: {
      eyebrow: 'what clients noticed first',
      headline: 'small wins, stacked.',
      sub: 'Each card is one change a team noticed in its first month with us. Filter by what you care about and open the ones that ring true.',
      primary: CTA.start,
      secondary: 'browse the cards',
    },
  },
  B: {
    X: {
      eyebrow: 'benchmarks up front',
      headline: '41% fewer handoffs. 11 week payback.',
      sub: 'Event-driven automation and live telemetry, measured against your own baseline before we bill a second month.',
      primary: CTA.start,
      secondary: 'read the benchmarks',
    },
    Y: {
      eyebrow: 'technical reference',
      headline: 'the architecture, benchmarks and cost model.',
      sub: 'Queue design, routing model, latency budget and the ROI method we use to price a rollout. All of it, documented.',
      primary: CTA.audit,
      secondary: 'jump to architecture',
    },
    Z: {
      eyebrow: 'roi first',
      headline: 'model the payback before you talk to anyone.',
      sub: 'Plug in team size and hours lost to manual work. The calculator uses the same recovery rate we write into contracts.',
      primary: CTA.audit,
      secondary: 'open the calculator',
    },
    W: {
      eyebrow: 'metrics feed',
      headline: 'the numbers, one card at a time.',
      sub: 'Benchmarks, specs and a live sample ops feed. Filter down to the ones you would put in a board pack.',
      primary: CTA.start,
      secondary: 'filter the metrics',
    },
  },
  C: {
    X: {
      eyebrow: 'quick start',
      headline: 'first workflow live in fourteen days.',
      sub: 'Book an audit this week. We map one process, automate its three most expensive steps and hand your team something working by sprint two.',
      primary: CTA.start,
      secondary: 'see the checklist',
    },
    Y: {
      eyebrow: 'the playbook',
      headline: 'how a rollout actually runs, step by step.',
      sub: 'What we ask for on day one, what ships in week two, and the checklist your team signs off before we widen anything.',
      primary: CTA.audit,
      secondary: 'read the playbook',
    },
    Z: {
      eyebrow: 'choose a starting point',
      headline: 'three ways to start. one fits your team.',
      sub: 'Compare tiers by team size and scope, check your fit with the calculator, then book the audit that matches.',
      primary: CTA.audit,
      secondary: 'compare tiers',
    },
    W: {
      eyebrow: 'starter kit',
      headline: 'a starter kit you can poke at.',
      sub: 'Checklists, a sample automation and a live ops board. Try each card, then take the useful ones back to your team.',
      primary: CTA.start,
      secondary: 'try the cards',
    },
  },
  D: {
    X: {
      eyebrow: 'the short map',
      headline: 'everything connects. here’s the short map.',
      sub: 'Workflows feed telemetry, telemetry reroutes workflows, and design holds the two together. Four modules on one screen.',
      primary: CTA.start,
      secondary: 'explore the map',
    },
    Y: {
      eyebrow: 'field guide',
      headline: 'a field guide to the thatflow system.',
      sub: 'How each module talks to the others, which signals pass between them and where your own tools plug in.',
      primary: CTA.audit,
      secondary: 'open the guide',
    },
    Z: {
      eyebrow: 'build your stack',
      headline: 'mix the modules, see what you get.',
      sub: 'Compare tier combinations, test the fit against your team and follow the links between what each module adds.',
      primary: CTA.audit,
      secondary: 'compare stacks',
    },
    W: {
      eyebrow: 'pull a thread',
      headline: 'pull a thread. see where it goes.',
      sub: 'Every card links to two others. Filter by module, open a node and watch the pieces lean on each other.',
      primary: CTA.start,
      secondary: 'open a node',
    },
  },
};

// Section headings shift with cognitive style so the same content reads in the visitor's register.
export const SECTION_TITLES = {
  A: { stats: 'what changes', offerings: 'what we do', method: 'where it lands', telemetry: 'see it live', fit: 'is it worth it?', pricing: 'ways in', faq: 'fair questions', cta: 'start somewhere' },
  B: { stats: 'benchmarks', offerings: 'capabilities', method: 'architecture & benchmarks', telemetry: 'live telemetry', fit: 'ROI model', pricing: 'pricing', faq: 'technical FAQ', cta: 'next step' },
  C: { stats: 'what to expect', offerings: 'what we build', method: 'quick start', telemetry: 'your ops board', fit: 'find your fit', pricing: 'plans', faq: 'practical questions', cta: 'get going' },
  D: { stats: 'signals', offerings: 'the modules', method: 'systems map', telemetry: 'feedback loop', fit: 'stack builder', pricing: 'stack tiers', faq: 'edge cases', cta: 'pick a thread' },
};

export const SECTION_LABELS = {
  stats: 'Key stats',
  offerings: 'Offerings',
  method: 'Method',
  telemetry: 'Live ops',
  fit: 'Fit & ROI',
  pricing: 'Pricing',
  faq: 'FAQ',
  cta: 'Get started',
};

export const METHOD_CONTENT = {
  A: {
    intro: 'Three things our clients describe at the ninety-day mark. None of them mention software.',
    outcomes: [
      { before: 'Leads chase status in four tools every morning.', after: 'Status arrives in one message at 9am, already sorted by what is late.' },
      { before: 'New starters shadow someone for three weeks.', after: 'The workflow shows them the next step, so they are useful in week one.' },
      { before: 'Bottlenecks get discussed in the retro.', after: 'The ops board flags them on Tuesday and work is rerouted by Wednesday.' },
    ],
  },
  B: {
    intro: 'Reference figures from production rollouts. Your baseline is measured in the audit, before anything ships.',
    benchmarks: [
      { metric: 'Trigger latency (p95)', value: '118 ms', note: 'event in → first action' },
      { metric: 'Routing accuracy', value: '93.4%', note: 'vs. human triage, 30-day holdout' },
      { metric: 'Workflow uptime', value: '99.95%', note: 'trailing 12 months' },
      { metric: 'Manual handoffs removed', value: '41%', note: 'median, 12 rollouts' },
    ],
    layers: [
      { name: 'Connectors', detail: 'Read-mostly adapters for Slack, Teams, Jira, Linear, HubSpot, Postgres and REST.' },
      { name: 'Event bus', detail: 'Queue-backed, at-least-once delivery, idempotency keys on every action.' },
      { name: 'Routing model', detail: 'Gradient-boosted ranker trained on your ticket history, re-scored weekly.' },
      { name: 'Telemetry', detail: 'Cycle time, WIP and queue depth streamed to the ops board with 14-day baselines.' },
    ],
  },
  C: {
    intro: 'The same three steps every time. Tick them off as you read.',
    checklist: [
      { title: 'Book the flow audit', detail: '45 minutes with the person who runs the process. Bring read access to two systems.' },
      { title: 'Approve the written plan', detail: 'Within five working days you get hours-at-stake, the three steps we will automate and a pilot team.' },
      { title: 'Go live with the pilot', detail: 'First workflow ships in sprint one. We review it together after a fortnight before widening.' },
    ],
    snippet: `flow "invoice-approval" {
  trigger  = hubspot.deal.closed_won
  route    = learned("finance-approvers")
  sla      = "4h"
  on_late  = notify(channel: "#finance-ops")
}`,
  },
  D: {
    intro: 'Hover a node to see what it talks to. Click to read how the connection works.',
    edges: {
      'you-workflows': 'Your team’s habits train the routing. Nobody fills in a form to set it up.',
      'you-architecture': 'Interfaces are designed from interviews with the people who do the job.',
      'you-telemetry': 'Leads see load and blockers per person, updated live.',
      'you-onboarding': 'One audit, one written plan, one flat fee.',
      'workflows-telemetry': 'Every workflow step emits timing events. Telemetry spots the slow ones.',
      'workflows-architecture': 'Workflows render inside the same component system as your tools.',
      'architecture-onboarding': 'New starters learn from the interface itself, not a manual.',
      'telemetry-onboarding': 'Telemetry proves payback, which decides whether you move up a tier.',
    },
  },
};

const ADJECTIVES = {
  A: { X: 'Executive', Y: 'Long-View', Z: 'Bold', W: 'Restless' },
  B: { X: 'Metrics-First', Y: 'Systems', Z: 'Rigorous', W: 'Quantified' },
  C: { X: 'Hands-On', Y: 'Methodical', Z: 'Pragmatic', W: 'Tinkering' },
  D: { X: 'Connected', Y: 'Mapmaking', Z: 'Modular', W: 'Creative' },
};

const NOUNS = {
  1: { A: 'Editor', B: 'Correspondent', C: 'Craftsperson', D: 'Essayist' },
  2: { A: 'Strategist', B: 'Operator', C: 'Founder', D: 'Designer' },
  3: { A: 'Director', B: 'Architect', C: 'Mechanic', D: 'Hacker' },
  4: { A: 'Futurist', B: 'Engineer', C: 'Maker', D: 'Technologist' },
};

export function archetypeName(cognitive, skin, layout) {
  return `The ${ADJECTIVES[cognitive][layout]} ${NOUNS[skin][cognitive]}`;
}

const TONE = {
  A: 'outcome-led',
  B: 'evidence-led',
  C: 'step-led',
  D: 'connection-led',
};

const ROOM = {
  1: 'printed on warm paper',
  2: 'laid out in clean white space',
  3: 'framed in a studio desktop',
  4: 'lit in dark glass',
};

const PACE = {
  X: 'condensed to one screen',
  Y: 'set out in full with a contents list',
  Z: 'arranged for comparing options',
  W: 'broken into cards to explore',
};

export function archetypeTagline(cognitive, skin, layout) {
  return `${TONE[cognitive]} copy, ${ROOM[skin]}, ${PACE[layout]}.`;
}
