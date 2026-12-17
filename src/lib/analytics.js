// GA4 lead event helper. Fires the generate_lead event on the gtag instance
// loaded in the root layout. Safe to call anywhere in the browser bundle -
// it checks for gtag before pushing.
export function fireLeadEvent(label = 'form') {
  if (typeof window === 'undefined') return
  if (typeof window.gtag !== 'function') return
  window.gtag('event', 'generate_lead', {
    event_category: 'lead',
    event_label: label,
    value: 1,
  })
}
