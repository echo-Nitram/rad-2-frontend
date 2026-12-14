import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import pymePlugin from './server/pyme-plugin.js'
export default defineConfig({ plugins: [react(), pymePlugin()] })
