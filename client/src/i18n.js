import { createI18n } from 'vue-i18n'
import uk from './locales/uk.json'
import en from './locales/en.json'

export const LOCALES = ['uk', 'en']

export const i18n = createI18n({
  legacy: false,
  locale: 'uk',
  fallbackLocale: 'uk',
  messages: { uk, en },
  pluralRules: {
    // choices: zero | one | few | many
    uk: (n, len) => {
      if (n === 0 && len > 3) return 0
      const off = len > 3 ? 1 : 0
      if (n % 10 === 1 && n % 100 !== 11) return off
      if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) return off + 1
      return off + 2
    }
  }
})

const intl = { uk: 'uk-UA', en: 'en-GB' }

// Whole hryvnias drop the kopecks: 185 ₴, but 92,50 ₴.
export function money(cents, locale = i18n.global.locale.value) {
  return new Intl.NumberFormat(intl[locale], {
    style: 'currency', currency: 'UAH', currencyDisplay: 'narrowSymbol', minimumFractionDigits: cents % 100 ? 2 : 0
  }).format(cents / 100)
}

export function dateTime(iso, locale = i18n.global.locale.value) {
  return new Intl.DateTimeFormat(intl[locale], { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Kyiv' }).format(new Date(iso))
}

// Pick the current language out of a {uk, en} object from the API.
export function tr(obj, locale = i18n.global.locale.value) {
  return obj?.[locale] || obj?.uk || ''
}
