/**
 * 搜索功能类型定义
 */

/**
 * 搜索商品 VO（后端返回 / Mock 数据结构）
 */
export interface SearchProductVO {
    spuId: number
    name: string
    subTitle?: string
    pic: string
    categoryId: number
    categoryName: string
    minPrice: number
    maxPrice?: number
    sale?: number
    isNew?: boolean
    specValues?: string[]            // 规格值列表（颜色、尺码等）
    params?: Record<string, string>  // 商品属性（材质、风格、季节等）
    brandName?: string               // 品牌名称
    // 前端运行时标记
    _matchType?: 'spec' | 'param'    // 匹配类型（用于UI展示）
}

/**
 * 搜索请求参数
 */
export interface SearchRequest {
    keyword?: string
    categoryId?: number
    brandId?: number                 // 品牌ID
    minPrice?: number
    maxPrice?: number
    sortBy?: 'price' | 'sale' | 'new'
    sortOrder?: 'asc' | 'desc'
    pageNum?: number
    pageSize?: number
}

/**
 * 搜索响应（分页）
 */
export interface SearchResponse {
    list: SearchProductVO[]
    total: number
    pageNum: number
    pageSize: number
}

/**
 * 筛选器选项
 */
export interface FilterOption {
    id: string
    label: string
    type: 'category' | 'price' | 'color' | 'brand'
    value?: string
    min?: number
    max?: number
}

/**
 * 当前激活的筛选条件
 */
export interface ActiveFilters {
    category?: string[]
    brands?: string[]
    price?: { min: number; max: number; label: string }
    color?: string[]
}
