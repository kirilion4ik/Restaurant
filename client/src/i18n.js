import { createI18n } from 'vue-i18n'
import lv from './locales/lv.json'
import ru from './locales/ru.json'
import en from './locales/en.json'

export const LOCALES = ['lv', 'ru', 'en']

export const i18n = createI18n({
  legacy: false,
  locale: 'lv',
  fallbackLocale: 'lv',
  messages: { lv, ru, en },
  pluralRules: {
    // choices: zero | one | few | many
    ru: (n, len) => {
      if (n === 0 && len > 3) return 0
      const off = len > 3 ? 1 : 0
      if (n % 10 === 1 && n % 100 !== 11) return off
      if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) return off + 1
      return off + 2
    },
    // choices: zero | one | other
    lv: (n, len) => {
      if (n === 0 && len > 2) return 0
      const off = len > 2 ? 1 : 0
      return n % 10 === 1 && n % 100 !== 11 ? off : off + 1
    }
  },
  pluralRules: {
    // choices: zero | one | few | many
    ru: (n, len) => {
      if (n === 0 && len > 3) return 0
      const off = len > 3 ? 1 : 0
      if (n % 10 === 1 && n % 100 !== 11) return off
      if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) return off + 1
      return off + 2
    },
    // choices: zero | one | other
    lv: (n, len) => {
      if (n === 0 && len > 2) return 0
      const off = len > 2 ? 1 : 0
      return n % 10 === 1 && n % 100 !== 11 ? off : off + 1
    }
  },
  numberFormats: Object.fromEntries(LOCALES.map((l) => [l, { eur: { style: 'currency', currency: 'EUR' } }]))
})

const intl = { lv: 'lv-LV', ru: 'ru-RU', en: 'en-GB' }

export function money(cents, locale = i18n.global.locale.value) {
  return new Intl.NumberFormat(intl[locale], { style: 'currency', currency: 'EUR' }).format(cents / 100)
}

export function dateTime(iso, locale = i18n.global.locale.value) {
  return new Intl.DateTimeFormat(intl[locale], { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Riga' }).format(new Date(iso))
}

// Pick the current language out of a {lv, ru, en} object from the API.
export function tr(obj, locale = i18n.global.locale.value) {
  return obj?.[locale] || obj?.lv || ''
}
