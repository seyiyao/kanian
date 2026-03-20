const js = require('@eslint/js');

/* =========================================
   GLOBAL DEFINITIONS
========================================= */

const nodeGlobals = {
  console: 'readonly',
  process: 'readonly',
  __dirname: 'readonly',
  __filename: 'readonly',
  module: 'readonly',
  require: 'readonly',
  exports: 'readonly',
  Buffer: 'readonly',
  setTimeout: 'readonly',
  clearTimeout: 'readonly',
  setInterval: 'readonly',
  clearInterval: 'readonly',
  setImmediate: 'readonly',
  clearImmediate: 'readonly',
  URLSearchParams: 'readonly'
};

const browserGlobals = {
  window: 'readonly',
  document: 'readonly',
  navigator: 'readonly',
  location: 'readonly',
  localStorage: 'readonly',
  sessionStorage: 'readonly',
  Blob: 'readonly',
  URL: 'readonly',
  alert: 'readonly',
  confirm: 'readonly',
  FormData: 'readonly',
  AbortController: 'readonly',
  fetch: 'readonly',
  Chart: 'readonly',
  io: 'readonly',
  pdfMake: 'readonly',
  setTimeout: 'readonly',
  clearTimeout: 'readonly',
  setInterval: 'readonly',
  clearInterval: 'readonly',
  URLSearchParams: 'readonly',
  self: 'readonly',
  caches: 'readonly'
};

/* =========================================
   CONFIG
========================================= */

module.exports = [

  /* -------------------- IGNORE -------------------- */
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/build/**',
      '**/coverage/**',
      '**/.vite/**',
      '**/*.min.js',
      '**/*.bundle.js',
      '**/*.map',
      '**/public/vendor/**'
    ]
  },

  js.configs.recommended,

  /* -------------------- DEFAULT NODE (CommonJS Backend) -------------------- */
  {
    files: ['**/*.js', '**/*.cjs'],
    ignores: ['tests/e2e/**/*.js'], // 🔥 Wichtig
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'commonjs',
      globals: nodeGlobals
    },
    rules: {
      quotes: ['warn', 'single', { avoidEscape: true }],
      semi: ['warn', 'always'],
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }]
    }
  },

  /* -------------------- ESM (TOOLS / VITE / MJS) -------------------- */
  {
    files: ['**/*.mjs', 'vite.config.js', 'tools/**/*.mjs', 'scripts/**/*.mjs'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: nodeGlobals
    }
  },

  /* -------------------- UNIT TESTS (JEST / CJS) -------------------- */
  {
    files: ['tests/**/*.js', '__mocks__/**/*.js'],
    ignores: ['tests/e2e/**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'commonjs',
      globals: {
        ...nodeGlobals,
        jest: 'readonly',
        describe: 'readonly',
        it: 'readonly',
        test: 'readonly',
        expect: 'readonly',
        beforeEach: 'readonly',
        afterEach: 'readonly'
      }
    }
  },

  /* -------------------- E2E TESTS (PLAYWRIGHT / ESM) -------------------- */
  {
    files: ['tests/e2e/**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...nodeGlobals
      }
    }
  },

  /* -------------------- BROWSER -------------------- */
  {
    files: ['public/**/*.js', 'src/**/public/**/*.js', 'service-worker.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'script',
      globals: browserGlobals
    }
  },

  /* -------------------- CORE ↔ TENANT ISOLATION -------------------- */
  {
    files: ['src/core/**/*'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: ['@tenant/*', '../tenant/*', '../../tenant/*'] }
      ]
    }
  },
  {
    files: ['src/tenant/**/*'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: ['@core/*', '../core/*', '../../core/*'] }
      ]
    }
  }
];