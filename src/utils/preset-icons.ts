/**
 * 图标工具函数
 * 与 Admin 端统一使用 Iconify 格式 (ep:xxx, mdi:xxx)
 */

/**
 * 判断是否为 URL 图片
 */
export function isImageUrl(value: string): boolean {
    if (!value) return false
    return value.startsWith('http') || value.startsWith('data:') || value.startsWith('/')
}

/**
 * 判断是否为 Iconify 图标格式 (ep:xxx, mdi:xxx 等)
 */
export function isIconifyFormat(value: string): boolean {
    if (!value) return false
    return /^[a-z-]+:[a-z0-9-]+$/i.test(value)
}