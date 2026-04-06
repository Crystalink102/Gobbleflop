import { defineConfig } from 'vite';

export default defineConfig({
  resolve: {
    conditions: ['node'],
    mainFields: ['module', 'jsdoc', 'main'],
  },
  build: {
    rollupOptions: {
      external: ['better-sqlite3'],
    },
  },
});
