import { initI18n } from 'i18n'
import { mount } from 'svelte'
import '../theme'

initI18n().then(async () => {
    const { default: Root } = await import('./Root.svelte')
    mount(Root, {
        // biome-ignore lint/style/noNonNullAssertion: x
        target: document.getElementById('app')!,
    })
})
