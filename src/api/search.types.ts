/**
 * 搜索功能类型定义
 * 基于后端 OpenAPI 规范定义
 */

// ==================== 后端 API 类型定义 ====================

/**
 * 商品搜索查询对象（请求参数）
 */
export interface SpuSearchQuery {
    pageNum?: number
    pageSize?: number
    orderBy?: string
    sort?: string
    /** 搜索关键词 */
    keyword?: string
    /** 品牌ID列表 */
    brandIds?: number[]
    /** 分类ID */
    categoryId?: number
    /** 分类路径（多级分类筛选） */
    categoryPath?: string
    /** 最低价格 */
    minPrice?: number
    /** 最高价格 */
    maxPrice?: number
    /** 是否有货 */
    inStock?: boolean
    /** 新品状态：1-新品 */
    newStatus?: 0 | 1
    /** 推荐状态：1-推荐 */
    recommendStatus?: 0 | 1
    /** 规格筛选（格式：Map<Long, List<String>>） */
    attrValues?: Record<string, string[]>
    /** 排序类型：0-综合 1-销量 2-价格升序 3-价格降序 4-新品 */
    sortType?: 0 | 1 | 2 | 3 | 4
    /** 是否需要聚合数据 */
    needAggregation?: boolean
}

/**
 * 商品列表项
 */
export interface ProductItemVO {
    /** 商品ID */
    spuId: number
    /** 商品名称 */
    name: string
    /** 副标题 */
    subTitle?: string
    /** 商品主图 */
    pic: string
    /** 品牌ID */
    brandId?: number
    /** 品牌名称 */
    brandName?: string
    /** 分类ID */
    categoryId: number
    /** 分类路径 */
    categoryPath?: string
    /** 分类名称 */
    categoryName?: string
    /** 最低价格 */
    minPrice: number
    /** 最高价格 */
    maxPrice?: number
    /** 销量 */
    sale?: number
    /** 是否有货 */
    inStock?: boolean
    /** 是否新品 */
    isNew?: boolean
}

/**
 * 商品列表（分页）
 */
export interface PageProductItemVO {
    pageNum: number
    pageSize: number
    totalPage: number
    total: number
    list: ProductItemVO[]
}

/**
 * 筛选项
 */
export interface FilterItem {
    /** ID */
    id: number
    /** 名称 */
    name: string
    /** 商品数量 */
    count: number
}

/**
 * 属性值
 */
export interface AttrValue {
    /** 属性值 */
    value: string
    /** 商品数量 */
    count: number
}

/**
 * 属性筛选项
 */
export interface AttrFilterItem {
    /** 属性ID */
    attrId: number
    /** 属性名称 */
    attrName: string
    /** 属性值列表 */
    values: AttrValue[]
}

/**
 * 价格区间
 */
export interface PriceRange {
    /** 最低价格 */
    min: number
    /** 最高价格 */
    max: number
}

/**
 * 搜索聚合筛选项
 */
export interface SearchFilterVO {
    /** 品牌筛选项 */
    brands?: FilterItem[]
    /** 分类筛选项 */
    categories?: FilterItem[]
    /** 属性筛选项 */
    attrs?: AttrFilterItem[]
    /** 价格区间 */
    priceRange?: PriceRange
}

/**
 * 商品搜索结果
 */
export interface ProductSearchResultVO {
    products: PageProductItemVO
    filters?: SearchFilterVO
}

/**
 * 搜索响应（标准响应格式）
 */
export interface SearchResponse {
    code: number
    message: string
    data: ProductSearchResultVO
}

// ==================== 前端扩展类型 ====================

/**
 * 搜索商品 VO（兼容 Mock 数据结构）
 */
export interface SearchProductVO extends ProductItemVO {
    specValues?: string[]            // 规格值列表（颜色、尺码等）
    params?: Record<string, string>  // 商品属性（材质、风格、季节等）
    // 前端运行时标记
    _matchType?: 'spec' | 'param'    // 匹配类型（用于UI展示）
}

/**
 * 搜索请求参数（前端使用）
 *
 * 说明：
 * - 以 OpenAPI 的 `SpuSearchQuery` 为主，前端仅做“默认值填充/字段兼容”
 * - `brandId/sortBy/sortOrder` 为历史字段，逐步迁移到 `brandIds/sortType`
 */
export interface SearchRequest {
    keyword?: string
    categoryId?: number
    categoryPath?: string
    /** 品牌ID列表（推荐使用） */
    brandIds?: number[]
    /** 规格筛选（格式：Map<Long, List<String>>） */
    attrValues?: Record<string, string[]>
    minPrice?: number
    maxPrice?: number
    /** 排序类型：0-综合 1-销量 2-价格升序 3-价格降序 4-新品（推荐使用） */
    sortType?: 0 | 1 | 2 | 3 | 4
    /** 是否需要聚合数据（filters） */
    needAggregation?: boolean
    pageNum?: number
    pageSize?: number

    // -------- 兼容旧字段（逐步迁移） --------
    brandId?: number
    sortBy?: 'price' | 'sale' | 'new'
    sortOrder?: 'asc' | 'desc'
}

/**
 * 当前激活的筛选条件
 */
export interface ActiveFilters {
    /** 单选分类 */
    categoryId?: number
    /** 多选品牌（最多 10 个） */
    brandIds?: number[]
    /** 属性筛选：attrId -> values[] */
    attrValues?: Record<string, string[]>
    /** 价格筛选 */
    price?: { min?: number; max?: number }
}
