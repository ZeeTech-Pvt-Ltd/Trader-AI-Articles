'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { NAV_LINKS } from '../data/site.js'
import { uiFor } from '../data/translations/ui.js'
import { LOCALE_CODES } from '../lib/locales.js'
import LogoMark from './LogoMark.jsx'
import LanguageSwitcher from './LanguageSwitcher.jsx'

// Manual active state: NavLink treats /#reviews as "/", which would highlight
// the Reviews link on every page. Reviews is active only when the visitor is
// looking at the reviews section or a review article.
function isReviewsActive(pathname, hash) {
  if (pathname === '/' && hash === '#reviews') return true
  return (
    pathname.startsWith('/review/') ||
    pathname.startsWith('/trading/') ||
    pathname.startsWith('/page/')
  )
}

export default function Header() {
  const pathname = usePathname()
  const hash = typeof window !== 'undefined' ? window.location.hash : ''
  const lang = LOCALE_CODES.includes(pathname.split('/')[1]) ? pathname.split('/')[1] : 'en'
  const t = uiFor(lang)
  const root = lang === 'en' ? '' : `/${lang}`

  const linkActive = (link) => {
    if (link.to === '/') return pathname === `${root}` && hash !== '#reviews'
    if (link.to === '/about') return pathname === `${root}/about`
    if (link.to === '/#reviews') return isReviewsActive(pathname, hash)
    return false
  }

  const navLabels = { Home: t.navHome, About: t.navAbout, Reviews: t.navReviews }

  return (
    <header className="header">
      <div className="container">
        <Link href={`${root}/`} className="header__brand">
          <LogoMark size={40} />
          <span className="header__name">
            Trader AI
            <span className="header__sub">{t.reviewsSub}</span>
          </span>
        </Link>

        <nav aria-label="Primary">
          <ul className="header__links">
            {NAV_LINKS.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.to === '/#reviews' ? `${root}/#reviews` : link.to === '/' ? `${root}/` : `${root}${link.to}`}
                  className={linkActive(link) ? 'active' : ''}
                >
                  {navLabels[link.label] ?? link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <LanguageSwitcher />

        <Link href={`${root}/#reviews`} className="btn btn--green btn--sm header__cta">
          {t.allReviews}
        </Link>
      </div>
    </header>
  )
}
