import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  css: {
    preprocessorOptions: {
      scss: {
additionalData: '@use "css/base/variables" as *;'
      },
    },
  },
  resolve: {
    alias: {
      'css': path.resolve(__dirname, 'public/css'),
    },
  },
});
