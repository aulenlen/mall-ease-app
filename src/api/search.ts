/**
 * 搜索 API
 * 支持真实后端接口和 Mock 数据切换
 */
import { post } from '@/utils/request'
import { buildApiPath } from './api-config'
import { convertToApiQuery, toSearchProductModel, toSearchResultModel, type SearchProductModel, type SearchResultModel } from './search.mapper'
import type {
    ProductSearchResultVO,
    SearchRequest,
    SearchProductVO
} from './search.types'
import { mockSearchProducts, mockHotSearches } from './search.mock'

// 是否使用 Mock 数据（开发时可切换）
const USE_MOCK = false

/**
 * 搜索商品
 * POST /api/v1/portal/search/products
 * @param params 搜索参数
 */
export async function searchProducts(params: SearchRequest): Promise<{ data: SearchResultModel }> {
    if (USE_MOCK) {
        return searchProductsMock(params)
    }

    const apiQuery = convertToApiQuery(params)
    const response = await post<ProductSearchResultVO>(
        buildApiPath('SEARCH', '/products'),
        apiQuery
    )

    return { data: toSearchResultModel(response.data) }
}

/**
 * 搜索商品（Mock 实现）
 * @param params 搜索参数
 */
async function searchProductsMock(params: SearchRequest): Promise<{ data: SearchResultModel }> {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 200))

    let result = [...mockSearchProducts]

    // 关键词过滤
    if (params.keyword) {
        const keyword = params.keyword.toLowerCase().trim()
        result = result.filter(p => {
            const matchName = p.name.toLowerCase().includes(keyword)
            const matchCategory = p.categoryName?.toLowerCase().includes(keyword) ?? false
            const matchSubTitle = p.subTitle?.toLowerCase().includes(keyword) ?? false
            const matchSpecs = p.specValues?.some(s => s.toLowerCase().includes(keyword)) ?? false
            const matchParams = p.params
                ? Object.values(p.params).some(v => v.toLowerCase().includes(keyword))
                : false
            return matchName || matchCategory || matchSubTitle || matchSpecs || matchParams
        })
    }

    // 分类过滤
    if (params.categoryId) {
        result = result.filter(p => p.categoryId === params.categoryId)
    }

    // 价格过滤
    if (params.minPrice !== undefined) {
        result = result.filter(p => p.minPrice >= params.minPrice!)
    }
    if (params.maxPrice !== undefined) {
        result = result.filter(p => p.minPrice <= params.maxPrice!)
    }

    // 排序
    if (typeof params.sortType === 'number' || params.sortBy) {
        result.sort((a, b) => {
            let diff = 0
            const sortType =
                typeof params.sortType === 'number'
                    ? params.sortType
                    : params.sortBy === 'sale'
                        ? 1
                        : params.sortBy === 'price'
                            ? (params.sortOrder === 'desc' ? 3 : 2)
                            : params.sortBy === 'new'
                                ? 4
                                : 0

            if (sortType === 2) {
                diff = a.minPrice - b.minPrice
            } else if (sortType === 3) {
                diff = b.minPrice - a.minPrice
            } else if (sortType === 1) {
                diff = (b.sale || 0) - (a.sale || 0)
            }
            return diff
        })
    }

    // 分页
    const pageNum = params.pageNum || 1
    const pageSize = params.pageSize || 20
    const start = (pageNum - 1) * pageSize
    const paged = result.slice(start, start + pageSize)

    return {
        data: toSearchResultModel({
            products: {
                list: paged,
                total: result.length,
                pageNum,
                pageSize,
                totalPage: Math.ceil(result.length / pageSize)
            }
        })
    }
}

/**
 * 获取热门搜索（Mock 实现）
 */
export async function getHotSearches(): Promise<{ data: string[] }> {
    await new Promise(resolve => setTimeout(resolve, 100))
    return { data: mockHotSearches }
}

/**
 * 获取所有商品（用于本地搜索）
 */
export function getAllSearchProducts(): SearchProductModel[] {
    return mockSearchProducts.map((item) => toSearchProductModel(item))
}
