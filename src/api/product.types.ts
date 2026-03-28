/**
 * 商品详情相关类型
 */

export interface SkuBasicInfo {
  id: number
  skuCode?: string
  attrValues?: string
  pic?: string
  enableStatus: number
}

export interface SkuPriceInfo {
  basePrice: number
  compareAtPrice?: number
  promotionPrice?: number | null
}

export interface SkuConfigInfo {
  lowStock?: number
}

export interface SkuInfo {
  basic: SkuBasicInfo
  price: SkuPriceInfo
  config?: SkuConfigInfo
}

export interface SpuBasicInfo {
  id: number
  spuCode?: string
  name: string
  subTitle?: string
  description?: string
  keywords?: string
  pic: string
  albumPicList?: string[]
  unit?: string
  weight?: number
  publishStatus: number
  newStatus?: number
  recommendStatus?: number
  sort?: number
}

export interface SpuDetailInfo {
  detailTitle?: string
  detailDesc?: string
  serviceList?: string[]
  totalSale?: number
  minPrice: number
  maxPrice?: number
  inStock?: boolean
}

export interface BrandInfo {
  id: number
  name: string
  logo?: string
}

export interface CategoryInfo {
  id: number
  name: string
  categoryIds?: string
}

export interface FullReductionInfo {
  fullPrice: number
  reducePrice: number
}

export interface ProductDetailRespVO {
  spuBasic: SpuBasicInfo
  spuDetail: SpuDetailInfo
  brand?: BrandInfo
  category?: CategoryInfo
  skuList: SkuInfo[]
  cacheTime?: number
  version?: number
  id?: number
  name?: string
}

export interface ParsedSpecValue {
  specName: string
  specValue: string
}

export interface SpecOptionGroup {
  name: string
  values: string[]
}

export interface DetailSection {
  type: 'header' | 'feature' | 'usage'
  img: string
  title: string
  text: string
}

export interface ProductDetail {
  id: number
  name: string
  price: number
  originalPrice?: number
  images: string[]
  description: string
  categoryName: string
  specs: { name: string; colorHex: string }[]
  sizes: string[]
  params: Record<string, string>
  detailSections: DetailSection[]
  rating: number
  reviewCount: number
  skuList?: SkuInfo[]
  brandName?: string
  subTitle?: string
  minPrice?: number
  maxPrice?: number
  totalSale?: number
  totalStock?: number
  serviceList?: string[]
}

export interface RecommendProduct {
  id: number
  name: string
  price: number
  image: string
  categoryName: string
}
