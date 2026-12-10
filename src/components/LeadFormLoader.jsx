'use client'

// Client wrapper that loads LeadForm without SSR: intl-tel-input touches the
// DOM at import time, so it must never run during server prerendering.
import dynamic from 'next/dynamic'

const LeadForm = dynamic(() => import('./LeadForm.jsx'), {
  ssr: false,
  loading: () => (
    <div className="skeleton skeleton--stats" style={{ height: 480 }} aria-hidden="true" />
  ),
})

export default function LeadFormLoader(props) {
  return <LeadForm {...props} />
}
