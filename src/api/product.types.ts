/**
 * 商品详情相关类型
 */

export interface AttrValueInfo {
  attrId?: number
  attrName?: string
  attrValue?: string
}

export interface ProductStockInfo {
  inStock?: boolean
  stockStatus?: number
  lowStock?: boolean
}

export interface ProductSkuInfo {
  id: number
  skuCode?: string
  pic?: string
  basePrice?: number
  compareAtPrice?: number
  promotionPrice?: number | null
  displayPrice?: number
  enableStatus?: number
}

export interface SelectionInfo {
  defaultSkuId?: number
  selectedSpecValues?: AttrValueInfo[]
}

export interface ProductSpecGroupInfo {
  attrId?: number
  attrName?: string
  sort?: number
}

export interface ProductSelectorSkuItem {
  skuId: number
  specValues?: AttrValueInfo[]
  stock?: ProductStockInfo
}

export interface ServiceInfo {
  code?: number
  name?: string
}

export interface SpuInfo {
  id: number
  spuCode?: string
  brandId?: number
  brandName?: string
  categoryId?: number
  categoryName?: string
  categoryIds?: string
  name: string
  subTitle?: string
  description?: string
  keywords?: string
  pic?: string
  albumPics?: string[]
  unit?: string
  weight?: number
  publishStatus?: number
  newStatus?: number
  recommendStatus?: number
  sort?: number
}

export interface SpuDetailInfo {
  detailTitle?: string
  detailDesc?: string
  detailHtml?: string
  detailMobileHtml?: string
  services?: ServiceInfo[]
  packingList?: string
  afterSaleService?: string
}

export interface SpuSaleInfo {
  totalSale?: number
  minPrice?: number
  maxPrice?: number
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

export interface ProductDetailRespVO {
  spu?: SpuInfo
  spuDetail?: SpuDetailInfo
  sale?: SpuSaleInfo
  brand?: BrandInfo
  category?: CategoryInfo
  params?: AttrValueInfo[]
  selection?: SelectionInfo
  currentSku?: ProductSkuInfo
  id?: number
  name?: string
}

export interface ProductSelectorRespVO {
  spuId: number
  selection?: SelectionInfo
  specGroups?: ProductSpecGroupInfo[]
  skuList?: ProductSelectorSkuItem[]
}

export interface ProductSkuSelectedRespVO {
  sku?: ProductSkuInfo
  specValues?: AttrValueInfo[]
  stock?: ProductStockInfo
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

export interface ProductSelectorGroup {
  attrId?: number
  name: string
  values: string[]
}

export interface ProductSelectorModel {
  spuId: number
  defaultSkuId?: number
  selectedSpecValues: AttrValueInfo[]
  groups: ProductSelectorGroup[]
  skuItems: ProductSelectorSkuItem[]
}

export interface ProductSkuSelectedModel {
  skuId?: number
  price?: number
  originalPrice?: number
  image?: string
  specValues: AttrValueInfo[]
  stock?: ProductStockInfo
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
  brandName?: string
  subTitle?: string
  minPrice?: number
  maxPrice?: number
  totalSale?: number
  totalStock?: number
  serviceList?: string[]
  defaultSkuId?: number
  defaultSpecValues?: AttrValueInfo[]
  currentSku?: ProductSkuInfo
  hasSkuSelector?: boolean
}

export interface ProductDetailCartSelection {
  product: ProductDetail
  skuId?: number
  spec: string
  size: string
  price: number
  pic: string
  qty: number
}

export interface RecommendProduct {
  id: number
  name: string
  price: number
  image: string
  categoryName: string
}
