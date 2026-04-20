/**
 * 首页数据类型定义
 * 对接 /portal/home
 */

export interface HomeBannerRespVO {
  id: number
  title?: string
  subTitle?: string
  pic: string
  type?: number
  targetId?: number
  url?: string
}

export interface HomeCategoryRespVO {
  id: number
  name: string
  icon: string
}

export interface FlashProductRespVO {
  id: number
  spuId: number
  spuName: string
  spuPic: string
  compareAtPrice: number
  flashPrice: number
  discountPercent?: number
}

export interface HomeFlashRespVO {
  sessionId: number
  name: string
  startTime: string
  endTime: string
  timeStatus: number
  serverTime: number
  products: FlashProductRespVO[]
}

export interface HomeArticleRespVO {
  id: number
  title: string
  subTitle?: string
  coverPic: string
  categoryLabel?: string
  author?: string
  publishTime?: string
  spuIds?: number[]
}

export interface RecommendProductRespVO {
  spuId: number
  name: string
  subTitle?: string
  categoryId?: number
  categoryPath?: string
  pic: string
  brandName?: string
  minPrice: number
  maxPrice: number
  sale?: number
  isNew?: boolean
}

export interface HomePageRespVO {
  banners: HomeBannerRespVO[]
  navCategories: HomeCategoryRespVO[]
  flashData?: HomeFlashRespVO
  articles?: HomeArticleRespVO[]
  recommendProducts?: RecommendProductRespVO[]
}
