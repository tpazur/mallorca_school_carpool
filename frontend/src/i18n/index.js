import { ref, watch } from 'vue'
import de from './de'
import en from './en'
import es from './es'

export const LOCALES = [
  { code: 'es', label: 'ES', name: 'Español' },
  { code: 'de', label: 'DE', name: 'Deutsch' },
  { code: 'en', label: 'EN', name: 'English' },
]
const messages = { es, de, en }
const DEFAULT = 'es'

const saved = localStorage.getItem('locale')
export const locale = ref(messages[saved] ? saved : DEFAULT)

function lookup(lang, key) {
  return key.split('.').reduce((o, k) => o?.[k], messages[lang])
}

/**
 * t('parent.hi', { name: 'Ana' }) -> "Hola, Ana 👋"
 * Returns strings with {placeholders} filled in; arrays/objects (e.g. list content) are returned as-is.
 * Falls back to English, then to the key itself. Reactive: templates re-render when `locale` changes.
 */
export function t(key, params = {}) {
  const v = lookup(locale.value, key) ?? lookup('en', key) ?? key
  return typeof v === 'string' ? v.replace(/\{(\w+)\}/g, (m, p) => (p in params ? params[p] : m)) : v
}

watch(locale, (l) => {
  localStorage.setItem('locale', l)
  document.documentElement.lang = l
  document.title = t('meta.title')
}, { immediate: true })
