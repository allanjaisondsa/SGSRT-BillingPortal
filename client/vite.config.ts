import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss()],
    server:{
      allowedHosts:["monkfish-precise-actively.ngrok-free.app","send-secret-fitting-rendering.trycloudflare.com"]
    }
})
