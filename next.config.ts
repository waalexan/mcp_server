import type { NextConfig } from "next";

const withPWA = require('next-pwa')({
  dest: 'public',
  disable: process.env.NODE_ENV === 'development',
  register: true,
  skipWaiting: true,

  fallbacks: {
    document: '/_offline', // AGORA APONTA PARA SUA ROTA NEXT.JS
    // image: '/static/images/fallback.png', // Opcional: imagem fallback
    // font: '/static/fonts/fallback.woff2',   // Opcional: fonte fallback
  },

  // Configurações para o Workbox (estratégias de cache)
  buildExcludes: [
    /middleware-manifest\.json$/,
    /_middleware\.js$/,
    /_middleware\.js\.map$/,
    /\.map$/,
  ],
  runtimeCaching: [
    // Regras de cache para fontes do Google
    {
      urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
      handler: 'CacheFirst',
      options: {
        cacheName: 'google-fonts-cache',
        expiration: { maxEntries: 10, maxAgeSeconds: 31536000 }, // 1 ano
        plugins: [{ cacheKeyWillBeUsed: async ({ request }: any) => request.url.replace(/\?.*$/, '') }],
      },
    },
    {
      urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
      handler: 'CacheFirst',
      options: {
        cacheName: 'google-fonts-static-cache',
        expiration: { maxEntries: 10, maxAgeSeconds: 31536000 }, // 1 ano
        plugins: [{ cacheKeyWillBeUsed: async ({ request }: any) => request.url.replace(/\?.*$/, '') }],
      },
    },
    // Cache de folhas de estilo (CSS)
    {
      urlPattern: /\.(?:css|scss|sass)$/i,
      handler: 'StaleWhileRevalidate',
      options: { cacheName: 'stylesheets-cache', expiration: { maxEntries: 20, maxAgeSeconds: 604800 } }, // 7 dias
    },
    // Cache de imagens
    {
      urlPattern: /\.(?:png|gif|jpg|jpeg|svg|webp|ico)$/i,
      handler: 'CacheFirst',
      options: { cacheName: 'images-cache', expiration: { maxEntries: 50, maxAgeSeconds: 2592000 } }, // 30 dias
    },
    // Cache de scripts JavaScript
    {
      urlPattern: /\.(?:js)$/i,
      handler: 'StaleWhileRevalidate',
      options: { cacheName: 'js-cache', expiration: { maxEntries: 30, maxAgeSeconds: 604800 } }, // 7 dias
    },
    // Cache para a página inicial
    {
      urlPattern: '/',
      handler: 'NetworkFirst',
      options: { cacheName: 'start-page-cache', expiration: { maxAgeSeconds: 86400 } }, // 24 horas
    },
    // Cache para rotas de Next.js (páginas e dados)
    {
      urlPattern: ({ url }: any) => url.pathname.startsWith('/_next/data') || url.pathname.startsWith('/_next/static'),
      handler: 'StaleWhileRevalidate',
      options: { cacheName: 'next-assets-cache', expiration: { maxEntries: 60, maxAgeSeconds: 604800 } }, // 7 dias
    },
    // Cache para a página offline do Next.js
    {
      urlPattern: '/_offline',
      handler: 'CacheFirst',
      options: {
        cacheName: 'offline-page-cache',
      },
    },
  ],
});

/** @type {import('next').NextConfig} */
const nextConfig: NextConfig = {
  reactStrictMode: true,
  typescript: {
    ignoreBuildErrors: true,
  },
  allowedDevOrigins: ["*"],
  experimental: {
    globalNotFound: true,
  },
  cacheComponents: true,
  turbopack: {},
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
        pathname: "/**",
      },
    ],
  },
  webpack: (config) => {
    config.externals.push({
      canvas: "canvas",
    })
    return config
  },

  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          { key: "Access-Control-Allow-Credentials", value: "true" },
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET,OPTIONS,PATCH,DELETE,POST,PUT" },
          { key: "Access-Control-Allow-Headers", value: "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version" },
        ],
      },
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
      {
        source: '/sw.js',
        headers: [
          { key: 'Content-Type', value: 'application/javascript; charset=utf-8' },
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
          { key: 'Content-Security-Policy', value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
};

module.exports = withPWA(nextConfig);