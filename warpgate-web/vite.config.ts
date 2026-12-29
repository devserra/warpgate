import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'
import { i18n } from './src/i18n/vitePlugin.js'

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [i18n(), svelte()],
    base: '/@warpgate',
    build: {
        sourcemap: true,
        manifest: true,
        commonjsOptions: {
            include: [
                'src/gateway/lib/api-client/dist/*.js',
                'src/admin/lib/api-client/dist/*.js',
                '**/*.js',
            ],
            transformMixedEsModules: true,
        },
        rollupOptions: {
            input: {
                admin: 'src/admin/index.html',
                gateway: 'src/gateway/index.html',
                embed: 'src/embed/index.ts',
            },
        },
    },
    resolve: {
        tsconfigPaths: true,
    },
})
