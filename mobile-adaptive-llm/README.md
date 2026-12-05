# Adaptive UI with an on-device LLM (mobile test)

One HTML file. A quantised small model (Qwen2.5 0.5B or SmolLM2 360M, 4-bit, via
[WebLLM](https://github.com/mlc-ai/web-llm) on WebGPU) watches how you use the page
and returns a strict JSON decision that restyles it. Nothing is sent to a server.

## What it tests

**Two ways to trigger an adaptation**

- **Typed request** (the original concept): "dark mode and bigger text", "show me dev tools".
- **Auto-adapt from behaviour**: every ~12 s (after at least 6 new interactions), or
  straight away on a pinch zoom or a rage tap.

**Signals the model gets** (shown live in the Debug sheet)

| Signal | How it's measured | Intended effect |
|---|---|---|
| `topInterest` | card dwell time (≥60% on screen) + taps + "Details" opens | move that card to the top, tailor headline |
| `zoomedIn` | `visualViewport.scale > 1.15` | text ≥ 19px, comfortable spacing |
| `rageTaps` | 3 taps within 700 ms and 40 px | same as zoom |
| `skimming` | average scroll speed > 1400 px/s | compact density, 2-line previews |
| `likelyThumb` | mean x of recent taps | moves the Adapt button to that side |
| `prefersDark`, `isNight` | media query, local hour | dark theme |

**What the model controls** (JSON schema, grammar-constrained): `reason`, `theme`,
`fontSizePx` (14–24), `density`, `thumbSide`, `priorityTag`, `customHeadline`.
Every value is checked against an allowlist and clamped before it touches the DOM,
and the headline is set with `textContent`, so a bad generation can't break or
inject into the page.

**Baseline**: a hand-written rules engine encodes the same policy as the prompt.
It runs when WebGPU is missing, and on every LLM call so the Debug sheet can show
"LLM vs rules: n/5 fields match". That's the number to watch when you're deciding
whether the model adds anything over plain `if` statements.

## Running it on a phone

WebGPU needs a **secure context** (HTTPS or `localhost`). Opening the file from disk won't work.

- **Supported**: iOS/iPadOS 26+ Safari, Android Chrome 121+ (most recent Pixel/Samsung
  devices). Without WebGPU the page falls back to rules-only and says so.
- **GitHub Pages (set up in this repo)**: Settings → Pages → Source "Deploy from a branch" →
  branch `claude/adaptive-website-quantized-llms-d2uyf0`, folder `/ (root)` → Save. After a
  minute it's live at `https://thatflowldn.github.io/Sandbox/mobile-adaptive-llm/`.
- **Other hosts**: serve the folder over HTTPS (GitHub Pages, Netlify drop, Cloudflare Pages),
  or locally with `npx serve mobile-adaptive-llm` and a tunnel (`cloudflared tunnel --url http://localhost:3000`).
- **Android over USB**: `adb reverse tcp:3000 tcp:3000`, then open `http://localhost:3000`
  on the phone (localhost counts as secure) and inspect it at `chrome://inspect`.

The first load downloads ~200–400 MB of weights (it asks first; use Wi-Fi). Later
loads come from the browser cache. If loading fails on a phone it's usually GPU
memory: try SmolLM2. On GPUs without `shader-f16` the page picks the `q4f32` build
automatically.

## Things to try

1. Load the model, then scroll slowly and open "Details" on Security twice. Within
   ~12 s Security should move to the top with a new headline.
2. Pinch-zoom on any paragraph. Text should grow without you asking.
3. Flick quickly top to bottom a few times. Density should go compact.
4. Tap mostly with your left thumb. The Adapt button should move left.
5. Type "light mode please, smaller text" to check that requests override behaviour.

Open **Debug** to see the exact prompt, raw model output, latency, decode tok/s and
how often the LLM agrees with the rules. In the browser console,
`adaptiveTest.adapt("manual", "bigger text")` runs one adaptation by hand.
