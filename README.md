# Blooming Earth

Brand showcase landing page for **Blooming Earth**, a premium cannabis dispensary. Single scrolling experience with a React Three Fiber bud scene, GSAP scroll transitions, and a 21+ age attestation gate.

## Stack

- React 19 + TypeScript + Vite
- React Router (ready for future routes such as a gated products page)
- React Three Fiber + drei
- GSAP ScrollTrigger + Lenis smooth scrolling
- Vitest + React Testing Library
- ESLint + Prettier

## Getting started

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

### Scripts

| Command           | Description                    |
| ----------------- | ------------------------------ |
| `npm run dev`     | Start the Vite dev server      |
| `npm run build`   | Typecheck and production build |
| `npm run preview` | Preview the production build   |
| `npm run test`    | Run unit tests once            |
| `npm run lint`    | ESLint                         |
| `npm run format`  | Format with Prettier           |

## Age gate (21+)

On first visit, a full-screen self-attestation asks whether the visitor is 21 or older.

- **Yes** stores `{ verified: true, verifiedAt }` in `localStorage` under `blooming-earth.age-verified` for **30 days**, then reveals the site.
- **No** shows a polite denial and keeps the gate closed.
- Focus is trapped in the dialog; Escape does not dismiss it.
- Page `<title>` / meta / Open Graph tags live in `index.html` so crawlers still see SEO content.
- The 3D scene begins lazy-loading immediately behind the gate so attestation does not block the WebGL bundle.

## Swapping the 3D bud model

The scene uses a procedural placeholder by default (`src/components/scene/ProceduralBud.tsx`).

1. Drop a freely licensed GLB at `public/models/bud.glb` (Draco or Meshopt compression is fine).
2. Edit `src/components/scene/modelConfig.ts`:

```ts
export const USE_EXTERNAL_GLB = true
export const BUD_MODEL_URL = '/models/bud.glb'
```

`BudModel` loads via `useGLTF(url, true, true)` (Draco + Meshopt). See `public/models/README.md`.

### Model credit

No third-party GLB is bundled yet. The current bud is an original procedural Three.js placeholder. If you later add a CC-BY asset, credit the author here and keep the license file with the model.

## Design tokens

CSS custom properties live in `src/styles/tokens.css` (near-black charcoal, deep teal, ivory, gold, sage). Headlines use **Cormorant Garamond**; UI text uses **DM Sans** (Fontsource).

## Project layout

```
src/
  components/age-gate/   # 21+ attestation
  components/hero/       # Hero + botanical SVG draw-in
  components/scene/      # R3F canvas, bud model, scroll state
  components/sections/   # Story, Craft, Strains, Visit
  pages/HomePage.tsx
  routes/AppRouter.tsx   # Add future pages here
public/models/           # Drop production bud.glb here
public/images/           # Poster / OG / logo copies
```

## Accessibility & performance notes

- Semantic landmarks and keyboard-navigable nav / age gate
- `prefers-reduced-motion` and missing WebGL fall back to the static hero poster
- Mobile caps DPR and disables heavier effects (environment / contact shadows)
- Strain cards and visit details use clearly marked placeholders (no prices)

## License

See repository `LICENSE`. Brand assets (logo, mockup-derived poster) are project-owned; do not redistribute separately without permission.
