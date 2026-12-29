import { notFound, permanentRedirect } from 'next/navigation'
import HomeSections from '../../../../components/HomeSections.jsx'
import { readArchive } from '../../../../lib/server-data.js'
import { translateEntry, tFor, isLocale } from '../../../../lib/translations.js'
import { LOCALE_CODES } from '../../../../lib/locales.js'
import { PAGE_SIZE } from '../../../../data/reviews/archive.js'

// Only the first 10 listing pages carry translations for now.
export const TRANSLATED_PAGES = 10

export function generateStaticParams() {
  const out = []
  for (const lang of LOCALE_CODES) {
    for (let page = 2; page <= TRANSLATED_PAGES; page++) out.push({ lang, page: String(page) })
  }
  return out
}

export async function generateMetadata({ params }) {
  const { lang, page } = await params
  if (!isLocale(lang)) return {}
  return {
    alternates: { canonical: `/${lang}/page/${page}` },
    robots: 'noindex, follow',
  }
}

export default async function LocalizedListPage({ params }) {
  const { lang, page: pageParam } = await params
  if (!isLocale(lang)) notFound()
  const page = Number(pageParam)
  const archive = readArchive()
  const totalPages = Math.max(1, Math.ceil(archive.count / PAGE_SIZE))

  // Beyond the translated range, serve the English listing.
  if (!Number.isInteger(page) || page < 2) permanentRedirect(`/${lang}/`)
  if (page > TRANSLATED_PAGES) permanentRedirect(`/page/${page}`)
  if (page > totalPages) permanentRedirect(`/${lang}/page/${totalPages}`)

  const t = tFor(lang)
  const start = (page - 1) * PAGE_SIZE
  const pageReviews = archive.articles
    .slice(start, start + PAGE_SIZE)
    .map((r) => translateEntry(r, lang))

  const stats = [
    { value: archive.count, label: t.statsLabel1 ?? 'Platforms reviewed', note: '' },
    { value: 4, label: t.statsLabel2 ?? 'Checks on each platform', note: '' },
    { value: archive.cautionCount, label: t.statsLabel3 ?? 'Verdicts downgraded', note: '' },
    { value: archive.latestDate, label: t.statsLabel4 ?? 'Last updated', note: '', date: true },
  ]

  return (
    <HomeSections
      page={page}
      pageReviews={pageReviews}
      totalPages={totalPages}
      featuredReview={null}
      stats={stats}
      t={t}
      lang={lang}
    />
  )
}
