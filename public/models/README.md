# Bud models

Production cannabis bud GLBs (CGTrader photogrammetry, optimized for web).
All three share an identical bounding box (`[-1.3094, -1.8894, -1.3469]` → `[1.3094, 1.8894, 1.3469]`) so progressive LOD swaps have zero position/scale jump.

| File | Tris | Maps | Size |
| --- | --- | --- | --- |
| `bud-fast.glb` | ~70k | 1K WebP diffuse / normal / roughness | ~1.64 MB |
| `bud-hq-mobile.glb` | 212,872 | 2K WebP diffuse + normal, 1K roughness | ~5.33 MB |
| `bud-hq-desktop.glb` | 212,872 | 4K WebP diffuse + normal, 2K roughness | ~10.94 MB |

All are glTF 2.0 with:

- `KHR_draco_mesh_compression` (required)
- `EXT_texture_webp` (required)
- +Y up, stem at bottom, centered at origin
- Opaque double-sided PBR (baseColor + normal + metallicRoughness; `metallicFactor: 0`)
- Derived subtle trichome roughness map for frost-tip sheen

## Decoder files

Draco WASM/JS decoders are vendored at `/public/draco/` (from `three/examples/jsm/libs/draco/gltf/`).  
`useGLTF` is configured with `DRACO_DECODER_PATH = withBase('/draco/')` so decoding works offline and in CI without the Google CDN.

## App wiring

See `src/components/scene/modelConfig.ts` and `BudModel.tsx`.  
The scene always loads `bud-fast.glb` first, then silently swaps to `bud-hq-mobile.glb` (narrow / coarse pointer) or `bud-hq-desktop.glb` (desktop). The procedural bud remains only as a Suspense / error fallback.
