/**
 * 购物车 API
 * 对接后端 /portal/cart/items 接口
 */
import { get, post, put, del } from '@/utils/request'
import { buildApiPath } from './api-config'
import type {
    CartItemAddReqVO,
    CartPageRespVO,
    CartSummaryRespVO,
    CartItemQuantityUpdateReqVO,
    CartCheckedUpdateReqVO
} from './cart.types'

/**
 * 添加购物车
 * POST /api/v1/portal/cart/items
 */
export function addToCart(data: CartItemAddReqVO) {
    return post<number>(buildApiPath('TRADE', '/cart/items'), data)
}

/**
 * 获取购物车列表
 * GET /api/v1/portal/cart/items
 */
export function getCartList(params?: { pageNum?: number; pageSize?: number }) {
    return get<CartPageRespVO>(buildApiPath('TRADE', '/cart/items'), params)
}

/**
 * 更新购物车数量
 * PUT /api/v1/portal/cart/items/quantity
 */
export function updateCartQuantity(data: CartItemQuantityUpdateReqVO) {
    return put<CartSummaryRespVO>(buildApiPath('TRADE', '/cart/items/quantity'), data)
}

/**
 * 更新单项选中状态
 * PUT /api/v1/portal/cart/items/checked
 */
export function updateCartChecked(data: CartCheckedUpdateReqVO) {
    return put<CartSummaryRespVO>(buildApiPath('TRADE', '/cart/items/checked'), data)
}

/**
 * 全选/取消全选
 * PUT /api/v1/portal/cart/items/checked/all?checked={checked}
 */
export function updateCartCheckedAll(checked: number) {
    return put<CartSummaryRespVO>(`${buildApiPath('TRADE', '/cart/items/checked/all')}?checked=${checked}`)
}

/**
 * 删除购物车项
 * DELETE /api/v1/portal/cart/items/{id}
 */
export function deleteCartItem(id: number) {
    return del<number>(buildApiPath('TRADE', `/cart/items/${id}`))
}

/**
 * 清空购物车
 * DELETE /api/v1/portal/cart/items/clear
 */
export function clearCart() {
    return del<number>(buildApiPath('TRADE', '/cart/items/clear'))
}
