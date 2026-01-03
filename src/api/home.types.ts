/**
 * 首页数据类型定义
 * 根据 docs/tidy-jumping-creek.md 接口文档定义
 */

// ==================== Banner 轮播图 ====================
export interface Banner {
    id: number
    pic: string
    url: string
    type: number        // 1-活动页 2-商品详情 3-专题页 4-外链
    targetId?: number   // 跳转目标ID
    sort: number
}

// ==================== 金刚区分类 ====================
export interface Category {
    id: number
    name: string
    icon: string
    sort: number
}

// ==================== 优选专区 ====================
export interface PreferenceArea {
    id: number
    name: string
    subTitle: string
    pic: string
    sort: number
}

// ==================== 专题 ====================
export interface Subject {
    id: number
    title: string
    pic: string
    spuCount: number
}

// ==================== 秒杀场次 ====================
export interface FlashSession {
    sessionId: number
    sessionName: string
    startTime: number   // 时间戳（毫秒）
    endTime: number
    status: number      // 0-未开始 1-进行中 2-已结束
}

// ==================== 秒杀商品 ====================
export interface FlashProduct {
    id: number
    skuId: number
    spuId: number
    name: string
    pic: string
    originalPrice: number
    flashPrice: number
    flashStock: number
    soldCount: number
    soldPercent: number   // 已抢进度百分比
    flashLimit: number    // 限购数量
    buyStatus?: number    // 0-可购买 1-已抢光 2-已购买 3-未开始
}

// ==================== 秒杀模块数据 ====================
export interface FlashSaleData {
    serverTime: number    // 服务器当前时间戳（用于倒计时校准）
    sessions: FlashSession[]
    currentSession?: FlashSession & {
        products: FlashProduct[]
    }
}

// ==================== 推荐商品 ====================
export interface RecommendProduct {
    spuId: number
    name: string
    subTitle?: string
    pic: string
    minPrice: number
    maxPrice: number
    sale: number
    brandName?: string
    isNew?: boolean
    inStock?: boolean
}

// ==================== 推荐商品分页 ====================
export interface RecommendProductPage {
    pageNum: number
    pageSize: number
    total: number
    list: RecommendProduct[]
}

// ==================== 首页聚合数据 ====================
export interface HomeData {
    banners: Banner[]
    categories: Category[]
    preferenceAreas: PreferenceArea[]
    subjects: Subject[]
    flashSale: FlashSaleData
    hotKeywords: string[]
    recommendProducts: RecommendProductPage
}
