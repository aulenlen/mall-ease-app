/**
 * 首页数据类型定义
 * 根据后端 OpenAPI 规范定义 (/v3/api-docs)
 */

// ==================== Banner 轮播图 ====================
export interface HomeBannerRespVO {
    id: number
    pic: string
    type?: number       // 跳转类型：0-无跳转 1-活动页 2-商品详情 3-专题页 4-外链 5-优选专区
    targetId?: number   // 跳转目标ID
    url?: string        // 跳转链接（外链时使用）
}

// ==================== 金刚区分类 ====================
export interface HomeCategoryRespVO {
    id: number
    name: string
    icon: string
}

// ==================== 秒杀商品 ====================
export interface FlashProductRespVO {
    id: number
    spuId: number
    spuName: string
    spuPic: string
    compareAtPrice: number
    flashPrice: number
    discountPercent?: number
}

// ==================== 首页秒杀数据 ====================
export interface HomeFlashRespVO {
    sessionId: number
    name: string
    startTime: string       // ISO 日期时间字符串
    endTime: string
    timeStatus: number      // 0-未开始 1-进行中 2-已结束
    serverTime: number      // 服务器时间戳
    products: FlashProductRespVO[]
}

// ==================== 编辑精选 ====================
export interface HomeEditorialRespVO {
    id: number
    seriesName?: string
    volumeNo?: number
    title: string
    subTitle?: string
    coverPic: string
    author?: string
    publishTime?: string
    spuIds?: number[]
}

// ==================== 推荐商品 ====================
export interface RecommendProductRespVO {
    spuId: number
    name: string
    subTitle?: string
    categoryId?: number       // 分类ID
    categoryPath?: string     // 分类路径
    pic: string
    brandName?: string
    minPrice: number
    maxPrice: number
    sale?: number
    isNew?: boolean
}

// ==================== 首页聚合数据 ====================
export interface HomePageRespVO {
    banners: HomeBannerRespVO[]
    navCategories: HomeCategoryRespVO[]
    flashData?: HomeFlashRespVO
    editorials?: HomeEditorialRespVO[]
    recommendProducts?: RecommendProductRespVO[]
}
