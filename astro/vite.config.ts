import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(() => ({
  // Root path by default; the GitHub Pages workflow sets VITE_BASE=/dailybodh/.
  base: process.env.VITE_BASE || '/',
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2020',
    outDir: 'dist',
    rollupOptions: {
      output: {
        // Stable asset paths, no content hashes. GitHub Pages caches index.html
        // for up to 10 minutes, so a cached shell could otherwise point at
        // hashed JS/CSS files that the next deploy removed, leaving the page
        // unstyled. The service worker revalidates these stable URLs online
        // and falls back to the cache offline.
        entryFileNames: 'assets/[name].js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name][extname]',
        manualChunks: {
          astronomy: ['astronomy-engine'],
          icons: ['lucide-react'],
        },
      },
    },
  },
}));
