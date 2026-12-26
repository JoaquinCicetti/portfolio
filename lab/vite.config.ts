import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/** Other sites load the tracker, so its address cannot carry a hash. */
function entryName(entry: { name: string }) {
  return entry.name === 'analytics' ? 'analytics.js' : 'assets/[name]-[hash].js'
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      input: { index: 'index.html', analytics: 'src/analytics/tracker.ts' },
      output: { entryFileNames: entryName },
    },
  },
  server: {
    proxy: { '/api': 'http://localhost:8787' },
  },
})
