import { defineConfig } from "vite";
import uni from "@dcloudio/vite-plugin-uni";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [uni()],
  resolve: {
    alias: {
      // 修复 z-paging H5 端子组件导入问题
      "z-paging/components/z-paging/z-paging.vue-refresh":
        path.resolve(__dirname, "node_modules/z-paging/components/z-paging/components/z-paging-refresh.vue"),
      "z-paging/components/z-paging/z-paging.vue-load-more":
        path.resolve(__dirname, "node_modules/z-paging/components/z-paging/components/z-paging-load-more.vue"),
      "z-paging/components/z-paging/z-paging.vue-empty-view":
        path.resolve(__dirname, "node_modules/z-paging/components/z-paging-empty-view/z-paging-empty-view.vue"),
    }
  }
});
