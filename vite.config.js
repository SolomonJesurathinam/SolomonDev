import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('Sample.json') || id.includes('puzzleSamples.json')) return 'tool-samples';
          if (id.includes('node_modules')) {
            if (id.includes('pdf-lib') || id.includes('@pdf-lib')) return 'tool-pdf';
            if (id.includes('marked') || id.includes('katex') || id.includes('dompurify')) return 'tool-render';
            if (id.includes('@supabase')) return 'vendor-supabase';
            if (id.includes('lucide-react')) return 'vendor-icons';
            if (id.includes('react-router') || id.includes('/react/') || id.includes('/react-dom/')) return 'vendor-react';
          }
        }
      }
    }
  }
})
