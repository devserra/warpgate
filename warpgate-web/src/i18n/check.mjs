// Lists the text that needs translating and the text of the backend that has
// changed, and fails if a translation doesn't have the same placeholders as the
// English text

import { globSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import config from '../../wuchale.config.js'

const [sourceLocale, ...targetLocales] = config.locales
const storage = await config.adapters.main.storage({
    root: process.cwd(),
    localesDir: config.localesDir,
    locales: config.locales,
    sourceLocale,
    fs: { read: file => readFile(file, 'utf8'), mkdir() {} },
})
const items = await storage.load()

/** All `{0}`, `{name}`, `<0/>` and `<0>…</0>`, numbered anew within an element */
function placeholders(text) {
    const parents = []
    const found = []
    for (const [tag] of text.matchAll(/\{\w*\}|<\/?\d+\/?>/g)) {
        if (tag.startsWith('</')) {
            parents.pop()
        }
        found.push([...parents, tag].join(''))
        if (/^<\d+>$/.test(tag)) {
            parents.push(tag)
        }
    }
    return found.sort()
}

/** The `{1}` of `{0} ticket{1}`, which most languages have no use for */
function pluralEndings(item) {
    return item.references
        .flatMap(({ refs }) => refs.flatMap(ref => ref?.placeholders ?? []))
        .filter(([, code]) => /\? ('s' : ''|'' : 's')$/.test(code))
        .map(([index]) => `{${index}}`)
}

function hasSamePlaceholders(item, translation) {
    const expected = placeholders(item.translations.get(sourceLocale))
    const actual = placeholders(translation)
    const optional = pluralEndings(item)
    return (
        actual.every((p, i) => expected.includes(p) && p !== actual[i - 1]) &&
        expected.every(p => actual.includes(p) || optional.includes(p))
    )
}

for (const locale of targetLocales) {
    const untranslated = items.filter(i => !i.translations.get(locale))
    const broken = items.filter(
        i =>
            i.translations.get(locale) &&
            !hasSamePlaceholders(i, i.translations.get(locale)),
    )
    const list = found =>
        found.map(
            i =>
                `\n  ${i.references[0]?.file}: ${JSON.stringify(i.translations.get(sourceLocale))}`,
        )
    console.log(
        `${locale}: ${items.length} texts, ${untranslated.length} to translate${list(untranslated).join('')}`,
    )
    if (broken.length) {
        console.error(
            `${locale}: different placeholders than in the English text${list(broken).join('')}`,
        )
        process.exitCode = 1
    }
}

const backend = await Promise.all(
    globSync('../warpgate*/src/**/*.rs').map(f => readFile(f, 'utf8')),
)
for (const item of items) {
    const text = item.translations.get(sourceLocale)
    if (
        item.references.some(r => r.file === 'src/i18n/values.ts') &&
        !backend.some(source => source.includes(text))
    ) {
        console.log(`No longer in the backend, see src/i18n/values.ts: ${text}`)
    }
}
