// Translation setup for the web UI. The components keep their plain English
// text: wuchale finds it at build time and looks it up in src/i18n/locales/*.po,
// so changes merged from upstream don't conflict with the translations.
//
// `npm run i18n` updates the .po files and lists what still needs translating.

import { adapter as svelte } from '@wuchale/svelte'
import { createHeuristic, defaultHeuristicOpts, pofile } from 'wuchale'
import { getFuncNameNested } from 'wuchale/adapter-utils'
import { Transformer } from 'wuchale/adapter-vanilla'

// #region Which strings are text

const markupHeuristic = createHeuristic({
    ...defaultHeuristicOpts,
    ignoreElements: [...defaultHeuristicOpts.ignoreElements, 'kbd', 'samp'],
    urlAttribs: [],
    urlProps: [],
})

const TEXT_ATTRIBUTE =
    /^(alt|aria-description|aria-label|description|hint|label|message|placeholder|subtitle|title)$|(Hint|Label|Message|Placeholder|Text|Title)$/

// Properties, and variables or functions, whose strings are shown to the user
const TEXT_PROPERTY =
    /^(category|dangerous|description|hint|label|message|note|subtitle|text|title)$/
const TEXT_NAME =
    /^(error|impact|label|msg|placeholder|success|text|TRIGGERS|verbs)$|_LABELS$|(Error|Failure|Feedback|Label|Message|Placeholder|Text|Title|Warning|Wording)$/

const TEXT_CALLS = new Set([
    'alert',
    'confirm',
    'confirmWithWarning',
    'fieldSets.push',
])
// What a variable is called says nothing about the arguments of a function
// called for its value, unless the function passes them through
const PASS_THROUGH_CALLS = /^(\$state|\$derived|\$derived\.by|list|Map)$/

// Text which nothing in the code tells apart from an enum value, an identifier
// or a CSS class. Anything missing here just stays in English.
/** @type {Record<string, string[]>} */
const EXTRA_TEXT = {
    'src/admin/config/AdminRole.svelte': ['Other'],
    'src/admin/config/AdminRolePermissionsBadge.svelte': [
        'permission',
        'permissions',
    ],
    'src/admin/config/Tickets.svelte': ['Approved', 'Denied'],
    'src/admin/config/ldap/LdapConnectionFields.svelte': [
        'E-mail',
        'SAM account name',
        'User principal name',
    ],
    'src/admin/config/ldap/LdapUserBrowser.svelte': ['(filtered from {0})'],
    'src/admin/config/parameters/PostQuantumPolicy.svelte': [
        '{0} targets have no post-quantum key exchange',
    ],
    'src/admin/config/target-groups/CreateTargetGroup.svelte': ['None'],
    'src/admin/config/target-groups/TargetGroup.svelte': ['None'],
    'src/admin/config/targets/ssh/Options.svelte': [' — default'],
    'src/admin/log-viewer/LogViewer.svelte': [
        '(image entrypoint)',
        'created',
        'for',
        'from',
        'no content type',
        'no images named',
        'no response',
        'of',
        'updated',
    ],
    'src/admin/log-viewer/ResourceChangeEntry.svelte': [
        'access role',
        'admin role',
        'changed',
        'none',
        'parameters',
        'secret backend',
        'set',
        'target',
        'target group',
        'user',
    ],
    'src/admin/status/NetworkStatus.svelte': [
        'Certificate',
        'disabled',
        'enabled',
    ],
    'src/admin/status/Sessions.svelte': ['<logging in>', '<not logged in>'],
    'src/common/groups.ts': ['Ungrouped'],
    'src/gateway/AuthorizeTerminal.svelte': [
        ' and ',
        'full API access as you',
        'full API access as you, including your admin permissions',
    ],
    'src/gateway/TicketRequests.svelte': [
        'Dismiss',
        'Expired',
        'Expires',
        'Revoke',
    ],
}

// Looks like a sentence, but is sent or copied verbatim
const NOT_TEXT = [/-----BEGIN /, /^Authorization: /]
// Developer output, and text converted to bytes one character at a time, which
// only works for ASCII
const NOT_TEXT_CALLS = /^(console\.|\$inspect|Uint8Array\.)/

