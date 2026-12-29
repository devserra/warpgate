import { readFile } from 'node:fs/promises'
import { getConfig, Hub } from 'wuchale'
import { wuchale } from 'wuchale/vite'

/** @returns {import('vite').Plugin[]} */
export function i18n() {
    return [translate(), checkEmbeddedText()]
}

/**
 * wuchale's plugin is made for the dev server, this makes it work with builds
 * @returns {import('vite').Plugin}
 */
function translate() {
    const { handleHotUpdate: onFileChange, ...plugin } = wuchale()
    let isStarted = false
    return {
        ...plugin,
        async buildStart() {
            const config = await getConfig()
            for (const locale of config.locales.slice(1)) {
                this.addWatchFile(`${config.localesDir}/${locale}.po`)
            }
            // Starting it writes its files. If that happened on every build, each
            // would trigger the next one with `--watch`.
            if (isStarted) {
                return
            }
            // It finds new text while it builds the components, when the catalogs
            // may already have been read. The text would then be blank.
            const hub = await Hub.create(
                'cli',
                { ...config, logLevel: 'warn' },
                '.',
            )
            await hub.directVisit(false, false, false)
            await plugin.buildStart()
            isStarted = true
        },
        async watchChange(file) {
            if (file.endsWith('.po')) {
                await onFileChange({ file, read: () => readFile(file, 'utf8') })
            }
        },
    }
}

/**
 * Fails the build if the embedded UI has text from files that aren't listed in
 * EMBEDDED. That text would be blank, as only the main UI loads its catalog.
 * @returns {import('vite').Plugin}
 */
function checkEmbeddedText() {
    return {
        name: 'check-embedded-text',
        apply: 'build',
        buildEnd(buildError) {
            if (buildError) {
                return
            }
            const entry = [...this.getModuleIds()].find(id =>
                id.endsWith('/src/embed/index.ts'),
            )
            if (!entry) {
                this.error('src/embed/index.ts is not a part of the build')
            }
            const modules = new Set([entry])
            const missing = []
            for (const id of modules) {
                const info = this.getModuleInfo(id)
                const imported = [
                    ...(info?.importedIds ?? []),
                    ...(info?.dynamicallyImportedIds ?? []),
                ]
                if (imported.some(i => i.endsWith('/main.loader.svelte.js'))) {
                    missing.push(id)
                }
                for (const i of imported) {
                    modules.add(i)
                }
            }
            if (missing.length) {
                this.error(
                    `The embedded UI uses these files, add them to EMBEDDED in wuchale.config.js:\n${missing.join('\n')}`,
                )
            }
        },
    }
}
