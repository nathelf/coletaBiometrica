import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }: { mode: string }) => {
  const isDev = mode === "development";
  const isProd = mode === "production";

  return {
    // controla aviso de chunk grande (valor em KB)
    build: {
      chunkSizeWarningLimit: 3000 // 3000 KB = 3 MB (ajuste se quiser)
    },

    server: {
      host: "::",
      port: 8080,
    },

    plugins: [
      react(),
      // só ativa o componentTagger em dev para não poluir produção
      isDev ? componentTagger() : false,

      // ---- Vite PWA (CONFIGURAÇÃO ATUALIZADA) ----
      VitePWA({
        registerType: "autoUpdate",
        includeAssets: ["favicon.ico", "robots.txt", "icons/*.png", "icons/*.svg"],
        // durante desenvolvimento o plugin instala um service worker em modo teste (útil para debugging)
        devOptions: isDev
          ? {
              enabled: true,
              type: "module",
            }
          : undefined,
        manifest: {
          name: "Coleta Biométrica Neonatal",
          short_name: "Coleta Bio",
          description: "Sistema de coleta biométrica neonatal",
          theme_color: "#2563eb",
          background_color: "#f8fafc",
          display: "standalone",
          orientation: "portrait",
          scope: "/",
          start_url: "/",
          icons: [
            { src: "/icons/icon-72x72.png", sizes: "72x72", type: "image/png", purpose: "any" },
            { src: "/icons/icon-96x96.png", sizes: "96x96", type: "image/png", purpose: "any" },
            { src: "/icons/icon-128x128.png", sizes: "128x128", type: "image/png", purpose: "any" },
            { src: "/icons/icon-144x144.png", sizes: "144x144", type: "image/png", purpose: "any" },
            { src: "/icons/icon-152x152.png", sizes: "152x152", type: "image/png", purpose: "any" },
            { src: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png", purpose: "any maskable" },
            { src: "/icons/icon-384x384.png", sizes: "384x384", type: "image/png", purpose: "any maskable" },
            { src: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" }
          ]
        },

        // Workbox: aceita arquivos até 5 MiB e ignora os dois PNGs grandes do precache
        workbox: {
          // AUMENTA LIMITE do workbox para 5 MiB (padrão é 2 MiB)
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,

          // O que deve ser incluído no precache (padrões)
          globPatterns: ["**/*.{js,css,html,ico,png,svg,woff,woff2,webp}"],

          // Ignora especificamente os arquivos muito grandes (opcional, redundante com o aumento de limite,
          // mas útil se preferir que não sejam precacheados de jeito nenhum)
          globIgnores: [
            "assets/baby_coleta-BANRRXUz.png",
            "assets/baby_recoleta-TcqJHtw3.png"
          ],

          runtimeCaching: [
            {
              // Google Fonts styles
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: "CacheFirst",
              options: {
                cacheName: "google-fonts-stylesheets",
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            },
            {
              // Google Fonts static assets
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: "CacheFirst",
              options: {
                cacheName: "google-fonts-webfonts",
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            },
            {
              // opcional: cache para chamadas de API do próprio domínio (ajuste conforme necessário)
              urlPattern: /^\/api\/.*/i,
              handler: "NetworkFirst",
              options: {
                cacheName: "api-cache",
                networkTimeoutSeconds: 10,
                expiration: {
                  maxEntries: 50,
                  maxAgeSeconds: 60 * 60 * 24 // 1 day
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            }
          ]
        }
      })
      // ---- fim Vite PWA ----

    ].filter(Boolean),

    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
