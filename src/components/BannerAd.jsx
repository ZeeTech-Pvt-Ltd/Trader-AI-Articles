'use client'

import './banner-ad.css'

// Promo banner rendered above the lead form on the first ten reviews. Only
// the CTA hotspot links to vectorai360.com (the rest of the banner is not
// clickable), and every click is tracked in GA4 with the banner id so we can
// see which creative drives the most clicks and leads.
export default function BannerAd({ banner, name }) {
  const href = `https://vectorai360.com/?f=${encodeURIComponent(name)}&subid=BIT&src=TAI&banner=${encodeURIComponent(banner)}`

  function track() {
    const payload = {
      event: 'banner_click',
      event_category: 'banner',
      event_label: banner,
      banner_id: banner,
      page_path: window.location.pathname,
      value: 1,
    }
    window.dataLayer = window.dataLayer || []
    window.dataLayer.push(payload)
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'banner_click', {
        event_category: 'banner',
        event_label: banner,
        banner_id: banner,
        value: 1,
      })
    }
  }

  return (
    <div className="banner-ad">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/banners/${banner}.png`} alt="VectorAI360" loading="lazy" />
      <a
        className="banner-ad__cta"
        href={href}
        target="_blank"
        rel="noopener noreferrer nofollow"
        aria-label="Visit VectorAI360"
        onClick={track}
      />
    </div>
  )
}
