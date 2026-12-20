import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import react from "@astrojs/react";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";

import vercel from "@astrojs/vercel/static";

const excludedSitemapPaths = new Set([
  "/about/",
  "/avatar/",
  "/brother/",
  "/index2/",
  "/index_backup/",
  "/rss.xml",
]);

// https://astro.build/config
export default defineConfig({
  site: "https://yazidtalbi.com",
  output: "static",
  adapter: vercel({
    webAnalytics: { enabled: true },
  }),
  integrations: [
    // global.css already includes Tailwind's base, components, and utilities.
    // Disabling the integration's automatic base stylesheet prevents the
    // framework CSS from being emitted twice on every route.
    tailwind({ applyBaseStyles: false }),
    react(),
    mdx(),
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname;
        // /poster/ and its versions are only meant to be reached from links sent by email.
        if (/^\/poster(\/|$)/.test(pathname)) return false;
        return !pathname.startsWith("/blog/") && !excludedSitemapPaths.has(pathname);
      },
    }),
  ],
});
