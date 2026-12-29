import { mount } from 'svelte'
import 'common/modifiedLinkClicks'
import { initI18n } from 'i18n'

initI18n().then(async () => {
    // Comes with the theme, which has to be loaded after the styles of the app
    const { default: App } = await import('./App.svelte')
    mount(App, {
        // biome-ignore lint/style/noNonNullAssertion: x
        target: document.getElementById('app')!,
    })
})
