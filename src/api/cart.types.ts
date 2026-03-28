/**
 * 购物车相关类型
 */

export interface CartItemAddReqVO {
  skuId: number
  quantity?: number
}

export interface CartPageItemRespVO {
  id: number
  skuId: number
  spuId: number
  quantity: number
  checked: number
  spuName: string
  skuPic: string
  skuAttrs: string
  price: number
  currentPrice: number
  priceChanged: boolean
  stock: number
  inStock: boolean
  valid: boolean
  invalidReason?: string
  subtotal: number
  createTime: string
}

export interface PageCartPageItemRespVO {
  pageNum: number
  pageSize: number
  totalPage: number
  total: number
  list: CartPageItemRespVO[]
}

export interface CartSummaryRespVO {
  checkedAmount: number
}

export interface CartPageRespVO {
  page: PageCartPageItemRespVO
  summary: CartSummaryRespVO
}

export interface CartItemQuantityUpdateReqVO {
  id: number
  skuId: number
  quantity: number
  checked?: number
}

export interface CartCheckedUpdateReqVO {
  ids: number[]
  checked: number
}
