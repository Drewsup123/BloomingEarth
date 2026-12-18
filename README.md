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

## GitHub Pages demo

Live demo (after the deploy workflow runs on `main`):
[https://drewsup123.github.io/BloomingEarth/](https://drewsup123.github.io/BloomingEarth/)

**One-time repo setting:** Settings → Pages → Source: **GitHub Actions**.

The workflow (`.github/workflows/deploy-pages.yml`) builds with `VITE_BASE_PATH=/BloomingEarth/` so asset and router paths work under the `/BloomingEarth/` subpath. Local `npm run build` / `npm run dev` keep `base` at `/`.

To preview a Pages-style build locally:

```bash
VITE_BASE_PATH=/BloomingEarth/ npm run build
VITE_BASE_PATH=/BloomingEarth/ npm run preview
# open http://localhost:4173/BloomingEarth/
```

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

## 3D bud model

Production photogrammetry GLBs ship in `public/models/` (identical bbox for seamless LOD swap):

- `bud-fast.glb` (~1.64 MB, ~70k tris, 1K WebP) — instant first paint
- `bud-hq-mobile.glb` (~5.33 MB, ~213k tris, 2K diffuse/normal + 1K roughness)
- `bud-hq-desktop.glb` (~10.94 MB, ~213k tris, 4K diffuse/normal + 2K roughness)

`src/components/scene/modelConfig.ts` + `BudModel.tsx` load `bud-fast` first, then silently upgrade to mobile or desktop HQ (`< 768px` or coarse pointer → mobile HQ). Draco WASM/JS decoders are vendored at `public/draco/` and wired through `useGLTF` with a `withBase('/draco/')` path so decoding works under subpath deploys and does not depend on a CDN.

The procedural bud in `ProceduralBud.tsx` is only a Suspense / load-error fallback.

### Model credit

Purchased/optimized CGTrader photogrammetry scan (web-ready Draco + WebP). Keep licensing records with the purchase; do not redistribute the GLBs outside this project without rights clearance.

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
