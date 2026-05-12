import { defineConfig } from "vite";

export default defineConfig({
  root: ".",
  server: {
    open: "/phaser.html",
  },
  build: {
    rollupOptions: {
      input: {
        phaser: "phaser.html",
      },
    },
  },
});
