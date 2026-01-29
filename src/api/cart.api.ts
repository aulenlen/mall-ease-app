/**
 * 购物车 API
 * 对接后端 Trade 服务 /trade/cart/portal 接口
 */
import { get, post, put, del } from '@/utils/request'
import { buildApiPath } from './api-config'
import type {
    AddCartItemCmd,
    CartVO,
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
export function getCartList(userId: number) {
    return get<CartVO>(buildApiPath('TRADE', '/cart/portal/list'), { userId })
}

/**
 * 获取购物车数量
 * GET /trade/cart/portal/count
 */
export function getCartCount(userId: number) {
    return get<number>(buildApiPath('TRADE', '/cart/portal/count'), { userId })
}

/**
 * 更新购物车数量
 * PUT /trade/cart/portal/quantity
 */
export function updateCartQuantity(data: CartItemCmd) {
    return put<number>(buildApiPath('TRADE', '/cart/portal/quantity'), data)
}

/**
 * 批量更新选中状态
 * PUT /trade/cart/portal/checked
 */
export function updateCartChecked(data: CartCheckedCmd) {
    return put<number>(buildApiPath('TRADE', '/cart/portal/checked'), data)
}

/**
 * 全选/取消全选
 * PUT /trade/cart/portal/checked/all?userId={}&checked={}
 */
export function updateCartCheckedAll(userId: number, checked: number) {
    return put<number>(`${buildApiPath('TRADE', '/cart/portal/checked/all')}?userId=${userId}&checked=${checked}`)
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
export function clearCart(userId: number) {
    return del<number>(buildApiPath('TRADE', '/cart/portal/clear'), { userId })
}