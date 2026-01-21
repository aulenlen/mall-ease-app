import { createSSRApp } from "vue";
import App from "./App.vue";
import uviewPlus from "uview-plus";

export function createApp() {
  const app = createSSRApp(App);

  // 引入第三方 UI（uview-plus）：用成熟组件减少“手搓”成本，后续可渐进替换通用交互组件（弹窗/表单/选择器等）
  app.use(uviewPlus);

  return {
    app,
  };
}
