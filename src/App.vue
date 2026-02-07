<script setup lang="ts">
import { onLaunch, onShow, onHide } from "@dcloudio/uni-app";
import { onAuthExpired } from '@/utils/authEvents'
import { getCurrentPageUrl, toLoginWithRedirect } from '@/utils/auth'

// H5：动态写入安全区变量，统一 iOS Safari / 主屏幕 WebApp / Android 浏览器的顶部体验
function updateH5SafeAreaVars() {
  // #ifdef H5
  try {
    const info = uni.getSystemInfoSync() as any;

    const safeAreaInsets = info?.safeAreaInsets as
      | { top?: number; right?: number; bottom?: number; left?: number }
      | undefined;
    const safeArea = info?.safeArea as
      | { top?: number; right?: number; bottom?: number; left?: number }
      | undefined;

    const statusBarHeight = typeof info?.statusBarHeight === "number" ? (info.statusBarHeight as number) : 0;
    const screenHeight = typeof info?.screenHeight === "number" ? (info.screenHeight as number) : 0;

    const safeTop = Math.max(0, safeAreaInsets?.top ?? safeArea?.top ?? statusBarHeight ?? 0);

    let safeBottom = Math.max(0, safeAreaInsets?.bottom ?? 0);
    if (safeBottom === 0 && screenHeight > 0 && typeof safeArea?.bottom === "number") {
      safeBottom = Math.max(0, screenHeight - (safeArea.bottom as number));
    }

    const root = document.documentElement;

    // 只在拿到“可信值（>0）”时覆盖；否则移除，让 CSS 的 env(safe-area-*) 接管
    const applyVarValue = (name: string, value: string | null) => {
      if (value) root.style.setProperty(name, value);
      else root.style.removeProperty(name);

      // uni-app H5 的页面根节点可能会单独声明同名变量，这里同步覆盖以避免被 page 选择器反向覆盖
      document.querySelectorAll("page").forEach((el) => {
        const node = el as HTMLElement;
        if (value) node.style.setProperty(name, value);
        else node.style.removeProperty(name);
      });
    };
    const applyPxVar = (name: string, value: number) => {
      applyVarValue(name, value > 0 ? `${value}px` : null);
    };

    applyPxVar("--app-safe-top", safeTop);
    applyPxVar("--app-safe-bottom", safeBottom);

    // H5：修复 100vh 在移动端地址栏/工具栏场景下的“高度不准”
    const viewportHeight = Math.round(Number(window.innerHeight) || 0);
    applyVarValue("--app-viewport-height", viewportHeight > 0 ? `${viewportHeight}px` : null);

    const isStandalone =
      (window.matchMedia?.("(display-mode: standalone)")?.matches ?? false) ||
      ((navigator as any)?.standalone === true);
    root.classList.toggle("is-standalone", isStandalone);
  } catch {
    // 容错：避免在极端环境（无 DOM / 非浏览器）下影响启动
  }
  // #endif
}

let h5ListenersBound = false;
function bindH5ViewportListenersOnce() {
  // #ifdef H5
  if (h5ListenersBound) return;
  h5ListenersBound = true;

  const handler = () => updateH5SafeAreaVars();
  window.addEventListener("resize", handler);
  window.addEventListener("orientationchange", handler);

  // 等首屏渲染后再补一次，避免初始值抖动
  setTimeout(handler, 0);
  // #endif
}

onLaunch(() => {
  console.log("App Launch");
  updateH5SafeAreaVars();
  bindH5ViewportListenersOnce();
});
onShow(() => {
  console.log("App Show");
  updateH5SafeAreaVars();
});
onHide(() => {
  console.log("App Hide");
});

let lastAuthRedirectAt = 0
onAuthExpired(() => {
  const now = Date.now()
  if (now - lastAuthRedirectAt < 800) return
  lastAuthRedirectAt = now

  toLoginWithRedirect(getCurrentPageUrl())
})
</script>

<style lang="scss">
@import "uview-plus/index.scss";

/* Global Base Styles */
html,
page {
  background-color: $theme-white;
  color: $theme-black;
  font-family: $theme-font-sans;
  font-size: 14px;
  overscroll-behavior: none;
  -webkit-overflow-scrolling: auto;
}

html.is-standalone,
html.is-standalone page {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
}

/* Typography Utils */
.font-serif {
  font-family: $theme-font-serif;
}

.text-xs { font-size: 10px; }
.text-sm { font-size: 12px; }
.text-base { font-size: 14px; }
.text-lg { font-size: 16px; }
.text-xl { font-size: 18px; }
.text-2xl { font-size: 24px; }
.text-3xl { font-size: 30px; }

.font-bold { font-weight: 700; }
.font-medium { font-weight: 500; }

.tracking-wide { letter-spacing: 0.05em; }
.tracking-wider { letter-spacing: 0.1em; }
.tracking-widest { letter-spacing: 0.2em; }

.uppercase { text-transform: uppercase; }
.italic { font-style: italic; }

/* Layout Utils */
.flex { display: flex; }
.flex-col { flex-direction: column; }
.items-center { align-items: center; }
.justify-between { justify-content: space-between; }
.justify-center { justify-content: center; }
.flex-1 { flex: 1; }

.relative { position: relative; }
.absolute { position: absolute; }
.fixed { position: fixed; }

.w-full { width: 100%; }
.h-full { height: 100%; }

/* Custom Scrollbar Hide */
.scrollbar-hide {
  @include hide-scrollbar;
}
</style>
