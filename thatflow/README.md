# thatflow · adaptive marketing site

A React + Vite + Tailwind site for **thatflow** that reshapes itself around each visitor.

1. **Three questions, 64 personas.** Cognitive style (A–D) × visual skin (1–4) × layout pacing (X/Y/Z/W).
   `src/data/personaMatrix.js` builds `PERSONA_MATRIX`, all 64 keys from `A1X` to `D4W`, each with an
   archetype name, hero copy, CTA labels and a token set (`skin`, `layout`, `density`, `accentColor`,
   `fontPair`, `borderStyle`, `sectionOrder`). Switching is a lookup, no network.
2. **Live mutation engine.** Section dwell, clicks and scroll speed feed `evaluateBehaviour`
   (`src/engine/heuristics.js`). Sections that hold attention move up; fast skimming tightens spacing and
   offers TL;DR mode. The **Tune my flow** bar parses phrases like "make it easier on my eyes",
   "show me technical specs" or "I'm ready to buy" into state patches instantly.
3. **Optional WebLLM.** In the Flow State Inspector (bottom right) → *engine*, switch on
   `Qwen2.5-0.5B-Instruct-q4f16_1-MLC`. It loads on demand (≈400 MB, WebGPU only), answers in
   schema-constrained JSON, and every value is validated before touching the UI. Heuristics answer first,
   so nothing waits on the model.

## Run

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # static output in dist/ (relative paths, works from any sub-folder)
npm run check:matrix # asserts 64 personas, 64 unique archetypes, complete tokens
```

## Testing personas

- Top bar: three selectors plus **shuffle**. The code chip reopens the questions.
- Inspector → **64 grid**: one click previews any persona. **json** shows the live state object.
- Links: `#p=B4Y` opens a persona directly.

## Where to edit

| What | File |
|---|---|
| Prices, stats, offerings, FAQ, contact email | `src/data/business.js` |
| Hero copy (16 variants), section titles, archetype names | `src/data/copy.js` |
| Skin colours, fonts, accents, contrast overlays | `src/data/skins.js` |
| Skin-specific component styling | `src/index.css` |
| Prompt rules and behaviour thresholds | `src/engine/heuristics.js` |

The figures in `business.js` (41% fewer handoffs, pricing tiers, benchmarks) are sample values.
Replace them with real client numbers before launch. The contact form opens a pre-filled email
to `BRAND.email`, so it works without a backend.
