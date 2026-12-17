/**
 * Prefix a public-asset path with Vite's `BASE_URL` so assets resolve under
 * subpath deploys (e.g. GitHub Pages `/BloomingEarth/`) and at `/` locally.
 */
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL
  const normalized = path.startsWith('/') ? path.slice(1) : path
  return `${base}${normalized}`
}
