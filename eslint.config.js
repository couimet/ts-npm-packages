import baseConfig from '@couimet/eslint-config/eslint';

export default [
  ...baseConfig,
  {
    ignores: ['.claude-work/**', 'packages/prisma-extension-soft-delete/tests/integration/generated/**'],
  },
];
