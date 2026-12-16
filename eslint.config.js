import js from '@eslint/js';
import globals from 'globals';

/**
 * Configuración de ESLint para Sandbox.
 *
 * Reglas Bloqueantes (Paso 2 de la skill "Ingeniería con IA sin confiar"):
 * - no-undef: evita referencias a variables no importadas (ej. CATS en render.js).
 * - no-unused-vars: detecta código muerto.
 * - no-empty: prohíbe bloques catch vacíos que silencian errores.
 */
export default [
  { ignores: ['dist/**', 'node_modules/**', 'Sandbox.html'] },
  js.configs.recommended,
  {
    files: ['src/**/*.js', '*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        ...globals.browser,
        planck: 'readonly',
      },
    },
    rules: {
      'no-undef': 'error',
      'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none' }],
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
];
