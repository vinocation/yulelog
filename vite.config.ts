import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

/**
 * Keeps `data/tree-data.json` and `assets/` in their root locations so
 * `scripts/scan.py` and `tui/tree_tui.py` work unchanged, while bundling
 * the exact static runtime files needed into `dist/` for GitHub Pages.
 */
function copyYulelogRuntimeAssets(): Plugin {
  return {
    name: 'copy-yulelog-runtime-assets',
    closeBundle() {
      const root = process.cwd();
      const distDir = resolve(root, 'dist');
      const assetsSrc = resolve(root, 'assets');
      const dataSrc = resolve(root, 'data/tree-data.json');

      if (existsSync(assetsSrc)) {
        cpSync(assetsSrc, resolve(distDir, 'assets'), { recursive: true });
      }
      if (existsSync(dataSrc)) {
        mkdirSync(resolve(distDir, 'data'), { recursive: true });
        cpSync(dataSrc, resolve(distDir, 'data/tree-data.json'));
      }
      writeFileSync(resolve(distDir, '.nojekyll'), '');
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [copyYulelogRuntimeAssets()],
  build: {
    target: 'es2022',
    outDir: 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three';
          return undefined;
        },
      },
    },
  },
});
