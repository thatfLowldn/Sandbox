// Business content for thatflow. Edit figures, prices and contact details here;
// every layout and persona reads from this one file.

export const BRAND = {
  name: 'thatflow',
  email: 'hello@thatflow.london',
  city: 'London',
  auditLength: '45 minutes',
};

export const CTA = {
  start: 'Start Your Flow',
  audit: 'Book a Flow Audit',
};

// Headline figures. Replace with your own client numbers before launch.
export const STATS = [
  { id: 'handoffs', value: '41%', label: 'fewer manual handoffs', detail: 'median across the last 12 rollouts, measured 90 days after go-live' },
  { id: 'cycle', value: '2.3×', label: 'faster request-to-done', detail: 'cycle time from ticket opened to ticket closed' },
  { id: 'latency', value: '<120ms', label: 'p95 automation trigger', detail: 'event received to first action fired' },
  { id: 'payback', value: '11 wks', label: 'typical payback', detail: 'hours recovered × loaded hourly cost vs. fees' },
];

export const OFFERINGS = [
  {
    id: 'workflows',
    name: 'Adaptive Workflows',
    glyph: '↻',
    tags: ['automation', 'ops'],
    summary: 'Automation that learns the shortcuts your team already takes, instead of forcing a template on them.',
    frames: {
      A: 'Picture Monday without the copy-paste. Requests route themselves to whoever usually picks them up, and the busywork quietly drops off everyone’s list.',
      B: 'Event-driven runners on a queue with retries and idempotency keys. Routing rules are learned from 30 days of ticket history and re-scored weekly.',
      C: 'We map one process with you, automate the three steps that eat the most hours, then ship it to a pilot team inside two weeks.',
      D: 'Each automation is a small module with typed inputs and outputs, so the approval step in finance can be reused by procurement next quarter.',
    },
    specs: ['Queue-backed runners with retry + dead-letter', 'Learned routing, re-scored weekly', 'Slack, Teams, Jira, Linear, HubSpot and 40+ connectors'],
    steps: ['Shadow the process for a week', 'Automate the three costliest steps', 'Pilot with one team, then widen'],
    links: ['telemetry', 'architecture'],
  },
  {
    id: 'architecture',
    name: 'Flow Architecture & Design',
    glyph: '◇',
    tags: ['design', 'product'],
    summary: 'Internal tools and products designed around how people think through a task, so nobody needs a training deck.',
    frames: {
      A: 'Software that feels obvious on first use. Your team opens it and already knows where to go.',
      B: 'Task-analysis interviews, then click-path measurement against the old tool. We report time-on-task and error rate before and after.',
      C: 'Two-week design sprints. Every Friday you get a clickable build in front of real users, not a slide.',
      D: 'A shared component system that your workflows, dashboards and client portal all draw from, so one change lands everywhere.',
    },
    specs: ['Time-on-task + error-rate baselines', 'React / TypeScript component system', 'WCAG 2.2 AA by default'],
    steps: ['Interview five people who do the job', 'Prototype the riskiest screen first', 'Ship, measure, adjust every Friday'],
    links: ['workflows', 'onboarding'],
  },
  {
    id: 'telemetry',
    name: 'Live Ops & Telemetry',
    glyph: '◉',
    tags: ['data', 'ops'],
    summary: 'A live view of where work is stuck, who is overloaded and which systems are about to fall over.',
    frames: {
      A: 'You stop finding out about bottlenecks in the retro. You see them forming on Tuesday and move people before Friday.',
      B: 'Streaming metrics on cycle time, queue depth and WIP per person, with anomaly alerts on a rolling 14-day baseline.',
      C: 'We plug into the tools you already run, pick five signals that matter, and put them on one screen your leads check each morning.',
      D: 'Telemetry feeds back into the workflows, so a queue that backs up can reroute itself instead of waiting for a manager.',
    },
    specs: ['Cycle time, WIP, queue depth, error budget', 'Anomaly alerts on a 14-day rolling baseline', 'Read-only connectors, no agent installs'],
    steps: ['Connect two source systems', 'Agree five signals with your leads', 'Review the board together for a fortnight'],
    links: ['workflows', 'onboarding'],
  },
  {
    id: 'onboarding',
    name: 'Frictionless Onboarding & Pricing',
    glyph: '→',
    tags: ['pricing', 'start'],
    summary: 'A flat monthly fee, a clear scope and a first deliverable within fourteen days of saying yes.',
    frames: {
      A: 'Start small, see something real in two weeks, then decide how far you want to take it.',
      B: 'Fixed monthly tiers, no per-seat fees, cancel with 30 days notice. Payback is modelled before you sign.',
      C: 'Book an audit, get a written plan within a week, and the first automation goes live in sprint one.',
      D: 'Tiers stack. Begin with one workflow, add telemetry, then fold in design work without a new contract.',
    },
    specs: ['No per-seat pricing', '30-day rolling notice', 'Written plan within 5 working days of the audit'],
    steps: ['Book the audit', 'Approve the written plan', 'First workflow live in sprint one'],
    links: ['architecture', 'telemetry'],
  },
];

