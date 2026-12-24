import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

export default tseslint.config(
  { ignores: ['dist/**', 'node_modules/**', 'eslint.config.mjs'] },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}', 'test/**/*.{ts,tsx}'],
    plugins: {
      'react-hooks': reactHooks,
    },
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^@redbricksoftware/token-svc-shared-dto$',
              message:
                'Import from @redbricksoftware/token-svc-shared-dto/token-svc/<file> directly; never the root barrel.',
            },
            {
              regex: '^@redbricksoftware/token-svc-shared-dto/dist',
              message:
                'Never import the stale /dist/... path; use the public subpath (e.g. @redbricksoftware/token-svc-shared-dto/token-svc/<file>).',
            },
          ],
        },
      ],
    },
  },
);
