import js from '@eslint/js';
import globals from 'globals';

const rules = {
  'no-empty': ['error', { allowEmptyCatch: true }],            // `catch (e) {}` is how we ignore blocked storage
  'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
};

export default [
  { ignores: ['node_modules/'] },
  js.configs.recommended,
  {
    files: ['js/**/*.js'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: { ...globals.browser } },
    rules,
  },
  {
    files: ['tests/**/*.{js,mjs}', 'tools/**/*.js', 'eslint.config.js'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: { ...globals.node } },
    rules,
  },
];
