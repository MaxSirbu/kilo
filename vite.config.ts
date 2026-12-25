import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  // The oldest WebView the app accepts, see minSdkVersion in android/variables.gradle.
  build: { outDir: 'dist', emptyOutDir: true, target: 'chrome111' },
  server: { host: '127.0.0.1', port: 5230, strictPort: true },
});
