import type {
  FlashProductRespVO,
  HomeBannerRespVO,
  HomeArticleRespVO,
  HomeCategoryRespVO,
  HomeFlashRespVO,
  HomePageRespVO,
  RecommendProductRespVO
} from './home.types'

export interface HomeBannerModel extends HomeBannerRespVO {}

export interface HomeCategoryModel extends HomeCategoryRespVO {}

export interface HomeFlashProductModel extends FlashProductRespVO {}

export interface HomeFlashModel extends Omit<HomeFlashRespVO, 'products'> {
  products: HomeFlashProductModel[]
}

export interface HomeArticleModel extends HomeArticleRespVO {}

export interface HomeRecommendModel extends RecommendProductRespVO {}

export interface HomePageModel {
  banners: HomeBannerModel[]
  navCategories: HomeCategoryModel[]
  flashData?: HomeFlashModel
  articles: HomeArticleModel[]
  recommendProducts: HomeRecommendModel[]
}

export function toHomeBannerModel(item?: HomeBannerRespVO | null): HomeBannerModel {
  return {
    id: Number(item?.id || 0),
    title: String(item?.title || ''),
    subTitle: String(item?.subTitle || ''),
    pic: String(item?.pic || ''),
    type: item?.type,
    targetId: item?.targetId,
    url: item?.url
  }
}

export function toHomeCategoryModel(item?: HomeCategoryRespVO | null): HomeCategoryModel {
  return {
    id: Number(item?.id || 0),
    name: String(item?.name || ''),
    icon: String(item?.icon || '')
  }
}

export function toHomeFlashProductModel(item?: FlashProductRespVO | null): HomeFlashProductModel {
  return {
    id: Number(item?.id || 0),
    spuId: Number(item?.spuId || 0),
    spuName: String(item?.spuName || ''),
    spuPic: String(item?.spuPic || ''),
    compareAtPrice: Number(item?.compareAtPrice || 0),
    flashPrice: Number(item?.flashPrice || 0),
    discountPercent: item?.discountPercent
  }
}

export function toHomeFlashModel(item?: HomeFlashRespVO | null): HomeFlashModel | undefined {
  if (!item) return undefined

  return {
    sessionId: Number(item.sessionId || 0),
    name: String(item.name || ''),
    startTime: String(item.startTime || ''),
    endTime: String(item.endTime || ''),
    timeStatus: Number(item.timeStatus || 0),
    serverTime: Number(item.serverTime || 0),
    products: (item.products || []).map(toHomeFlashProductModel)
  }
}

export function toHomeArticleModel(item?: HomeArticleRespVO | null): HomeArticleModel {
  const spuIds = Array.isArray(item?.spuIds) ? item?.spuIds ?? [] : []

  return {
    id: Number(item?.id || 0),
    title: String(item?.title || ''),
    subTitle: item?.subTitle,
    coverPic: String(item?.coverPic || ''),
    categoryLabel: item?.categoryLabel,
    author: item?.author,
    publishTime: item?.publishTime,
    spuIds
  }
}

export function toHomeRecommendModel(item?: RecommendProductRespVO | null): HomeRecommendModel {
  return {
    spuId: Number(item?.spuId || 0),
    name: String(item?.name || ''),
    subTitle: item?.subTitle,
    categoryId: item?.categoryId,
    categoryPath: item?.categoryPath,
    pic: String(item?.pic || ''),
    brandName: item?.brandName,
    minPrice: Number(item?.minPrice || 0),
    maxPrice: Number(item?.maxPrice || 0),
    sale: item?.sale,
    isNew: item?.isNew
  }
}

export function createEmptyHomePageModel(): HomePageModel {
  return {
    banners: [],
    navCategories: [],
    flashData: undefined,
    articles: [],
    recommendProducts: []
  }
}

export function toHomePageModel(data?: HomePageRespVO | null): HomePageModel {
  if (!data) return createEmptyHomePageModel()

  const legacyArticles = (data as HomePageRespVO & { editorials?: HomeArticleRespVO[] }).editorials || []

  return {
    banners: (data.banners || []).map(toHomeBannerModel),
    navCategories: (data.navCategories || []).map(toHomeCategoryModel),
    flashData: toHomeFlashModel(data.flashData),
    articles: (data.articles || legacyArticles).map(toHomeArticleModel),
    recommendProducts: (data.recommendProducts || []).map(toHomeRecommendModel)
  }
}
