import { renameSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import { servePrintFeed } from './server/print-feeds.mjs';

// Three entry points: the 3D model, the e-ink dashboard studies, and the real
// panel. Without this the default build picks up index.html only and silently
// drops the others.
export default defineConfig(({ mode }) => mode === 'showcase' ? {
  base: './',
  publicDir: false,
  resolve: {
    alias: [{
      find: /^.*\/data\/floorplan\.json$/,
      replacement: resolve(import.meta.dirname, 'src/dashboard/showcase-plan.js'),
    }],
  },
  build: {
    outDir: 'dist-showcase',
    rollupOptions: { input: resolve(import.meta.dirname, 'dashboard.html') },
  },
  plugins: [{
    name: 'showcase-index',
    generateBundle() {
      if ([...this.getModuleIds()].some(id => id.endsWith('/data/floorplan.json'))) {
        this.error('The public gallery must use the fictional floor plan.');
      }
    },
    writeBundle({ dir }) {
      renameSync(resolve(dir, 'dashboard.html'), resolve(dir, 'index.html'));
    },
  }],
} : {
  plugins: [{
    name: 'living-print-feeds',
    configureServer(server) { server.middlewares.use(servePrintFeed); },
    configurePreviewServer(server) { server.middlewares.use(servePrintFeed); },
  }],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        dashboard: resolve(import.meta.dirname, 'dashboard.html'),
        panel: resolve(import.meta.dirname, 'panel.html'),
      },
    },
  },
  server: {
    // api.porssisahko.net sends no CORS header, so the browser cannot fetch it
    // directly. In dev the server relays it; whatever hosts the panel for real
    // does the same (server/index.mjs). See src/adapters/porssisahko.js.
    // FMI is relayed too, so the panel only ever talks to its own origin.
    proxy: {
      '/api/fmi': {
        target: 'https://opendata.fmi.fi',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api\/fmi/, ''),
      },
      '/api/porssisahko': {
        target: 'https://api.porssisahko.net',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api\/porssisahko/, ''),
      },
    },
  },
});