const hasSeveralWords = body => /\p{L}\S*\s+\S*\p{L}/u.test(body)
const startsLikeSentence = body => /^[^\p{L}]*(\p{Lu}|e\.g\. )/u.test(body)

/** Whether the code around a string names it as text, `null` if it doesn't say */
function isNamedAsText(path, body) {
    // Within a function or an expression, these are mostly identifiers
    const isLowerCaseWord = /^\p{Ll}\S*$/u.test(body)
    for (const scope of path.toReversed()) {
        switch (scope.type) {
            case 'property':
                if (TEXT_PROPERTY.test(scope.name)) {
                    return true
                }
                // `{ Created: 'New' }` is a lookup table, named by its variable
                if (/^[a-z]/.test(scope.name)) {
                    return false
                }
                break
            case 'assignment':
                return (
                    (!isLowerCaseWord &&
                        scope.targets?.some(t => TEXT_NAME.test(t))) ||
                    null
                )
            case 'attribute':
                return TEXT_ATTRIBUTE.test(scope.name) || null
            case 'call':
                if (TEXT_CALLS.has(scope.name)) {
                    return true
                }
                if (!PASS_THROUGH_CALLS.test(scope.name)) {
                    return null
                }
                break
            case 'function':
            case 'method':
                return (!isLowerCaseWord && TEXT_NAME.test(scope.name)) || null
            case 'element':
                return null
        }
    }
    return null
}

/** @type {import('wuchale').HeuristicFunc} */
export function isText(txt, file) {
    const body = Array.isArray(txt.body) ? txt.body.join('\n') : txt.body
    const scope = txt.path.at(-1)
    if (scope?.type === 'element') {
        // An element that only holds others, but within a sentence: wuchale then
        // looks for their text in that of the sentence, so it has to be there
        const hasTextInside = /<\d+>/.test(body)
        return hasTextInside ? 'message' : markupHeuristic(txt, file)
    }
    if (EXTRA_TEXT[file]?.includes(body)) {
        return 'message'
    }
    // Neither an acronym nor a lone letter, like in `0x` or a plural `s`
    const hasWord =
        (/\p{L}{2}/u.test(body) && /\p{Ll}/u.test(body)) ||
        body.startsWith('e.g. ')
    if (!hasWord || NOT_TEXT.some(p => p.test(body))) {
        return false
    }
    if (scope?.type === 'attribute') {
        const isSample = /placeholder$/i.test(scope.name)
        return TEXT_ATTRIBUTE.test(scope.name) &&
            (!isSample || startsLikeSentence(body))
            ? 'message'
            : false
    }
    if (
        txt.path.some(
            s =>
                (s.type === 'call' && NOT_TEXT_CALLS.test(s.name)) ||
                (s.type === 'attribute' && s.name === 'class'),
        )
    ) {
        return false
    }
    const named = isNamedAsText(txt.path, body)
    if (named === null) {
        return hasSeveralWords(body) && startsLikeSentence(body)
            ? 'message'
            : false
    }
    return named ? 'message' : false
}

// #endregion

// #region Which strings are values

// Translating a string that the code compares, or uses as a key, breaks the
// feature in every language but English. The heuristic can't see these uses, so
// they are left out while the code is walked, whatever they look like.
const isString = node =>
    (node.type === 'Literal' && typeof node.value === 'string') ||
    (node.type === 'TemplateLiteral' && node.expressions.length === 0)

