/**
 * 全局反馈（Toast / Loading / Modal）
 *
 * 设计目标：
 * - KISS：API 简单统一，业务侧只关心“提示什么”
 * - DRY：全项目集中配置默认参数，后续想换实现（例如换成 up-toast/up-modal）只改这里
 * - 多端稳：底层优先走 uni 原生 API，确保 H5/小程序/App 行为一致
 */

export type ToastIcon = NonNullable<UniApp.ShowToastOptions["icon"]>;

export interface ToastOptions extends Omit<UniApp.ShowToastOptions, "title"> {}

/**
 * 文本提示（默认 icon=none）
 */
export function toast(title: string, options: ToastOptions = {}): void {
  const message = String(title ?? "").trim();
  if (!message) return;

  uni.showToast({
    title: message,
    icon: "none",
    duration: 2000,
    mask: false,
    ...options,
  });
}

export function toastSuccess(title: string, duration = 2000): void {
  toast(title, { icon: "success", duration });
}

export function toastLoading(title = "加载中...", mask = true): void {
  uni.showLoading({ title, mask });
}

export function hideLoading(): void {
  uni.hideLoading();
}

export interface ConfirmOptions extends Omit<UniApp.ShowModalOptions, "success" | "fail" | "complete"> {}

/**
 * 确认框：返回用户是否点击“确认”
 */
export function confirm(options: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve, reject) => {
    uni.showModal({
      title: options.title ?? "提示",
      content: options.content ?? "",
      showCancel: options.showCancel ?? true,
      cancelText: options.cancelText,
      confirmText: options.confirmText,
      cancelColor: options.cancelColor,
      confirmColor: options.confirmColor,
      editable: options.editable,
      placeholderText: options.placeholderText,
      success: (res) => resolve(!!res.confirm),
      fail: (err) => reject(err),
    });
  });
}

/**
 * 警告框：只有一个按钮（确认）
 */
export async function alert(options: Omit<ConfirmOptions, "showCancel">): Promise<void> {
  await confirm({ ...options, showCancel: false });
}

