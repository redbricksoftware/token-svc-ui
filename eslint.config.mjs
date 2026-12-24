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
              regex: '^@redbricksoftware/token-svc-sdk$',
              message:
                'Import from @redbricksoftware/token-svc-sdk/types in browser code; never the root barrel.',
            },
            {
              regex: '^@redbricksoftware/token-svc-sdk/proxy',
              message:
                'Never import server proxy helpers in browser code; use @redbricksoftware/token-svc-sdk/types.',
            },
          ],
        },
      ],
    },
  },
);
