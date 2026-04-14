import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react'

export default defineConfig({
    root: "./vite",
    base: "./",
    build: {
        outDir: "../dist"
    },
    server: {
        port: 5173
    },
    plugins: [
        react(),
        tailwindcss()
    ],
})