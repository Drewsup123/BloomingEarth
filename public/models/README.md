# Bud model swap

Place the production cannabis bud GLB here as `bud.glb`.

Then open `src/components/scene/modelConfig.ts` and set:

```ts
export const USE_EXTERNAL_GLB = true
export const BUD_MODEL_URL = '/models/bud.glb'
```

Draco and Meshopt compressed GLBs are supported through `@react-three/drei` `useGLTF(url, true, true)`.

Until a file is provided, the scene uses the procedural placeholder in `ProceduralBud.tsx`.
