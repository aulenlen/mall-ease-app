/**
 * 首页 API
 * 对接后端 /app/home/index 聚合接口
 */
import { get } from '@/utils/request'
import { API_SERVICES, buildApiPath } from './api-config'
import type { HomePageVO, RecommendProductPage } from './home.types'

/**
 * 获取首页聚合数据
 * GET /api/v1/app/home/index
 */
export function getHomeData() {
    return get<HomePageVO>(buildApiPath('APP', '/home/index'))
}

/**
 * 获取推荐商品列表（分页）
 * GET /api/v1/app/home/recommend
 */
export function getRecommendProducts(params: { pageNum: number; pageSize: number }) {
    return get<RecommendProductPage>(buildApiPath('APP', '/home/recommend'), params)
}
