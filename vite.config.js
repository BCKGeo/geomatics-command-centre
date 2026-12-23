import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // satellite.js v7 re-exports WASM modules that use top-level await
      // and node:module, breaking Vite's iife bundling. Redirect to our
      // shim that only re-exports the pure-JS SGP4 code.
      'satellite.js': path.resolve(import.meta.dirname, 'src/lib/satellite-shim.js'),
    },
  },
  build: {
    // Under /assets/ so the public/_headers rule and public/assets/404.html
    // both apply. The version folder gave every file a new URL, because browsers
    // could hold index.html cached for a year under the old ones.
    assetsDir: 'assets/v3',
    // maplibre-gl's WebGL engine is an irreducible ~1 MB; it's already isolated
    // into vendor-maplibre and loaded only where the map renders, so raise the
    // warning limit to silence the noise while still flagging a real regression
    // (maplibre-gl 6.20 minifies to ~1117 kB).
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        // Vite 8 bundles with Rolldown, whose manualChunks only accepts the
        // function form (Rollup's object shorthand is no longer supported).
        manualChunks: (id) => {
          const p = id.replace(/\\/g, '/')
          if (!p.includes('/node_modules/')) return
          if (/\/node_modules\/(react|react-dom|scheduler|react-router|react-router-dom)\//.test(p)) return 'vendor-react'
          if (p.includes('/node_modules/satellite.js/')) return 'vendor-satellite'
          if (p.includes('/node_modules/maplibre-gl/')) return 'vendor-maplibre'
        },
      },
    },
  },
})
