import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react-swc'
import { defineConfig } from 'vite'
import glsl from 'vite-plugin-glsl'

// Cross-origin isolation enables the shared memory used by the simulation.
const headers = {
  'Cross-Origin-Embedder-Policy': 'credentialless',
  'Cross-Origin-Opener-Policy': 'same-origin',
}

export default defineConfig({
  // Relative paths work under any GitHub Pages address.
  base: './',
  plugins: [react(), tailwindcss(), glsl()],
  resolve: {
    alias: {
      '@': resolve(__dirname, './app'),
      '√': resolve(__dirname, './voroforce'),
    },
  },
  server: { port: 3000, headers },
  preview: { port: 3000, headers },
})
