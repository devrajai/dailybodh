import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(() => ({
  // Root path by default; the GitHub Pages workflow sets VITE_BASE=/dailybodh-astro/.
  base: process.env.VITE_BASE || '/',
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2020',
    outDir: 'dist',
    rollupOptions: {
      output: {
        manualChunks: {
          astronomy: ['astronomy-engine'],
          icons: ['lucide-react'],
        },
      },
    },
  },
}));
