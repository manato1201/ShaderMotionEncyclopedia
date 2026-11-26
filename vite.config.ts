import { defineConfig } from "vite";

// 静的サイト。相対パスで出力し、どこに置いても動くようにする(Cloudflare Pages を想定)。
export default defineConfig({
  base: "./",
  server: { port: 5181, strictPort: false },
  build: {
    target: "es2022",
    chunkSizeWarningLimit: 900,
  },
});
