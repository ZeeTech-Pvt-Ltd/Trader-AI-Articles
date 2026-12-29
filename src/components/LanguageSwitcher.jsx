'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { LOCALES, LOCALE_CODES } from '../lib/locales.js'

function currentLang(pathname) {
  const first = pathname.split('/')[1] ?? ''
  return LOCALE_CODES.includes(first) ? first : 'en'
}

function pathFor(pathname, lang) {
  const first = pathname.split('/')[1] ?? ''
  const base = LOCALE_CODES.includes(first)
    ? pathname.split('/').slice(2).join('/')
    : pathname.replace(/^\//, '')
  const clean = base.replace(/\/$/, '')
  return lang === 'en' ? `/${clean}` : `/${lang}${clean ? `/${clean}` : ''}`
}

export default function LanguageSwitcher() {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const lang = currentLang(pathname)
  const active = LOCALES.find((l) => l.code === lang)

  useEffect(() => {
    function onClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  function choose(code) {
    setOpen(false)
    document.cookie = `site-lang=${code}; path=/; max-age=31536000; SameSite=Lax`
    router.push(pathFor(pathname, code))
  }

  return (
    <div className="lang-switch" ref={ref}>
      <button
        type="button"
        className="lang-switch__btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span aria-hidden="true">{active?.flag}</span> {active?.code.toUpperCase()}
      </button>
      {open && (
        <ul className="lang-switch__menu" role="listbox">
          {LOCALES.map((l) => (
            <li key={l.code} role="option" aria-selected={l.code === lang}>
              <button
                type="button"
                className={l.code === lang ? 'is-active' : ''}
                onClick={() => choose(l.code)}
              >
                <span aria-hidden="true">{l.flag}</span> {l.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
