'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import intlTelInput from 'intl-tel-input'
import 'intl-tel-input/dist/css/intlTelInput.min.css'
import { fireLeadEvent } from '../lib/analytics.js'

// In-article lead form - the MarketScope designed card, recolored with the
// site's brand palette and using the site's built intl-tel-input phone field
// (auto country, E.164). Posts JSON to the lead endpoint (meridianc, the
// same integration as the working Gemeos funnel); on success the visitor is
// taken to /thank-you.
// The form posts DIRECTLY from the visitor's browser to meridianc, so the
// request carries the visitor's real IP (never the server's).
const ENDPOINT_FALLBACK = 'https://meridianc-au.com/webactive-gb.php'

const WORDS = { firstName: 'first name', lastName: 'last name', email: 'email', phone: 'phone number' }
const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i

// Auto-detect the visitor's country so the ITI flag shows immediately.
async function lookupCountry() {
  try {
    const res = await fetch('https://ipwho.is/')
    const data = await res.json()
    if (data && data.country_code) return data.country_code.toLowerCase()
  } catch {
    /* fall through */
  }
  try {
    const res = await fetch('https://ipapi.co/json/')
    const data = await res.json()
    if (data && data.country_code) return data.country_code.toLowerCase()
  } catch {
    /* fall through */
  }
  return 'gb'
}

