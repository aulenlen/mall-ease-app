/**
 * 搜索 API
 */
import { post } from '@/utils/request'
import { buildApiPath } from './api-config'
import { convertToApiQuery, toSearchResultModel, type SearchProductModel, type SearchResultModel } from './search.mapper'
import type {
    ProductSearchResultVO,
    SearchRequest
} from './search.types'

/**
 * 搜索商品
 * POST /api/v1/portal/search/products
 * @param params 搜索参数
 */
export async function searchProducts(params: SearchRequest): Promise<{ data: SearchResultModel }> {
    const apiQuery = convertToApiQuery(params)
    const response = await post<ProductSearchResultVO>(
        buildApiPath('SEARCH', '/products'),
        apiQuery
    )

    return { data: toSearchResultModel(response.data) }
}

/**
 * 获取热门搜索
 */
export async function getHotSearches(): Promise<{ data: string[] }> {
    return { data: [] }
}

/**
 * 获取所有商品（当前仅依赖真实搜索接口）
 */
export function getAllSearchProducts(): SearchProductModel[] {
    return []
}
