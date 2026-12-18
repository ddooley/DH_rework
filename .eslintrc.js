module.exports = {
  ignorePatterns: [
    '.eslintrc.js',
    '**/vite.config.js',
    '**/dist/**/*.js',
    '.venv',
  ],
  env: {
    browser: true,
    es2021: true,
  },
  extends: ['eslint:recommended', 'prettier'],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
  rules: {},
  globals: { vi: 'readonly', describe: 'readonly', test: 'readonly', it: 'readonly', expect: 'readonly', beforeEach: 'readonly', afterEach: 'readonly' },
};
