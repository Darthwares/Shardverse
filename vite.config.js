import { localDialogue } from "./server/dialogue.js";
import { defineConfig } from "vite";
export default defineConfig({
  plugins: [
    {
      name: "local-npc-dialogue",
      apply: "serve",
      configureServer: localDialogue,
    },
  ],
  build: {
    rollupOptions: { input: { game: "index.html", studio: "studio.html" } },
  },
});
