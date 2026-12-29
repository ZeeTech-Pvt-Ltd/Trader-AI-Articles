// Server-side locale content loader. Translated review bodies live in
// src/data/translations/<lang>.json, keyed by slug.
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { cache } from 'react'
import { uiFor } from '../data/translations/ui.js'
import { articleFor } from '../data/translations/ui-article.js'
import { LOCALE_CODES } from './locales.js'

const DIR = join(process.cwd(), 'src', 'data', 'translations')

const store = new Map()

export const loadTranslations = cache((lang) => {
  if (!store.has(lang)) {
    const file = join(DIR, `${lang}.json`)
    store.set(lang, existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {})
  }
  return store.get(lang)
})

export const isLocale = (lang) => LOCALE_CODES.includes(lang)

export function hasTranslation(lang, slug) {
  return !!loadTranslations(lang)[slug]
}

function clampExcerpt(text, max = 125) {
  return text.length > max ? `${text.slice(0, max).trimEnd()}...` : text
}

// Card-level translation: headline, deck and the derived excerpt, with the
// entry's path rewritten to the locale so every card link stays in-language.
export function translateEntry(entry, lang) {
  const t = loadTranslations(lang)[entry.slug]
  if (!t) return entry
  const out = { ...entry, ...t }
  if (t.deck) out.excerpt = clampExcerpt(t.deck)
  if (typeof out.path === 'string' && out.path.startsWith('/')) {
    out.path = `/${lang}${out.path}`
  }
  return out
}

// Full-article translation: merges every translated body field.
export function translateReview(review, lang) {
  const t = loadTranslations(lang)[review.slug]
  return t ? { ...review, ...t } : review
}

export function tFor(lang) {
  return { ...uiFor(lang), ...articleFor(lang) }
}
