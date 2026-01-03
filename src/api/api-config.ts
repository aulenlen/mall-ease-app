/**
 * API 服务配置
 * 参照 mall-ease-admin 的微服务前缀规范
 */

// 微服务前缀映射
export const API_SERVICES = {
    // 用户端应用层 (BFF 聚合)
    APP: '/api/v1/app',
    // 用户服务
    UMS: '/api/v1/ums',
    // 商品服务
    PMS: '/api/v1/pms',
    // 营销服务
    SMS: '/api/v1/sms',
    // 内容服务
    CMS: '/api/v1/cms',
    // 订单服务
    OMS: '/api/v1/oms',
    // 搜索服务
    SEARCH: '/api/v1/search',
    // 公共服务
    PUBLIC: '/api/v1/public'
} as const

export type ServiceType = keyof typeof API_SERVICES

/**
 * 构建 API 路径
 * @param service 服务类型
 * @param path API 路径
 * @returns 完整 API 路径
 */
export function buildApiPath(service: ServiceType, path: string): string {
    return API_SERVICES[service] + path
}
