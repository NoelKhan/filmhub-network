// Own flat config so the repo's lint gate never falls back to a parent config.
import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(js.configs.recommended, ...tseslint.configs.recommended, {
  ignores: ['node_modules/**'],
});
