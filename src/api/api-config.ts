/**
 * 当前项目实际用到的 portal API 前缀
 */
export const API_SERVICES = {
    // BFF 聚合层：首页、分类
    APP: '/api/v1/portal',
    // 商品服务：商品详情
    DETAIL: '/api/v1/portal',
    // 账号服务：个人信息、地址
    UMS: '/api/v1/portal/account',
    // 认证服务：登录、注册、退出
    AUTH: '/api/v1/portal/auth',
    // 搜索服务
    SEARCH: '/api/v1/portal/search',
    // 交易服务：购物车、订单、支付
    TRADE: '/api/v1/portal'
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