const visitors = {
    visitBinaryExpression(original, node) {
        if (!/^([!=]==?|in)$/.test(node.operator)) {
            return original.call(this, node)
        }
        return [node.left, node.right]
            .filter(n => !isString(n))
            .flatMap(n => this.visit(n))
    },
    visitSwitchCase(_original, node) {
        return node.consequent.flatMap(n => this.visit(n))
    },
    visitProperty(original, node) {
        if (node.computed || !isString(node.key)) {
            return original.call(this, node)
        }
        return this.inScopeVisit(
            { type: 'property', name: String(node.key.value) },
            node.value,
        )
    },
    visitMemberExpression(original, node) {
        if (node.computed && isString(node.property)) {
            return this.visit(node.object)
        }
        if (
            node.object.type === 'ArrayExpression' &&
            /^(includes|indexOf)$/.test(node.property.name)
        ) {
            return []
        }
        return original.call(this, node)
    },
    // Ignored by wuchale, but the UI shows these messages, see `stringifyError`
    visitThrowStatement(_original, node) {
        return this.visit(node.argument)
    },
}
for (const [name, visitor] of Object.entries(visitors)) {
    const original = Transformer.prototype[name]
    if (typeof original !== 'function') {
        throw new Error(
            `wuchale no longer has ${name}(), adapt ${import.meta.url}`,
        )
    }
    Transformer.prototype[name] = function (node) {
        return visitor.call(this, original, node)
    }
}

// #endregion

/** One PO file per translation, in the order of the source files */
function translations() {
    return async opts => {
        const storage = await pofile()(opts)
        const { load, loadRaw, save, saveRaw } = storage
        // The text itself is in the components. A PO file for it would only be a
        // copy, from which text of other branches gets back into the translations.
        const isSource = locale => locale === opts.sourceLocale
        return Object.assign(storage, {
            files: storage.files.filter(
                f => f !== storage.filesByLoc.get(opts.sourceLocale),
            ),
            // Saving is otherwise only done when some text has changed, which would
            // leave a language that was just added without a file
            load: async () => {
                const items = await load.call(storage)
                const { files, fileExistsCache } = storage
                if (files.some(f => fileExistsCache.get(f) === false)) {
                    await storage.save(items)
                }
                return items
            },
            loadRaw: async locale =>
                isSource(locale) ? null : loadRaw.call(storage, locale),
            saveRaw: async (items, headers, locale) =>
                isSource(locale)
                    ? undefined
                    : saveRaw.call(storage, items, headers, locale),
            // New text would otherwise go to the end of the file, where branches
            // that add some always conflict
            save: items => {
                const sortKey = item =>
                    `${item.references[0]?.file ?? '~'}\n${item.translations.get(opts.sourceLocale)}`
                const keyed = items.map(item => [sortKey(item), item])
                keyed.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
                return save.call(
                    storage,
                    keyed.map(([, item]) => item),
                )
            },
        })
    }
}

const common = {
    storage: translations(),
    heuristic: isText,
    // Changing the language reloads the page, so the text doesn't have to be
    // reactive. The reactive mode adds `$derived` to every component, which
    // silently breaks those that aren't written with runes.
    runtime: {
        useReactive: false,
        initReactive: (path, file) =>
            file.endsWith('.svelte') && getFuncNameNested(path)[0] != null
                ? null
                : false,
    },
}

// These are also injected into the pages of HTTP targets, where loading the
// whole catalog for a few words would be wasteful. They carry their own instead.
// The build fails if one is missing here, see src/i18n/vitePlugin.js
const EMBEDDED = [
    'src/embed/**/*.{svelte,ts}',
    'src/common/BannerModal.svelte',
    'src/common/helpers.ts',
    'src/gateway/lib/api.ts',
]

/** @type {import('wuchale').Config} */
export default {
    locales: ['en', 'zh-CN'],
    localesDir: 'src/i18n/locales',
    // Would otherwise send the text to Gemini when GEMINI_API_KEY is set
    ai: null,
    adapters: {
        main: svelte({
            ...common,
            files: {
                include: ['src/**/*.{svelte,ts}'],
                ignore: [
                    ...EMBEDDED,
                    'src/**/*.d.ts',
                    'src/*/lib/api-client/**',
                    // Type names of the config schema viewer
                    'src/admin/lib/jsonSchema.ts',
                ],
            },
        }),
        embed: svelte({
            ...common,
            files: EMBEDDED,
            loading: { direct: true, granular: true, group: [EMBEDDED] },
        }),
    },
}
