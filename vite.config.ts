import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/egm-lalocura/',
  plugins: [react()],
})
