import { defineConfig } from "vite";
import path from "node:path";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: [
        "favicon.svg",
        "favicon.png",
        "favicon.ico",
        "robots.txt",
        "offline.html",
        "icons/icon-192x192.png",
        "icons/icon-512x512.png",
      ],
      workbox: {
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        // Disable default precached index.html NavigationRoute so offline navigations fall back to /offline.html
        navigateFallback: undefined,
        // Precache only essential app-shell assets and app icons (exclude large hotel photos/videos)
        globPatterns: ["**/*.{js,css,html,svg,ico}", "icons/icon-*.png"],
        runtimeCaching: [
          {
            urlPattern: /^\/api\//,
            handler: "NetworkOnly",
          },
          {
            urlPattern: /^https:\/\/res\.cloudinary\.com\//,
            handler: "NetworkOnly",
          },
          {
            urlPattern: /\.(?:png|jpg|jpeg|webp|gif|svg|ico|mp4|webm)$/,
            handler: "NetworkOnly",
          },
          {
            urlPattern: ({ request, url }) =>
              request.mode === "navigate" &&
              !url.pathname.startsWith("/api/") &&
              !/^\/(?:image|assets|icons|svg|videos|public)\//.test(url.pathname) &&
              !/\.(?:png|jpg|jpeg|webp|gif|svg|ico|css|js|woff2?|mp4|webm|json|webmanifest|txt|xml)$/.test(
                url.pathname,
              ),
            handler: "NetworkOnly",
            options: {
              precacheFallback: {
                fallbackURL: "/offline.html",
              },
            },
          },
        ],
      },
      manifest: {
        name: "Charleson Luxury Hotel",
        short_name: "Charleson",
        description:
          "Charleson Luxury Hotel, Nigeria — where comfort meets elegance. Enjoy world-class suites, spa, fine dining, and unforgettable hospitality.",
        theme_color: "#CDA75C",
        background_color: "#ffffff",
        display: "standalone",
        scope: "/",
        start_url: "/",
        icons: [
          {
            src: "icons/icon-48x48.png",
            sizes: "48x48",
            type: "image/png",
          },
          {
            src: "icons/icon-72x72.png",
            sizes: "72x72",
            type: "image/png",
          },
          {
            src: "icons/icon-96x96.png",
            sizes: "96x96",
            type: "image/png",
          },
          {
            src: "icons/icon-128x128.png",
            sizes: "128x128",
            type: "image/png",
          },
          {
            src: "icons/icon-144x144.png",
            sizes: "144x144",
            type: "image/png",
          },
          {
            src: "icons/icon-152x152.png",
            sizes: "152x152",
            type: "image/png",
          },
          {
            src: "icons/icon-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "icons/icon-256x256.png",
            sizes: "256x256",
            type: "image/png",
          },
          {
            src: "icons/icon-384x384.png",
            sizes: "384x384",
            type: "image/png",
          },
          {
            src: "icons/icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  server: {
    allowedHosts: ["bd8e-2a09-bac5-4dea-6d2-00-ae-15.ngrok-free.app"],
    proxy: {
      "/api": {
        target: "http://178.32.185.20:3001",
      },
    },
  },
});
