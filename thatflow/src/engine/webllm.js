// Optional in-browser inference with WebLLM. Loaded on demand so the site never waits on model weights.
export const WEBLLM_MODEL = 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC';

const PATCH_SCHEMA = {
  type: 'object',
  properties: {
    cognitive: { type: 'string', enum: ['A', 'B', 'C', 'D'] },
    skin: { type: 'string', enum: ['1', '2', '3', '4'] },
    layout: { type: 'string', enum: ['X', 'Y', 'Z', 'W'] },
    density: { type: 'string', enum: ['compact', 'regular', 'airy'] },
    contrast: { type: 'string', enum: ['normal', 'soft', 'high'] },
    fontScale: { type: 'number' },
    emphasis: { type: 'string', enum: ['stats', 'offerings', 'method', 'telemetry', 'fit', 'pricing', 'faq', 'cta'] },
    reason: { type: 'string' },
  },
  required: ['cognitive', 'skin', 'layout', 'density', 'contrast', 'fontScale', 'emphasis', 'reason'],
};

const SYSTEM_PROMPT = `You adapt a marketing website to a visitor. Reply with one JSON object only.
Fields:
- cognitive: A=big-picture outcomes, B=technical data and specs, C=practical step-by-step, D=systems and connections.
- skin: 1=warm paper serif, 2=clean white minimal, 3=retro desktop gray, 4=dark glowing glass.
- layout: X=short TL;DR summary, Y=long detailed docs, Z=comparison and pricing calculator, W=card feed to browse.
- density: compact, regular or airy spacing.
- contrast: normal, soft (gentler on eyes) or high.
- fontScale: text size between 0.85 and 1.3. 1 is normal.
- emphasis: the section to move to the top: stats, offerings, method, telemetry, fit, pricing, faq or cta.
- reason: under 12 words explaining the change.
Keep the current value for anything the visitor did not ask about.`;

export function webgpuSupported() {
  return typeof navigator !== 'undefined' && 'gpu' in navigator;
}

let enginePromise = null;

export function loadEngine(onProgress) {
  if (!enginePromise) {
    enginePromise = import('@mlc-ai/web-llm')
      .then(({ CreateMLCEngine }) =>
        CreateMLCEngine(WEBLLM_MODEL, {
          initProgressCallback: (report) => onProgress?.(report),
        }),
      )
      .catch((err) => {
        enginePromise = null;
        throw err;
      });
  }
  return enginePromise;
}

export async function inferPatch(engine, text, profile, signals) {
  const { cognitive, skin, layout } = Object.fromEntries(
    Object.entries(profile.axes).map(([k, v]) => [k, v.id]),
  );
  const topSections = Object.entries(signals.dwell)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id, ms]) => `${id}:${Math.round(ms / 1000)}s`)
    .join(', ');
  const current = {
    cognitive,
    skin,
    layout,
    density: profile.tokens.density,
    contrast: profile.mutations.contrast,
    fontScale: profile.mutations.fontScale,
    emphasis: profile.mutations.emphasis ?? profile.tokens.sectionOrder[0],
  };
  const reply = await engine.chat.completions.create({
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: `Current: ${JSON.stringify(current)}\nMost-read sections: ${topSections || 'none yet'}\nVisitor says: "${text.slice(0, 240)}"`,
      },
    ],
    temperature: 0.2,
    max_tokens: 160,
    response_format: { type: 'json_object', schema: JSON.stringify(PATCH_SCHEMA) },
  });
  const content = reply.choices?.[0]?.message?.content ?? '{}';
  return JSON.parse(content);
}
