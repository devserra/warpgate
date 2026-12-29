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

<Dropdown direction="up">
    <DropdownToggle
        color="link"
        class="d-flex align-items-center gap-2"
        title="Language"
    >
        <Fa icon={faGlobe} fw />
        {LOCALE_NAMES[current]}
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
