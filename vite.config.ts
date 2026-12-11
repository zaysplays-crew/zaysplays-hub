import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cloudflare } from "@cloudflare/vite-plugin";

// react(): the front end. cloudflare(): runs worker/index.ts locally in the
// real Workers runtime, so `npm run dev` behaves like production.
export default defineConfig({
  plugins: [react(), cloudflare()],
});
