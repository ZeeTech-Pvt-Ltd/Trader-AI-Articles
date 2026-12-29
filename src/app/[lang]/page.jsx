import { notFound } from 'next/navigation'
import HomeSections from '../../components/HomeSections.jsx'
import { readArchive, getReviewFull } from '../../lib/server-data.js'
import { translateEntry, tFor, isLocale } from '../../lib/translations.js'
import { LOCALE_CODES } from '../../lib/locales.js'
import { PAGE_SIZE } from '../../data/reviews/archive.js'
import { SITE } from '../../data/site.js'

export function generateStaticParams() {
  return LOCALE_CODES.map((lang) => ({ lang }))
}

export async function generateMetadata({ params }) {
  const { lang } = await params
  if (!isLocale(lang)) return {}
  return {
    alternates: { canonical: `/${lang}` },
    robots: 'index, follow',
    openGraph: { url: `${SITE.url}${lang}/` },
  }
}

export default async function LocalizedHomePage({ params }) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()

  const archive = readArchive()
  const t = tFor(lang)
  const totalPages = Math.max(1, Math.ceil(archive.count / PAGE_SIZE))
  const pageReviews = archive.articles.slice(0, PAGE_SIZE).map((r) => translateEntry(r, lang))
  const featuredReview = translateEntry(getReviewFull(archive.featured), lang)

  const stats = [
    { value: archive.count, label: t.statsLabel1 ?? 'Platforms reviewed', note: '' },
    { value: 4, label: t.statsLabel2 ?? 'Checks on each platform', note: '' },
    { value: archive.cautionCount, label: t.statsLabel3 ?? 'Verdicts downgraded', note: '' },
    { value: archive.latestDate, label: t.statsLabel4 ?? 'Last updated', note: '', date: true },
  ]

  return (
    <HomeSections
      page={1}
      pageReviews={pageReviews}
      totalPages={totalPages}
      featuredReview={featuredReview}
      stats={stats}
      t={t}
      lang={lang}
    />
  )
}
