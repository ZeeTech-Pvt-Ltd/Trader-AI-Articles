// Browser-only data loader (moved from src/data/reviews/archive.js).
// Used only by the client-side search island, which fetches the public
// manifest lazily on first use.
import { buildArchive } from '../data/reviews/archive.js'

const manifestCache = new Map()
export function loadManifest(url = '/manifest.json') {
  // Per-URL cache: StrictMode double-effects and re-navigations share one
  // fetch. The default is public/manifest.json (written by the generator);
  // locale pages pass their own /translations/<lang>.manifest.json.
  if (!manifestCache.has(url)) {
    manifestCache.set(
      url,
      fetch(url)
        .then((res) => {
          if (!res.ok) throw new Error(`manifest ${res.status}`)
          return res.json()
        })
        .then((manifest) => buildArchive(manifest.articles ?? [])),
    )
  }
  return manifestCache.get(url)
}
