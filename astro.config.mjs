// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

import react from "@astrojs/react";
import mdx from "@astrojs/mdx";
import auth from "auth-astro";

// Hanya gunakan adapter Cloudflare
import cloudflare from "@astrojs/cloudflare";

export default defineConfig({
  output: "server",
  // Gunakan cloudflare adapter untuk dev dan prod.
  adapter: cloudflare({
    imageService: 'passthrough',
    prerenderEnvironment: "node",
    platformProxy: {
      enabled: true,
      configPath: process.env.WRANGLER_CONFIG || "./wrangler.toml",
    }
  }),

  integrations: [react(), mdx(), auth()],
  vite: {
    server: {
      watch: {
        ignored: ['**/.wrangler/**', '**/dist/**', '**/.astro/**', '**/node_modules/**']
      }
    },
    // @ts-ignore
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '@': '/src',
      },
    },
    assetsInclude: ['**/*.glb'],
    optimizeDeps: {
      exclude: [
        'auth-astro',
        '@auth/core',
        '@lucide/astro',
        'oauth4webapi',
        'set-cookie-parser',
        '@astrojs/cloudflare',
        '@astrojs/cloudflare/handler',
      ],
      include: [
        '@auth/d1-adapter',
        'drizzle-orm',
        'drizzle-orm/d1',
        'hono',
        'resend',
        '@hono/zod-validator',
        'zod',
        'react',
        'react-dom'
      ]
    },
    ssr: {
      // Bundle auth packages inline via esbuild (CJS → ESM conversion)
      // set-cookie-parser sudah di-patch di auth-astro/server.ts → tidak perlu di sini
      noExternal: ['auth-astro', '@auth/core', '@lucide/astro'],
      // oauth4webapi adalah ESM edge-runtime package, biarkan external
      external: ['oauth4webapi', '@astrojs/cloudflare'],
    },
  },
  image: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.pixabay.com',
      },
    ],
  },
});