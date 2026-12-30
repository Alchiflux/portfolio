import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import { fileURLToPath, URL } from "node:url";
import { templateCompilerOptions } from "@tresjs/core";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue({
      ...templateCompilerOptions,
    }),
  ],
  server: {
    proxy: {
      "/stats-api": {
        target: "https://data.stats.gov.cn",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/stats-api/, ""),
      },
      "/geo-api": {
        target: "https://geo.datav.aliyun.com",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/geo-api/, ""),
      },
    },
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
