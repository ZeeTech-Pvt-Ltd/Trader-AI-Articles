// Locale registry and country-to-language mapping for the IP-based default
// language redirect (Vercel geo) and the header language switcher.
export const LOCALES = [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'nl', name: 'Nederlands', flag: '🇳🇱' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'it', name: 'Italiano', flag: '🇮🇹' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'pt', name: 'Português', flag: '🇵🇹' },
]

export const LOCALE_CODES = LOCALES.map((l) => l.code)

// Visitor country (ISO 3166-1 alpha-2, as provided by Vercel geo) mapped to
// the default site language for that country.
export const COUNTRY_TO_LANG = {
  NL: 'nl',
  BE: 'nl',
  FR: 'fr',
  MC: 'fr',
  LU: 'fr',
  CH: 'fr',
  ES: 'es',
  MX: 'es',
  AR: 'es',
  CO: 'es',
  CL: 'es',
  PE: 'es',
  VE: 'es',
  EC: 'es',
  IT: 'it',
  SM: 'it',
  VA: 'it',
  JP: 'ja',
  PT: 'pt',
  BR: 'pt',
  AO: 'pt',
  MZ: 'pt',
}

export function localeFor(code) {
  return LOCALES.find((l) => l.code === code) ?? null
}
