import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Resolves the path aliases declared in tsconfig.json, including the ones
  // added by `nest g library`. Requires Vite 8, which ships this option.
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.spec.ts'],
    // Integration specs need a real Postgres (DATABASE_URL) — run them explicitly via `npm run test:integration`.
    exclude: ['**/node_modules/**', '**/*.integration.spec.ts'],
  },
});
