import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Base path must match the repository name so assets resolve correctly
// when served from https://<username>.github.io/todo-app/
export default defineConfig({
  base: '/todo-app/',
  plugins: [react()],
})
