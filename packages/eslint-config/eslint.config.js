import prettierOptions from './prettier.js';

import barrelImports from '@couimet/eslint-plugin-barrel-imports';
import js from '@eslint/js';
import tsPlugin from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import prettierConfig from 'eslint-config-prettier';
import barrelBoundary from 'eslint-plugin-barrel-boundary';
import prettierPlugin from 'eslint-plugin-prettier';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import unicorn from 'eslint-plugin-unicorn';
import unusedImports from 'eslint-plugin-unused-imports';
import globals from 'globals';

/**
 * @typedef {object} ReactConfigPlugins
 * @property {import('eslint').ESLint.Plugin} ['react-hooks']
 * @property {import('eslint').ESLint.Plugin} react
 */

/**
 * @typedef {object} ReactConfigOptions
 * @property {ReactConfigPlugins} plugins
 * @property {Record<string, 'off' | 'warn' | 'error'>} [rules]
 */

/**
 * Returns an ESLint flat config array with React hooks and JSX safety rules.
 *
 * Consumers must install `eslint-plugin-react` and `eslint-plugin-react-hooks`
 * and pass both plugins via `options.plugins`.
 *
 * @param {ReactConfigOptions} options
 * @returns {import('eslint').Linter.FlatConfig[]}
 */
// eslint-disable-next-line @typescript-eslint/typedef -- JSDoc @param already provides the type
export function reactConfig(options) {
  if (!options?.plugins?.['react-hooks']) {
    throw new Error('reactConfig: options.plugins["react-hooks"] is required');
  }
  if (!options?.plugins?.['react']) {
    throw new Error('reactConfig: options.plugins["react"] is required');
  }

  return [
    {
      files: ['**/*.tsx'],
      plugins: options.plugins,
      rules: {
        'react-hooks/rules-of-hooks': 'error',
        'react-hooks/exhaustive-deps': 'warn',
        'react/jsx-key': 'error',
        'react/jsx-no-target-blank': 'error',
        ...options.rules,
      },
    },
  ];
}

export default [
  {
    ignores: ['**/dist/**', '**/node_modules/**', '**/coverage/**', '**/.history/**', '**/.turbo/**', 'pnpm-lock.yaml', '**/*.tsbuildinfo', '**/*.d.ts.map'],
  },
  barrelBoundary.configs['flat/recommended'],
  {
    files: ['**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}'],
    languageOptions: {
      parser: tsParser,
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.node, ...globals.browser },
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
      'simple-import-sort': simpleImportSort,
      'unused-imports': unusedImports,
      unicorn,
      prettier: prettierPlugin,
      'barrel-imports': barrelImports,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...tsPlugin.configs.recommended.rules,
      ...prettierConfig.rules,

      'prettier/prettier': ['error', { ...prettierOptions, endOfLine: 'auto' }],

      '@typescript-eslint/no-explicit-any': 'warn',
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          varsIgnorePattern: '^_',
          argsIgnorePattern: '^_',
          args: 'all',
          ignoreRestSiblings: true,
          vars: 'all',
        },
      ],
      '@typescript-eslint/no-empty-function': 'off',

      '@typescript-eslint/typedef': [
        'error',
        {
          parameter: true,
        },
      ],

      'simple-import-sort/imports': [
        'error',
        {
          groups: [['^\\^@'], ['^\\.\\.(?!/?$)', '^\\.\\./?$'], ['^\\./(?=.*/)(?!/?$)', '^\\.(?!/?$)', '^\\./?$']],
        },
      ],
      'simple-import-sort/exports': 'error',

      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': [
        'warn',
        {
          vars: 'all',
          varsIgnorePattern: '^_',
          args: 'after-used',
          argsIgnorePattern: '^_',
        },
      ],

      'barrel-imports/no-duplicate-barrel-imports': 'error',

      'require-await': 'error',

      'unicorn/expiring-todo-comments': [
        'error',
        {
          checkDates: true,
          allowWarningComments: false,
        },
      ],

      'unicorn/prefer-node-protocol': 'error',
    },
  },
  // Turns off core rules that TypeScript covers, and turns on no-var, prefer-const,
  // prefer-rest-params and prefer-spread. Scoped to TypeScript files, so no-undef
  // stays active for JavaScript.
  tsPlugin.configs['flat/eslint-recommended'],
  // An ambient class declares a private marker to keep nominal typing. No
  // implementation exists to read the marker, so the core rule reports a false
  // positive in a declaration file.
  {
    files: ['**/*.d.ts', '**/*.d.mts', '**/*.d.cts'],
    rules: {
      'no-unused-private-class-members': 'off',
    },
    name: 'couimet/declaration-files',
  },
  {
    files: ['**/*.{test,spec}.{js,jsx,mjs,cjs}', '**/{__tests__,tests}/**/*.{js,jsx,mjs,cjs}'],
    languageOptions: {
      globals: globals.jest,
    },
    name: 'couimet/jest-globals',
  },
];
