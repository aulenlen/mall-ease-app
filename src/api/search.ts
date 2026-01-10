/**
 * 搜索 API
 * 当前使用 Mock 数据，后续可切换为真实后端接口
 */
import type { SearchRequest, SearchResponse } from './search.types'
import { mockSearchProducts, mockHotSearches } from './search.mock'

/**
 * 搜索商品（Mock 实现）
 * @param params 搜索参数
 */
export async function searchProducts(params: SearchRequest): Promise<{ data: SearchResponse }> {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 200))

    let result = [...mockSearchProducts]

    // 关键词过滤
    if (params.keyword) {
        const keyword = params.keyword.toLowerCase().trim()
        result = result.filter(p => {
            const matchName = p.name.toLowerCase().includes(keyword)
            const matchCategory = p.categoryName.toLowerCase().includes(keyword)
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
    if (params.sortBy) {
        result.sort((a, b) => {
            let diff = 0
            if (params.sortBy === 'price') {
                diff = a.minPrice - b.minPrice
            } else if (params.sortBy === 'sale') {
                diff = (b.sale || 0) - (a.sale || 0)
            }
            return params.sortOrder === 'desc' ? -diff : diff
        })
    }

    // 分页
    const pageNum = params.pageNum || 1
    const pageSize = params.pageSize || 20
    const start = (pageNum - 1) * pageSize
    const paged = result.slice(start, start + pageSize)

    return {
        data: {
            list: paged,
            total: result.length,
            pageNum,
            pageSize
        }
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
export function getAllSearchProducts() {
    return mockSearchProducts
}
