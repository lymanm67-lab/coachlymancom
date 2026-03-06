import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { ViteImageOptimizer } from "vite-plugin-image-optimizer";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
    ViteImageOptimizer({
      png: { quality: 75 },
      jpeg: { quality: 75 },
      jpg: { quality: 75 },
      webp: { quality: 75 },
    }),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    // Ensure a single React instance across all chunks in production
    dedupe: ["react", "react-dom", "react/jsx-runtime"],
  },
  build: {
    cssMinify: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Core React runtime — cached long-term
          if (id.includes("node_modules/react-dom") || id.includes("node_modules/react/")) {
            return "vendor-react";
          }
          // Router — used on every page but small
          if (id.includes("node_modules/react-router")) {
            return "vendor-router";
          }
          // Framer Motion — large, used on most pages
          if (id.includes("node_modules/framer-motion")) {
            return "vendor-motion";
          }
          // Supabase client — only needed for data-fetching pages
          if (id.includes("node_modules/@supabase")) {
            return "vendor-supabase";
          }
          // TanStack Query — only needed for data-fetching pages
          if (id.includes("node_modules/@tanstack")) {
            return "vendor-query";
          }
          // Recharts — very large, only used in admin/dashboard
          if (id.includes("node_modules/recharts") || id.includes("node_modules/d3-")) {
            return "vendor-charts";
          }
          // Radix UI primitives — split into core (used everywhere) and extras
          if (id.includes("node_modules/@radix-ui/react-tooltip") ||
              id.includes("node_modules/@radix-ui/react-slot") ||
              id.includes("node_modules/@radix-ui/react-toast")) {
            return "vendor-radix-core";
          }
          if (id.includes("node_modules/@radix-ui")) {
            return "vendor-radix-extra";
          }
          // Helmet (SEO) — small, used everywhere
          if (id.includes("node_modules/react-helmet-async")) {
            return "vendor-seo";
          }
          // Date utilities
          if (id.includes("node_modules/date-fns")) {
            return "vendor-date";
          }
          // Form libraries
          if (id.includes("node_modules/react-hook-form") || id.includes("node_modules/@hookform") || id.includes("node_modules/zod")) {
            return "vendor-forms";
          }
        },
      },
    },
  },
}));
