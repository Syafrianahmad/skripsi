import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

// no HTML sinks, and the app routes through location.hash only
const RESTRICTED = [
  ...['innerHTML', 'outerHTML', 'insertAdjacentHTML'].map((property) => ({
    property,
    message: 'Render through React; raw HTML opens an XSS hole.',
  })),
  { object: 'document', property: 'write', message: 'Render through React; raw HTML opens an XSS hole.' },
  ...['pushState', 'replaceState'].map((property) => ({ property, message: 'Navigate with location.hash.' })),
]

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-script-url': 'error',
      'no-restricted-properties': ['error', ...RESTRICTED],
    },
  },
  {
    // an override replaces the rule's options, so the shared list is repeated here
    files: ['src/{components,pages}/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-properties': [
        'error',
        ...RESTRICTED,
        { property: 'toFixed', message: 'Format numbers with formatDec, so Indonesian gets a decimal comma.' },
      ],
    },
  },
])
