// ESLint flat config. Next.js 16 removed `next lint`, so `npm run lint`
// runs ESLint directly. Next's config brings the React, hooks and Next.js
// rules and the TypeScript parser; the Prettier config turns off the style
// rules Prettier owns and reports formatting as `prettier/prettier` errors.
import next from 'eslint-config-next'
import prettier from 'eslint-plugin-prettier/recommended'

export default [
  {
    ignores: [
      '.next/**',
      'coverage/**',
      'dist/**',
      'extension/**',
      'next-env.d.ts'
    ]
  },
  ...next,
  prettier,
  {
    rules: {
      'import/no-anonymous-default-export': 'off'
    }
  }
]
