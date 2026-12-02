import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';

// The same rules as before the move to ESLint 9 (`extends: ["next/core-web-vitals"]`).
export default defineConfig([...nextVitals, globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts'])]);
