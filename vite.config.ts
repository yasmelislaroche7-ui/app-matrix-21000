
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    outDir: 'dist/public',
    rollupOptions: {
      input: {
        main: './public/index.html'
      }
    }
  },
  server: {
    port: 3000,
    host: '0.0.0.0'
  }
});