export default function LeadForm({ endpoint, offerName, platform }) {
  const router = useRouter()
  const [values, setValues] = useState({ firstName: '', lastName: '', email: '', website: '' })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState(null) // 'sending' | 'err'
  const [message, setMessage] = useState('')
  const phoneRef = useRef(null)
  const itiRef = useRef(null)
  const utilsLoadedRef = useRef(false)
  const pendingUtilsRef = useRef(null)

  useEffect(() => {
    if (!phoneRef.current) return
    const input = phoneRef.current

    const attach = () => {
      if (utilsLoadedRef.current) return
      pendingUtilsRef.current = intlTelInput
        .attachUtils(() => import('intl-tel-input/dist/js/utils.js'))
        .then(() => {
          utilsLoadedRef.current = true
        })
    }

    const iti = intlTelInput(input, {
      initialCountry: '',
      placeholderNumberPolicy: 'POLITE',
      placeholderNumberType: 'MOBILE',
      separateDialCode: true,
      utilsScript: null,
    })
    itiRef.current = iti

    input.addEventListener('focus', attach, { once: true })
    const idleTimer = setTimeout(attach, 4000)

    lookupCountry().then((country) => {
      try {
        iti.setSelectedCountry(country)
      } catch {
        /* non-fatal */
      }
    })

    return () => {
      clearTimeout(idleTimer)
      input.removeEventListener('focus', attach)
      iti.destroy()
    }
  }, [])

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }))

  // Always return a phone WITH a country code: E.164 when valid, otherwise
  // prefix the detected country's dial code to the typed digits.
  const e164Fallback = (raw) => {
    const digits = String(raw || '').replace(/[^\d]/g, '')
    if (!digits) return ''
    const dial = itiRef.current?.getSelectedCountry?.()?.dialCode
    if (dial && !digits.startsWith(dial)) return `+${dial}${digits}`
    return dial ? `+${digits}` : digits
  }

  const resolvePhone = async () => {
    const iti = itiRef.current
    if (!iti) return phoneRef.current?.value || ''
    try {
      if (iti.isValidNumber()) return iti.getNumber()
      return e164Fallback(phoneRef.current?.value)
    } catch {
      if (!utilsLoadedRef.current && pendingUtilsRef.current) {
        const loaded = await Promise.race([
          pendingUtilsRef.current.then(() => true),
          new Promise((res) => setTimeout(() => res(false), 3000)),
        ])
        if (loaded) {
          utilsLoadedRef.current = true
          try {
            if (iti.isValidNumber()) return iti.getNumber()
          } catch {
            /* fall through */
          }
        }
      }
      return e164Fallback(phoneRef.current?.value)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (values.website) return // honeypot: silently drop bots

    setErrors({})
    const phone = await resolvePhone()
    const next = {}
    if (values.firstName.trim().length < 2) next.firstName = WORDS.firstName
    if (values.lastName.trim().length < 2) next.lastName = WORDS.lastName
    if (!EMAIL.test(values.email.trim())) next.email = WORDS.email
    if (phone.replace(/\D/g, '').length < 6) next.phone = WORDS.phone
    if (Object.keys(next).length) {
      setErrors(next)
      setMessage(
        `Please fill in your ${Object.values(next).join(', ')}.`,
      )
      setStatus('err')
      return
    }

    // Fire the GA4 lead event on every valid submit, before the server
    // round-trip, so it is recorded even if the endpoint rejects.
    fireLeadEvent('lead_form')
    setStatus('sending')
    setMessage('Sending…')
    // The endpoint rejects accents and symbols in offerName ("Invalid request
    // data"), so strip diacritics and non-alphanumerics before sending.
    const cleanOffer = offerName
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z0-9\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
    try {
      const res = await fetch(endpoint || ENDPOINT_FALLBACK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Exact lead format required by the campaign: custom1 is the site's
        // own origin, custom2 the actual page URL, custom3 the form variant.
        body: JSON.stringify({
          email: values.email.trim(),
          firstName: values.firstName.trim(),
          lastName: values.lastName.trim(),
          phone,
          offerName: cleanOffer,
          custom1: `${window.location.origin}/`,
          custom2: window.location.href,
          custom3: 'b',
        }),
      })
      let data = null
      try {
        data = await res.json()
      } catch {
        /* non-JSON */
      }
      if (!res.ok || data?.ok === false || data?.status === 'error') {
        const err = new Error(`HTTP ${res.status}`)
        if (data?.message) err.downstreamMessage = data.message
        throw err
      }
      // Successful submission always takes the visitor to the thank-you page.
      router.push('/thank-you')
    } catch (err) {
      // Surface the real reason from the endpoint so failed registrations
      // are not disguised as network errors.
      if (typeof err === 'object' && err && err.downstreamMessage) {
        setMessage(err.downstreamMessage)
      } else {
        setMessage('Something went wrong. Please try again in a few minutes.')
      }
      setStatus('err')
    }
  }

  return (
    <div id="ms-lead" data-variant="b" style={{ '--msl-brand': '#ea6a1f', '--msl-brand-d': '#b84c0f', '--msl-ink': '#0d1520', '--msl-muted': '#66727f', '--msl-line': '#e3e8ee', '--msl-bg': '#f7f5f2', '--msl-dark': '#2b1709' }}>
      <div className="msl-card">
        <div className="msl-top">
          <span className="msl-pill">Free call · No obligation</span>
          <h3>Talk to a specialist before you sign up</h3>
          <p>
            Get a free call. A specialist explains how the platform works, every cost and the
            risks, so you can decide with the full picture.
          </p>
          <ul className="msl-ticks">
            <li>Takes 30 seconds</li>
            <li>No card details</li>
            <li>A real person calls you</li>
          </ul>
        </div>
        <form className="msl-body" onSubmit={handleSubmit} noValidate>
          <div className="msl-row">
            <label className="msl-f">
              First name
              <input
                name="first_name"
                autoComplete="given-name"
                maxLength={80}
                required
                placeholder="Alex"
                value={values.firstName}
                onChange={set('firstName')}
                aria-invalid={errors.firstName ? true : undefined}
              />
            </label>
            <label className="msl-f">
              Last name
              <input
                name="last_name"
                autoComplete="family-name"
                maxLength={80}
                required
                placeholder="Smith"
                value={values.lastName}
                onChange={set('lastName')}
                aria-invalid={errors.lastName ? true : undefined}
              />
            </label>
          </div>
          <label className="msl-f">
            Email address
            <input
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              maxLength={254}
              required
              placeholder="you@example.com"
              value={values.email}
              onChange={set('email')}
              aria-invalid={errors.email ? true : undefined}
            />
          </label>
          <label className="msl-f">
            Phone number
            <div className="phone-iti">
              <input
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                aria-label="Phone number"
                ref={phoneRef}
                aria-invalid={errors.phone ? true : undefined}
              />
            </div>
          </label>
          <div className="msl-hp" aria-hidden="true">
            <input name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={set('website')} />
          </div>
          <button className="msl-btn" type="submit" disabled={status === 'sending'}>
            Request my free call
          </button>
          <p className="msl-msg" role="status" aria-live="polite" style={status === 'err' ? { color: '#c43c3c' } : undefined}>
            {message}
          </p>
          <p className="msl-trust">
            <span>🔒 Secure form</span>
            <span>No payment details</span>
            <span>Free, no obligation</span>
          </p>
          <p className="msl-fine">We will use these details to contact you about this check and related offers.</p>
          <p className="msl-risk">
            <strong>Trading involves risk.</strong> You can lose some or all of the money you put in.
          </p>
        </form>
      </div>
    </div>
  )
}
