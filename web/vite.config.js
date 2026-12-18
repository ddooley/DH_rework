// DataHarmonizer web app.
//   yarn dev        dev server (schemas imported directly from web/templates)
//   yarn build:web  web/dist/index.html with all app JS and CSS inlined, so it
//                   opens straight from disk; schemas are separate classic
//                   scripts in web/dist/dist-schemas, loaded when picked.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { htmlAsText, dataHarmonizerStatic } from '../tools/vite-plugins.js';

const webDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.dirname(webDir);

export default defineConfig(({ command }) => ({
  root: webDir,
  base: './',
  resolve: {
    alias: {
      '@': rootDir,
      schemas: path.join(webDir, command === 'serve' ? 'schemas.dev.js' : 'schemas.js'),
    },
  },
  plugins: [
    htmlAsText(),
    react(),
    ...(command === 'build' ? [viteSingleFile(), dataHarmonizerStatic({ webDir })] : []),
  ],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 8000,
  },
  server: { port: 8080, fs: { allow: [rootDir] } },
}));
