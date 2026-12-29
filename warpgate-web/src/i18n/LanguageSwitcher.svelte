<script lang="ts">
    import { faGlobe } from '@fortawesome/free-solid-svg-icons'
    import {
        Dropdown,
        DropdownItem,
        DropdownMenu,
        DropdownToggle,
    } from '@sveltestrap/sveltestrap'
    import Fa from 'svelte-fa'
    import { changeLocale, getLocale, LOCALE_NAMES } from './locale'
    import { locales } from './locales/data.js'

    const current = getLocale()
</script>

<Dropdown>
    <DropdownToggle
        color="link"
        class="d-flex align-items-center gap-2 text-nowrap px-2 py-1 py-sm-0 me-2"
        title="Language"
    >
        <Fa icon={faGlobe} fw />
        <span class="d-none d-sm-inline">{LOCALE_NAMES[current]}</span>
    </DropdownToggle>
    <DropdownMenu end>
        {#each locales as locale (locale)}
            <DropdownItem
                active={locale === current}
                lang={locale}
                onclick={() => changeLocale(locale)}
            >
                {LOCALE_NAMES[locale]}
            </DropdownItem>
        {/each}
    </DropdownMenu>
</Dropdown>
