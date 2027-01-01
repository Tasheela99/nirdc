import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  let apiOrigin = 'http://localhost:4000';
  if (env.VITE_API_URL) {
    try {
      apiOrigin = new URL(env.VITE_API_URL).origin;
    } catch {
      // Keep default localhost origin if VITE_API_URL is relative
    }
  }

  const allowedLocalOrigins = Array.from(
    new Set([
      apiOrigin,
      'http://localhost:4000',
      'http://127.0.0.1:4000',
      'http://localhost:5000',
      'http://127.0.0.1:5000',
    ])
  ).join(' ');

  return {
    plugins: [react()],
    server: {
      host: '0.0.0.0',
      port: 5173,
      cors: false,
      headers: {
        'X-Frame-Options': 'SAMEORIGIN',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Content-Security-Policy':
          `default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://*.amazonaws.com https://www.google-analytics.com https://*.google-analytics.com https://*.googletagmanager.com ${allowedLocalOrigins}; media-src 'self' https://*.amazonaws.com blob: ${allowedLocalOrigins}; font-src 'self' data:; connect-src 'self' ws: wss: ${allowedLocalOrigins} https://*.amazonaws.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com; frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none';`,
      },
      proxy: {
        '/api': {
          target: apiOrigin,
          changeOrigin: true,
          secure: false,
        },
      },
    },
    base: '/',
    resolve: {
      alias: {
        '@': '/src',
      },
    },
    build: {
      target: 'es2020',
      cssCodeSplit: true,
      sourcemap: false,
      minify: 'esbuild',
      rollupOptions: {
        onwarn(warning, warn) {
          if (
            warning.code === 'INVALID_ANNOTATION' &&
            warning.id?.includes('node_modules/zod')
          ) {
            return;
          }
          warn(warning);
        },
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom', 'react-router-dom'],
            'vendor-mui': ['@mui/material', '@mui/icons-material', '@mui/system'],
            'vendor-motion': ['framer-motion'],
            'vendor-utils': ['axios', 'zod', 'dompurify'],
          },
        },
      },
      chunkSizeWarningLimit: 600,
    },
  };
});
