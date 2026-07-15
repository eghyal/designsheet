import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  const replaceOklabPlugin = () => {
    return {
      name: 'replace-oklab',
      enforce: 'post' as const,
      generateBundle(options, bundle) {
        for (const fileName in bundle) {
          if (fileName.endsWith('.css')) {
            const chunk = bundle[fileName];
            if (chunk.type === 'asset' && typeof chunk.source === 'string') {
              chunk.source = chunk.source.replace(/color-mix\(in oklab,currentcolor 50%,transparent\)/g, 'rgba(156, 163, 175, 0.5)');
            }
          }
        }
      },
      transform(code, id) {
        if (id.endsWith('.css')) {
          return code.replace(/color-mix\(in oklab,currentcolor 50%,transparent\)/g, 'rgba(156, 163, 175, 0.5)');
        }
      }
    };
  };

  return {
    plugins: [react(), tailwindcss(), replaceOklabPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