export const PRICING = [
  {
    id: 'starter',
    name: 'Starter',
    price: '£2,400',
    period: '/ month',
    for: 'Teams of 5 to 25 with one process that hurts.',
    features: ['One adaptive workflow', 'Five-signal ops board', 'Fortnightly check-in', 'Email + Slack support'],
    cta: CTA.start,
    seats: [1, 25],
  },
  {
    id: 'growth',
    name: 'Growth',
    price: '£6,800',
    period: '/ month',
    for: 'Ops-heavy teams of 25 to 150 running several handoffs.',
    features: ['Up to five workflows', 'Full Live Ops telemetry', 'Design sprint every month', 'Weekly working session', 'Named engineer + designer'],
    cta: CTA.start,
    highlight: true,
    seats: [26, 150],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    for: '150+ people, compliance requirements or several business units.',
    features: ['Unlimited workflows', 'SSO, audit log, data residency', 'Dedicated flow squad', 'Quarterly architecture review', '99.9% uptime SLA'],
    cta: CTA.audit,
    seats: [151, 100000],
  },
];

export const COMPARISON_ROWS = [
  { label: 'Adapts to existing habits', thatflow: 'Learned from your history', template: 'You adapt to it', inhouse: 'If someone has time' },
  { label: 'Time to first result', thatflow: '14 days', template: '1 to 3 months', inhouse: '3 to 6 months' },
  { label: 'Live bottleneck view', thatflow: 'Included', template: 'Add-on', inhouse: 'Separate project' },
  { label: 'Pricing model', thatflow: 'Flat monthly', template: 'Per seat', inhouse: 'Salaries + tooling' },
  { label: 'Who maintains it', thatflow: 'We do, with you', template: 'Your admins', inhouse: 'Your engineers' },
];

export const PROS_CONS = {
  pros: [
    'Starts with a process you already run, so nobody relearns their job',
    'Flat fee you can model against hours saved',
    'You own the code and the data at every tier',
  ],
  cons: [
    'Not a self-serve tool. Someone on your side needs an hour a week',
    'The first audit asks for read access to two systems',
  ],
};

export const FAQ = [
  { q: 'do we have to replace our current tools?', a: 'No. We connect to what you already run (Slack, Jira, HubSpot, Sheets, your own database) and automate around it.' },
  { q: 'what happens in the flow audit?', a: 'A 45 minute call where we walk one process end to end with the person who does it. You get a written plan with hours-at-stake within five working days.' },
  { q: 'who owns what we build?', a: 'You do. Code lives in your repository and data stays in your systems. If you leave, everything keeps running.' },
  { q: 'how is this different from a no-code tool?', a: 'Those give you a blank canvas and a template library. We watch how your team works, then design the flow around that, and we maintain it.' },
  { q: 'can we pause?', a: 'Yes. Plans run month to month with 30 days notice. Workflows we have shipped keep running.' },
];

export const GLOSSARY = {
  handoff: 'The moment a piece of work passes from one person or system to another. Most delays hide here.',
  'cycle time': 'Elapsed time from a request being opened to it being finished.',
  'flow debt': 'The pile of workarounds, copy-paste steps and side spreadsheets a team builds up when tools do not fit.',
  wip: 'Work in progress. Items started but not finished. Too much WIP per person slows everything.',
  'adaptive template': 'A workflow whose routing and defaults update from observed behaviour rather than staying fixed.',
};

// Simulated "connections" for the Explorer systems map.
export const SYSTEM_NODES = [
  { id: 'workflows', label: 'workflows', x: 22, y: 30 },
  { id: 'architecture', label: 'design', x: 74, y: 22 },
  { id: 'telemetry', label: 'telemetry', x: 78, y: 72 },
  { id: 'onboarding', label: 'onboarding', x: 26, y: 78 },
  { id: 'you', label: 'your team', x: 50, y: 50 },
];

export const SYSTEM_EDGES = [
  ['you', 'workflows'],
  ['you', 'architecture'],
  ['you', 'telemetry'],
  ['you', 'onboarding'],
  ['workflows', 'telemetry'],
  ['workflows', 'architecture'],
  ['architecture', 'onboarding'],
  ['telemetry', 'onboarding'],
];

export const ROI_DEFAULTS = {
  team: 30,
  hoursPerWeek: 6,
  hourlyCost: 45,
  recoveryRate: 0.35,
};
