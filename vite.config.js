import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  base: "/SK8/",
  plugins: [react()],
  optimizeDeps: {
    include: [
      'react-dom/client',
      '@react-three/fiber',
      '@react-three/drei',
      'three',
    ],
    exclude: [],
  },
  resolve: {
    alias: {
      'react-dom/client': 'react-dom/client',
    },
  },
})