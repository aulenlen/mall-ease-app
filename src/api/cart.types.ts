/**
 * 购物车相关类型
 */

export interface AddCartItemCmd {
  skuId: number
  quantity?: number
}

export interface CartItemVO {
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

export interface PageCartPageItemVO {
  pageNum: number
  pageSize: number
  totalPage: number
  total: number
  list: CartItemVO[]
}

export interface CartSummaryVO {
  checkedAmount: number
}

export interface CartPageVO {
  page: PageCartPageItemVO
  summary: CartSummaryVO
}

export interface CartItemCmd {
  id: number
  skuId: number
  quantity: number
  checked?: number
}

export interface CartCheckedCmd {
  ids: number[]
  checked: number
}
