// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'

// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [react()],
// })


import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { NodeGlobalsPolyfillPlugin } from "@esbuild-plugins/node-globals-polyfill";

export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'https://arch-testnet.gomaestro-api.org', // API server address
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/v0/rpc'), // Rewrite path to match the API endpoint
      },
    },
  },
  plugins: [react()],
  resolve: {
    alias: {
      buffer: "buffer",
    },
  },
  optimizeDeps: {
    esbuildOptions: {
      define: {
        global: "globalThis",
      },
      plugins: [
        NodeGlobalsPolyfillPlugin({
          buffer: true,
        }),
      ],
    },
  },
});
