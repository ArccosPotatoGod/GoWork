import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react'
import eslint from 'vite-plugin-eslint';

export default defineConfig({
    root: "./vite",
    base: "./",
    build: {
        outDir: "../dist",
        rollupOptions: {
            input: "./vite/index.html",
        },
    },
    server: {
        port: 5173
    },
    plugins: [
        react(),
        tailwindcss(),
        eslint()
    ],
})
