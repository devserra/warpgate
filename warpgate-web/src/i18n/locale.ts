import { type Locale, locales } from './locales/data.js'

// Namespaced, because HTTP targets share the portal's localStorage. See THEME_KEY.
const LOCALE_KEY = 'warpgateLocale'

/** In the languages themselves, for those who can't read the current one */
export const LOCALE_NAMES: Record<Locale, string> = {
    en: 'English',
    'zh-CN': '简体中文',
}

function findLocale(tag: string): Locale | undefined {
    const language = (t: string) => t.toLowerCase().split('-')[0]
    return (
        locales.find(l => l.toLowerCase() === tag.toLowerCase()) ??
        locales.find(l => language(l) === language(tag))
    )
}

/** The language the user picked, or else the first one of the browser's we have */
export function getLocale(): Locale {
    const picked = localStorage.getItem(LOCALE_KEY)
    for (const tag of [picked ?? [], navigator.languages].flat()) {
        const locale = findLocale(tag)
        if (locale) {
            return locale
        }
    }
    return locales[0]
}

export function changeLocale(locale: Locale): void {
    localStorage.setItem(LOCALE_KEY, locale)
    // The text is not reactive, see wuchale.config.js
    location.reload()
}
