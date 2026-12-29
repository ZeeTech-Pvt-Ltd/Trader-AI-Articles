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

// ---- token protection -----------------------------------------------------
// Money amounts and proper nouns get replaced with placeholders before
// translation and restored afterwards, so the engine cannot garble them
// ("US$250" -> "250 $ US" or "$ 250").
const PTOKEN = (i) => `\u27ea${i}\u27eb` // ⟪n⟫ - rare brackets the engine leaves alone

function protect(text, review) {
  const tokens = []
  const names = [review.name, review.keyword]
    .filter(Boolean)
    .map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .sort((a, b) => b.length - a.length)
  let out = text
  // Money: US$250, $250, £250, €250, A$250 (number optional).
  out = out.replace(/(US\$|\$|£|€|A\$)\s?\d[\d,.]*/g, (m) => {
    const fixed = m.replace(/\s+/g, '')
    const i = tokens.length
    tokens.push(fixed)
    return PTOKEN(i)
  })
  // Platform names (whole words, case-insensitive).
  for (const name of names) {
    out = out.replace(new RegExp(name, 'gi'), (m) => {
      const i = tokens.length
      tokens.push(m)
      return PTOKEN(i)
    })
  }
  return { protected: out, tokens }
}

function restore(text, tokens) {
  let out = text
  tokens.forEach((token, i) => {
    out = out.replace(new RegExp(PTOKEN(i).replace(/[{}()[\]]/g, '\\$&'), 'g'), token)
  })
  // Fix common spacing artifacts around money even if a placeholder leaked.
  out = out.replace(/(\d) \$/g, '$1 $')
  return out
}


async function translateText(text, target) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${target}&dt=t&q=${encodeURIComponent(text)}`
  const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } })
  if (res.status === 429) throw new Error('RATE_LIMIT')
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  const out = (data[0] ?? []).map((seg) => seg[0] ?? '').join('')
  if (!out.trim()) throw new Error('empty translation')
  return out
}

async function translateField(text, target, review) {
  if (!text || !text.trim()) return text
  const { protected: protectedText, tokens } = protect(text, review)
  let lastErr = null
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      const translated = (await translateText(protectedText, target)).trim()
      return restore(translated, tokens)
    } catch (err) {
      lastErr = err
      // Rate limits need a real cool-down; other errors a short backoff.
      const cool = err.message === 'RATE_LIMIT' ? 25000 * (attempt + 1) : 2000 * (attempt + 1)
      await sleep(cool)
    }
  }
  throw lastErr
}

async function translateList(items, target, review) {
  if (!items || items.length === 0) return items
  if (items.length === 1) return [await translateField(items[0], target, review)]
  const joined = items.join(SEP)
  const translated = await translateField(joined, target, review)
  const parts = translated.split(SEP).map((p) => p.trim())
  if (parts.length === items.length) return parts
  // Delimiter damaged: translate one by one.
  const out = []
  for (const item of items) out.push(await translateField(item, target, review))
  return out
}

async function translatePairs(pairs, target, review) {
  if (!pairs || pairs.length === 0) return pairs
  const strings = pairs.flatMap((p) => [p.title ?? p.q ?? '', p.text ?? p.a ?? ''])
  const parts = await translateList(strings, target, review)
  return pairs.map((p, i) => {
    const keys = p.title !== undefined ? ['title', 'text'] : ['q', 'a']
    return { [keys[0]]: parts[i * 2] ?? '', [keys[1]]: parts[i * 2 + 1] ?? '' }
  })
}

async function translateReview(review, target) {
  const out = {}
  const simpleKeys = ['tagline', 'deck', 'minimumDeposit', 'depositMethods', 'support', 'targetMarket', 'headline']
  const simpleVals = simpleKeys.map((k) => (typeof review[k] === 'string' ? review[k] : ''))
  const simpleParts = await translateList(simpleVals, target, review)
  simpleKeys.forEach((k, i) => {
    if (simpleParts[i]) out[k] = simpleParts[i]
  })

  for (const key of ['intro', 'whatItClaims', 'whatWeChecked', 'pros', 'cons', 'redFlags', 'bottomLine']) {
    if (Array.isArray(review[key])) out[key] = await translateList(review[key], target, review)
  }
  if (Array.isArray(review.steps)) out.steps = await translatePairs(review.steps, target, review)
  if (Array.isArray(review.faqs)) out.faqs = await translatePairs(review.faqs, target, review)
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

    let done = 0
    for (const entry of todo) {
      try {
        existing[entry.slug] = await translateReview(reviews.get(entry.slug), locale)
        console.log(`  ${locale}: ${entry.slug} ok`)
      } catch (err) {
        console.error(`  ${locale}: ${entry.slug} FAILED - ${err.message}`)
      }
      done += 1
      // Persist every 10 reviews so partial runs survive.
      if (done % 10 === 0) {
        writeFileSync(out, JSON.stringify(existing, null, 1) + '\n', 'utf8')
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
