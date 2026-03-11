/**
 * 购物车 API
 * 对接后端 Trade 服务 /trade/cart/portal 接口
 */
import { get, post, put, del } from '@/utils/request'
import { buildApiPath } from './api-config'
import type {
    AddCartItemCmd,
    CartPageVO,
    CartSummaryVO,
    CartItemCmd,
    CartCheckedCmd
} from './cart.types'

/**
 * 添加购物车
 * POST /trade/cart/portal/add
 */
export function addToCart(data: AddCartItemCmd) {
    return post<number>(buildApiPath('TRADE', '/cart/portal/add'), data)
}

/**
 * 获取购物车列表
 * GET /trade/cart/portal/list
 */
export function getCartList(params?: { pageNum?: number; pageSize?: number }) {
    return get<CartPageVO>(buildApiPath('TRADE', '/cart/portal/list'), params)
}

/**
 * 更新购物车数量
 * PUT /trade/cart/portal/quantity
 */
export function updateCartQuantity(data: CartItemCmd) {
    return put<CartSummaryVO>(buildApiPath('TRADE', '/cart/portal/quantity'), data)
}

/**
 * 更新单项选中状态
 * PUT /trade/cart/portal/checked
 */
export function updateCartChecked(data: CartCheckedCmd) {
    return put<CartSummaryVO>(buildApiPath('TRADE', '/cart/portal/checked'), data)
}

/**
 * 全选/取消全选
 * PUT /trade/cart/portal/checked/all?checked={checked}
 */
export function updateCartCheckedAll(checked: number) {
    return put<CartSummaryVO>(`${buildApiPath('TRADE', '/cart/portal/checked/all')}?checked=${checked}`)
}

/**
 * 删除购物车项
 * DELETE /trade/cart/portal/{id}
 */
export function deleteCartItem(id: number) {
    return del<number>(buildApiPath('TRADE', `/cart/portal/${id}`))
}

/**
 * 清空购物车
 * DELETE /trade/cart/portal/clear
 */
export function clearCart() {
    return del<number>(buildApiPath('TRADE', '/cart/portal/clear'))
}
