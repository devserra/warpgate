import { type Locale as DateLocale, setDefaultOptions } from 'date-fns'
import { loadLocale } from 'wuchale/load-utils'
import { getLocale } from './locale'
import type { Locale } from './locales/data.js'
import { setLocale as setEmbeddedLocale } from './locales/embed.loader.svelte.js'
import './locales/main.loader.svelte.js'

/** For text like "3 days ago", which date-fns has in English by default */
const DATE_LOCALES: Record<Exclude<Locale, 'en'>, () => Promise<DateLocale>> = {
    'zh-CN': async () => (await import('date-fns/locale/zh-CN')).zhCN,
}

/**
 * Loads the text of the UI. This has to finish before the app is imported, not
 * just before it is mounted, as some of the text is in top level constants.
 */
export async function initI18n(): Promise<void> {
    const locale = getLocale()
    document.documentElement.lang = locale
    setEmbeddedLocale(locale)
    const [dateLocale] = await Promise.all([
        locale === 'en' ? undefined : DATE_LOCALES[locale](),
        loadLocale(locale),
    ])
    if (dateLocale) {
        setDefaultOptions({ locale: dateLocale })
    }
}
