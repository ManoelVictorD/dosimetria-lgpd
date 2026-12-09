import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/dosimetria-lgpd/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      includeAssets: ['icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'],
      manifest: {
        background_color: '#FBF3F5',
        description:
          'Simulador de dosimetria de multas da ANPD (LGPD): faixa estimada pela regra vigente (Res. CD/ANPD nº 4/2023) e pela minuta da CP 02/2026, com o que fazer para reduzir. Tudo local e offline, em pt-BR.',
        display: 'standalone',
        icons: [
          {
            purpose: 'any',
            sizes: '192x192',
            src: 'icons/icon-192.png',
            type: 'image/png',
          },
          {
            purpose: 'any',
            sizes: '512x512',
            src: 'icons/icon-512.png',
            type: 'image/png',
          },
          {
            purpose: 'maskable',
            sizes: '512x512',
            src: 'icons/maskable-512.png',
            type: 'image/png',
          },
        ],
        lang: 'pt-BR',
        name: 'Dosimetria LGPD',
        short_name: 'Dosimetria LGPD',
        start_url: '/dosimetria-lgpd/',
        theme_color: '#6B1D3A',
      },
      registerType: 'autoUpdate',
      workbox: {
        // O app é pt-BR: só os subconjuntos latinos das fontes entram no
        // pré-cache. Os demais subconjuntos só inchariam o cache offline.
        // A29: o service worker cacheia SÓ shell e assets públicos — não há
        // API nem dado de usuário em cache (tudo vive no IndexedDB local).
        globIgnores: [
          '**/*-cyrillic-*.woff2',
          '**/*-greek-*.woff2',
          '**/*-vietnamese-*.woff2',
        ],
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
      },
    }),
  ],
});
