import { defineConfig, transformWithEsbuild } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Enables JSX syntax inside root-level .js files in both dev and production builds
 * so the project stays flat-root with App.js instead of nested src/*.jsx files.
 */
const jsAsJsxPlugin = () => ({
  name: 'js-as-jsx',
  enforce: 'pre',
  async transform(code, id) {
    if (!id.endsWith('.js') || id.includes('node_modules')) return null;
    return transformWithEsbuild(code, id, {
      loader: 'jsx',
      jsx: 'automatic',
    });
  },
});

export default defineConfig({
  plugins: [jsAsJsxPlugin(), react()],
  optimizeDeps: {
    esbuildOptions: {
      loader: {
        '.js': 'jsx',
      },
    },
  },
});
