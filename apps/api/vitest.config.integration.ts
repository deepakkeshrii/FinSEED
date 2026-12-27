import { defineConfig } from 'vitest/config';

// Needs a real Postgres reachable at DATABASE_URL (see docker-compose.yml at the repo root).
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.integration.spec.ts'],
  },
});
