import type {
  AttrValueInfo,
  BrandInfo,
  CategoryInfo,
  ProductSkuInfo,
  ProductSpecGroupInfo,
  ProductStockInfo,
  SelectionInfo,
  SpuDetailInfo,
  SpuInfo,
  SpuSaleInfo
} from './product.types'

export interface FlashPortalSessionRespVO {
  id: number
  name: string
  startTime: string
  endTime: string
  timeStatus: 0 | 1 | 2
}

export interface FlashPortalSessionsRespVO {
  serverTime: number
  sessions: FlashPortalSessionRespVO[]
}

export interface FlashPortalProductRespVO {
  id: number
  flashSessionId: number
  spuId: number
  spuName: string
  spuPic: string
  skuId: number
  skuPic?: string
  attrValues?: string
  compareAtPrice: number
  flashPrice: number
  flashStock: number
  flashLimit: number
}

export interface FlashSkuViewInfo {
  sku?: ProductSkuInfo
  specValues?: AttrValueInfo[]
  stock?: ProductStockInfo
}

export interface FlashPortalDetailRespVO {
  sessionId: number
  spu?: SpuInfo
  spuDetail?: SpuDetailInfo
  sale?: SpuSaleInfo
  stock?: ProductStockInfo
  brand?: BrandInfo
  category?: CategoryInfo
  params?: AttrValueInfo[]
  selection?: SelectionInfo
  specGroups?: ProductSpecGroupInfo[]
  skuList?: FlashSkuViewInfo[]
  currentSku?: FlashSkuViewInfo
}

export interface FlashPortalSelectorRespVO {
  sessionId: number
  spuId: number
  selection?: SelectionInfo
  specGroups?: ProductSpecGroupInfo[]
  skuList?: FlashSkuViewInfo[]
}

export interface FlashPortalSkuSelectedRespVO {
  sessionId: number
  spuId: number
  sku?: ProductSkuInfo
  specValues?: AttrValueInfo[]
  stock?: ProductStockInfo
}
