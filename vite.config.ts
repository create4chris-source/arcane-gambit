import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

// GitHub Pages serves the app from a subfolder; Vercel serves it from the root
const base = process.env.BASE_PATH ?? '/';
const { version } = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, 'package.json'), 'utf8'));
/** Link previews in WhatsApp and elsewhere need a full address. */
const [owner, repo] = (process.env.GITHUB_REPOSITORY ?? '').split('/');
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}/`
  : repo
    ? `https://${owner}.github.io/${repo}/`
    : base;
const commit = (process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.GITHUB_SHA ?? '').slice(0, 7);

export default defineConfig(() => {
  return {
    base,
    define: {
      'import.meta.env.VITE_APP_VERSION': JSON.stringify(commit ? `${version} (${commit})` : version),
    },
    plugins: [
      // Every text on the page goes through src/i18n on its way to React
      react({ jsxImportSource: '@/src/i18n' }),
      {
        // Bundled as a dependency, as the React plugin asks, it would hold a second and empty dictionary
        name: 'one-dictionary',
        apply: 'serve' as const,
        configResolved(config) {
          for (const deps of [config.optimizeDeps, config.environments.client.optimizeDeps]) {
            deps.include = deps.include?.filter((name) => !name.includes('i18n')).concat('react/jsx-runtime', 'react/jsx-dev-runtime');
          }
        },
      },
      tailwindcss(),
      VitePWA({
        registerType: 'prompt',
        injectRegister: false, // src/services/pwaUpdate.ts registers it
        includeAssets: [
          'icon.svg',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
        ],
        manifest: {
          id: base,
          name: "ARCANE GAMBIT: 3D Wizard's Chess",
          short_name: 'ArcaneChess',
          description:
            'Free chess in 3D or 2D with a coach that explains every move. No account, no ads, works offline.',
          theme_color: '#0B0D14',
          background_color: '#0B0D14',
          display: 'standalone',
          orientation: 'any',
          start_url: base,
          scope: base,
          categories: ['games', 'board', 'strategy'],
          lang: 'en',
          // Shown by Android before it installs the app
          screenshots: [
            ['today', 'A short plan for each day'],
            ['game', 'Play bots on a 3D or flat board'],
            ['coach', 'A coach comments on every move'],
            ['opening', 'Learn openings and remember them'],
          ].map(([file, label]) => ({
            src: `${base}screenshots/${file}.webp`,
            sizes: '540x960',
            type: 'image/webp',
            form_factor: 'narrow' as const,
            label,
          })),
          icons: [
            {
              src: `${base}pwa-192x192.png`,
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: `${base}pwa-512x512.png`,
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: `${base}pwa-maskable-512x512.png`,
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
            {
              src: `${base}icon.svg`,
              sizes: 'any',
              type: 'image/svg+xml',
              purpose: 'any',
            },
          ],
        },
        workbox: {
          clientsClaim: true,
          importScripts: ['sw-update.js'],
          globPatterns: ['**/*.{js,css,html,ico,png,webp,svg,woff,woff2}'],
          // Stockfish is most of the download; keeping it out lets updates install on slow networks
          globIgnores: ['engine/**', 'sw-update.js', 'assets/aistudio/**', 'screenshots/**'],
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          runtimeCaching: [
            {
              urlPattern: /\/engine\/stockfish-19-lite-single\.(?:js|wasm)$/,
              handler: 'CacheFirst',
              options: {
                cacheName: 'stockfish-19',
                cacheableResponse: {
                  statuses: [200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
      }),
      {
        name: 'link-preview',
        transformIndexHtml: () => [
          { tag: 'meta', attrs: { property: 'og:url', content: siteUrl } },
          { tag: 'meta', attrs: { property: 'og:image', content: `${siteUrl}share.jpg` } },
          { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
          { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
          { tag: 'meta', attrs: { property: 'og:image:alt', content: 'A 3D chess board in Arcane Gambit' } },
        ],
      },
      // Served beside the app so an older version can read what a waiting update brings
      {
        name: 'emit-release-notes',
        apply: 'build' as const,
        generateBundle() {
          this.emitFile({
            type: 'asset',
            fileName: 'releases.json',
            source: fs.readFileSync(path.resolve(import.meta.dirname, 'src/releases.json'), 'utf8'),
          });
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build' as const,
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    worker: {
      format: 'es' as const,
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
