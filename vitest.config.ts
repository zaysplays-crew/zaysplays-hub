import { defineConfig } from "vitest/config";

// Tests are plain TypeScript: no need to start the Cloudflare plugin from vite.config.ts.
export default defineConfig({
  test: {
    // obscenity is a CommonJS package behind an ES wrapper. Let Node load it itself.
    server: { deps: { external: [/node_modules\/obscenity/] } },
  },
});
