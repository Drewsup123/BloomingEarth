# Bud models

Production cannabis bud GLBs (CGTrader photogrammetry, optimized for web):

| File | Tris | Maps | Size |
| --- | --- | --- | --- |
| `bud-desktop.glb` | 212,872 | 2048×2048 WebP diffuse + normal | ~4.9 MB |
| `bud-mobile.glb` | 70,258 | 1024×1024 WebP diffuse + normal | ~1.3 MB |

Both are glTF 2.0 with:

- `KHR_draco_mesh_compression` (required)
- `EXT_texture_webp` (required)
- +Y up, stem at bottom, centered at origin
- Bounding box ≈ 2.62 × 3.78 × 2.69 units
- Opaque double-sided PBR (baseColor + normal; metallic 0, roughness 1)

## Decoder files

Draco WASM/JS decoders are vendored at `/public/draco/` (from `three/examples/jsm/libs/draco/gltf/`).  
`useGLTF` is configured with `DRACO_DECODER_PATH = '/draco/'` so decoding works offline and in CI without the Google CDN.

## App wiring

See `src/components/scene/modelConfig.ts` and `BudModel.tsx`.  
Desktop loads `bud-desktop.glb`; viewports under 768px or coarse pointers load `bud-mobile.glb`. The procedural bud remains only as a Suspense / error fallback.
