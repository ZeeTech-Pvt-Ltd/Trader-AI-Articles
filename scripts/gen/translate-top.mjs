// Translates the first N listing pages of reviews (newest first) into the
// site's locales using the free Google Translate endpoint, and writes them to
// src/data/translations/<lang>.json plus public/translations/<lang>.manifest.json.
// Idempotent: already-translated reviews are skipped, so re-runs only top up.
//
// Batching: whole field groups go out as single requests, joined by a rare
// delimiter; the segment-count check catches delimiter damage and falls back
// to translating each item on its own.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const LOCALES = ['nl', 'fr', 'es', 'it', 'ja', 'pt']
const PAGES = parseInt(process.argv[2] ?? '10', 10)
const PAGE_SIZE = 9
const LIMIT = PAGES * PAGE_SIZE
const SEP = '\n\u26a1\u26a1\n'

const sleep = (ms) => new Promise((res) => setTimeout(res, ms))

async function translateText(text, target) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${target}&dt=t&q=${encodeURIComponent(text)}`
  const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  const out = (data[0] ?? []).map((seg) => seg[0] ?? '').join('')
  if (!out.trim()) throw new Error('empty translation')
  return out
}

async function translateField(text, target) {
  if (!text || !text.trim()) return text
  let lastErr = null
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      return (await translateText(text, target)).trim()
    } catch (err) {
      lastErr = err
      await sleep(1800 * (attempt + 1))
    }
  }
  throw lastErr
}

async function translateList(items, target) {
  if (!items || items.length === 0) return items
  if (items.length === 1) return [await translateField(items[0], target)]
  const joined = items.join(SEP)
  const translated = await translateField(joined, target)
  const parts = translated.split(SEP).map((p) => p.trim())
  if (parts.length === items.length) return parts
  // Delimiter damaged: translate one by one.
  const out = []
  for (const item of items) out.push(await translateField(item, target))
  return out
}

async function translatePairs(pairs, target) {
  if (!pairs || pairs.length === 0) return pairs
  const strings = pairs.flatMap((p) => [p.title ?? p.q ?? '', p.text ?? p.a ?? ''])
  const parts = await translateList(strings, target)
  return pairs.map((p, i) => {
    const keys = p.title !== undefined ? ['title', 'text'] : ['q', 'a']
    return { [keys[0]]: parts[i * 2] ?? '', [keys[1]]: parts[i * 2 + 1] ?? '' }
  })
}

async function translateReview(review, target) {
  const out = {}
  const simpleKeys = ['tagline', 'deck', 'minimumDeposit', 'depositMethods', 'support', 'targetMarket', 'headline']
  const simpleVals = simpleKeys.map((k) => (typeof review[k] === 'string' ? review[k] : ''))
  const simpleParts = await translateList(simpleVals, target)
  simpleKeys.forEach((k, i) => {
    if (simpleParts[i]) out[k] = simpleParts[i]
  })

  for (const key of ['intro', 'whatItClaims', 'whatWeChecked', 'pros', 'cons', 'redFlags', 'bottomLine']) {
    if (Array.isArray(review[key])) out[key] = await translateList(review[key], target)
  }
  if (Array.isArray(review.steps)) out.steps = await translatePairs(review.steps, target)
  if (Array.isArray(review.faqs)) out.faqs = await translatePairs(review.faqs, target)
  return out
}

async function main() {
  const { readArchive, getReviewFull } = await import(
    'file://' + join(ROOT, 'src/lib/server-data.js').replace(/\\/g, '/')
  )
  const archive = await readArchive()
  const ordered = [...archive.articles].slice(0, LIMIT)
  console.log(`translating ${ordered.length} reviews (first ${PAGES} pages)`)
  const reviews = new Map()
  for (const entry of ordered) reviews.set(entry.slug, getReviewFull(entry))

  for (const locale of LOCALES) {
    const out = join(ROOT, 'src', 'data', 'translations', `${locale}.json`)
    const existing = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : {}
    const todo = ordered.filter((e) => !existing[e.slug])
    console.log(`[${locale}] ${todo.length} to translate`)

    for (const entry of todo) {
      try {
        existing[entry.slug] = await translateReview(reviews.get(entry.slug), locale)
        console.log(`  ${locale}: ${entry.slug} ok`)
      } catch (err) {
        console.error(`  ${locale}: ${entry.slug} FAILED - ${err.message}`)
      }
      await sleep(80)
    }
    mkdirSync(dirname(out), { recursive: true })
    writeFileSync(out, JSON.stringify(existing, null, 1) + '\n', 'utf8')
    console.log(`[${locale}] wrote ${Object.keys(existing).length} reviews`)

    // Public per-locale manifest for the client search island.
    const pubDir = join(ROOT, 'public', 'translations')
    mkdirSync(pubDir, { recursive: true })
    const baseManifest = JSON.parse(readFileSync(join(ROOT, 'public', 'manifest.json'), 'utf8'))
    const articles = baseManifest.articles.map((e) => {
      const tr = existing[e.slug]
      if (!tr) return e
      const merged = { ...e, ...tr }
      if (tr.deck) {
        merged.excerpt = tr.deck.length > 125 ? `${tr.deck.slice(0, 125).trimEnd()}...` : tr.deck
      }
      merged.path = `/${locale}${e.p}`
      return merged
    })
    writeFileSync(
      join(pubDir, `${locale}.manifest.json`),
      JSON.stringify({ ...baseManifest, articles }, null, 1) + '\n',
      'utf8',
    )
    console.log(`[${locale}] wrote public/translations/${locale}.manifest.json`)
  }
  console.log('done')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
