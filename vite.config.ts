import { existsSync } from 'node:fs'
import { join } from 'node:path'
import react from '@vitejs/plugin-react'
import { loadEnv } from 'vite'
import { configDefaults, defineConfig } from 'vitest/config'
import { inlineCss, withCsp } from './csp.ts'

const FALLBACK_SITE_ORIGIN = 'https://syafrianahmad.github.io'

export default defineConfig(({ mode }) => {
  process.env.VITE_SITE_ORIGIN = loadEnv(mode, process.cwd(), 'VITE_').VITE_SITE_ORIGIN || FALLBACK_SITE_ORIGIN

  const distBuilt = existsSync(join(process.env.DIST_DIR ?? 'dist', 'index.html'))

  return {
    base: process.env.BASE_PATH ?? '/',
    plugins: [
      react(),
      { name: 'csp', apply: 'build', transformIndexHtml: { order: 'post', handler: (html, ctx) => withCsp(inlineCss(html, ctx.bundle)) } },
    ],
    build: { assetsInlineLimit: 0 },
    test: {
      environment: 'node',
      exclude: [...configDefaults.exclude, 'e2e/**', ...(process.env.CI && !distBuilt ? ['dist.test.ts'] : [])],
    },
  }
})
