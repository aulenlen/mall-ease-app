/**
 * 购物车 API 类型定义
 * 对接后端 Trade 服务 /trade/cart/portal 接口
 */

/** 添加购物车请求 */
export interface AddCartItemCmd {
    skuId: number
    quantity?: number
}

/** 购物车项 */
export interface CartItemVO {
    id: number
    skuId: number
    spuId: number
    quantity: number
    /** 选中状态: 0-未选中, 1-已选中 */
    checked: number
    spuName: string
    skuPic: string
    /** SKU规格属性（如：颜色:红色;尺码:XL） */
    skuAttrs: string
    /** 加入时单价 */
    price: number
    /** 当前实时价格 */
    currentPrice: number
    priceChanged: boolean
    stock: number
    inStock: boolean
    /** 商品是否有效（未下架/未删除） */
    valid: boolean
    invalidReason?: string
    /** 小计金额 */
    subtotal: number
    createTime: string
}

/** 购物车汇总 */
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

/** 更新数量请求 */
export interface CartItemCmd {
    id: number
    skuId: number
    quantity: number
    checked?: number
}

/** 批量更新选中状态请求 */
export interface CartCheckedCmd {
    ids: number[]
    checked: number
}

