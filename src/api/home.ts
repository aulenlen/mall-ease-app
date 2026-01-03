/**
 * 首页 API
 * 根据 docs/tidy-jumping-creek.md 接口文档封装
 */
import { get } from '@/utils/request'
import { API_SERVICES, buildApiPath } from './api-config'
import type { HomeData, RecommendProductPage } from './home.types'

/**
 * 获取首页聚合数据
 * GET /api/v1/app/home/index
 */
export function getHomeData(params?: { cityCode?: string; memberId?: number }) {
    return get<HomeData>(buildApiPath('APP', '/home/index'), params)
}

/**
 * 获取推荐商品列表（分页）
 * GET /api/v1/app/home/recommend
 */
export function getRecommendProducts(params: { pageNum: number; pageSize: number }) {
    return get<RecommendProductPage>(buildApiPath('APP', '/home/recommend'), params)
}

/**
 * 获取秒杀场次商品
 * GET /api/v1/app/flash-sale/products
 */
export function getFlashSaleProducts(sessionId: number) {
    return get(buildApiPath('APP', '/flash-sale/products'), { sessionId })
}
