/**
 * API 服务配置
 * 通过 Gateway（9051）路由到各微服务
 */

// 微服务 Gateway 路由前缀
export const API_SERVICES = {
    // BFF 聚合层
    APP: '/mall-ease-bff/bff',
    // 商品详情聚合路由
    DETAIL: '/mall-ease-detail',
    // 用户服务
    UMS: '/mall-ease-user/user',
    // 商品服务
    PMS: '/mall-ease-product/product',
    // 营销服务
    SMS: '/mall-ease-promotion/promotion',
    // 内容服务
    CMS: '/mall-ease-content/content',
    // 订单服务
    OMS: '/mall-ease-oms/oms',
    // 营销活动服务
    MARKETING: '/mall-ease-marketing/marketing',
    // 认证服务
    AUTH: '/mall-ease-auth/auth',
    // 搜索服务
    SEARCH: '/mall-ease-search/search',
    // 交易服务（购物车/订单）
    TRADE: '/mall-ease-trade/trade'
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
