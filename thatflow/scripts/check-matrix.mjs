// Verifies the persona matrix: 64 unique keys, unique archetype names, complete tokens and copy.
import { PERSONA_MATRIX, SECTION_IDS, composeProfile } from '../src/data/personaMatrix.js';

const codes = Object.keys(PERSONA_MATRIX);
const names = new Set(codes.map((c) => PERSONA_MATRIX[c].archetype));
const problems = [];
if (codes.length !== 64) problems.push(`expected 64 personas, found ${codes.length}`);
if (names.size !== 64) problems.push(`expected 64 unique archetypes, found ${names.size}`);
for (const code of codes) {
  const p = PERSONA_MATRIX[code];
  for (const k of ['skin', 'layout', 'density', 'accentColor', 'fontPair', 'borderStyle', 'sectionOrder']) {
    if (p.tokens[k] == null) problems.push(`${code} missing token ${k}`);
  }
  for (const k of ['headline', 'sub', 'primary', 'secondary']) if (!p.hero[k]) problems.push(`${code} missing hero.${k}`);
  if (p.tokens.sectionOrder.some((id) => !SECTION_IDS.includes(id))) problems.push(`${code} has unknown section`);
  const prof = composeProfile(code);
  if (!prof.cssVars['--bg-primary'] || !prof.cssVars['--accent']) problems.push(`${code} missing css vars`);
  const copy = JSON.stringify(p.hero);
  if (/[—–]/.test(copy)) problems.push(`${code} hero copy contains a long dash`);
}
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`ok: ${codes.length} personas, ${names.size} unique archetypes`);
console.log(['A1X', 'B3Y', 'C2Z', 'D4W'].map((c) => `${c}: ${PERSONA_MATRIX[c].archetype}`).join('\n'));
