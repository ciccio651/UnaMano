import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  const isDev = process.env.NODE_ENV !== 'production';

  return {
    plugins: [react()],
    resolve: {
      alias: { '@': path.resolve(__dirname, '.') },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      // In dev: proxy le chiamate API al server Express locale
      ...(isDev && {
        proxy: {
          '/api': {
            target: 'http://localhost:3000',
            changeOrigin: true,
          },
        },
      }),
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
    },
  };
});
