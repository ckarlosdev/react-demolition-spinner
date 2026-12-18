import { copyFile } from 'node:fs/promises';
import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  sourcemap: true,
  target: 'es2019',
  external: ['react', 'react/jsx-runtime'],
  // Next.js (App Router): el componente usa hooks, así que es un Client Component
  banner: { js: '"use client";' },
  async onSuccess() {
    await copyFile('src/styles.css', 'dist/styles.css');
  },
});
