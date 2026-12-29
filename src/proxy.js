// Edge proxy: sends visitors straight to their language by IP (Vercel geo)
// unless they already chose a language (site-lang cookie). Paths with an
// explicit language prefix are never redirected.
import { NextResponse } from 'next/server'
import { LOCALE_CODES, COUNTRY_TO_LANG } from './lib/locales.js'

const NON_HTML_PREFIXES = ['_next', 'api', 'go', 'favicon', 'robots', 'sitemap', 'og-image', 'manifest']
const ENGLISH_ONLY = ['about', 'privacy-policy', 'terms-of-use', 'risk-disclosure', 'advertising-disclosure', 'thank-you', 'review']

export function proxy(request) {
  const { pathname } = request.nextUrl
  const first = pathname.split('/')[1] ?? ''

  // Already language-prefixed (or a non-HTML/asset path): pass through.
  if (!first || LOCALE_CODES.includes(first) || first === 'en') return NextResponse.next()
  if (NON_HTML_PREFIXES.includes(first)) return NextResponse.next()
  if (ENGLISH_ONLY.includes(first)) return NextResponse.next()
  if (pathname.includes('.')) return NextResponse.next()

  // Explicit cookie choice wins; "en" means no redirect.
  const cookie = request.cookies.get('site-lang')?.value
  if (cookie === 'en') return NextResponse.next()
  if (cookie && LOCALE_CODES.includes(cookie)) {
    return redirectTo(request, cookie)
  }

  // Otherwise default by visitor country.
  const country = request.geo?.country
  const target = COUNTRY_TO_LANG[country] ?? null
  if (!target) return NextResponse.next()
  return redirectTo(request, target)
}

function redirectTo(request, lang) {
  const url = request.nextUrl.clone()
  url.pathname = `/${lang}${url.pathname === '/' ? '' : url.pathname}`
  return NextResponse.redirect(url)
}

export const config = {
  matcher: ['/((?!_next/|api/|go/).*)'],
}
