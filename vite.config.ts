import { defineConfig } from "vite";
import uni from "@dcloudio/vite-plugin-uni";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [uni()],
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@import "@/uni.scss";\n`,
        silenceDeprecations: ["legacy-js-api", "import"],
      },
    },
  },
  resolve: {
    alias: {
      "z-paging/components/z-paging/z-paging.vue-refresh":
        path.resolve(__dirname, "node_modules/z-paging/components/z-paging/components/z-paging-refresh.vue"),
      "z-paging/components/z-paging/z-paging.vue-load-more":
        path.resolve(__dirname, "node_modules/z-paging/components/z-paging/components/z-paging-load-more.vue"),
      "z-paging/components/z-paging/z-paging.vue-empty-view":
        path.resolve(__dirname, "node_modules/z-paging/components/z-paging-empty-view/z-paging-empty-view.vue"),
    }
  }
});
