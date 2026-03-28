/**
 * 收货地址 API
 * 对接后端 /portal/account/addresses 接口
 */
import { get, post, put, del } from '@/utils/request'
import { buildApiPath } from './api-config'
import type { AddressRespVO, AddressReqVO } from './address.types'

/** GET /api/v1/portal/account/addresses */
export function getAddressList() {
  return get<AddressRespVO[]>(buildApiPath('UMS', '/addresses'))
}

/** GET /api/v1/portal/account/addresses/{id} */
export function getAddressDetail(id: number) {
  return get<AddressRespVO>(buildApiPath('UMS', `/addresses/${id}`))
}

/** GET /api/v1/portal/account/addresses/default */
export function getDefaultAddress() {
  return get<AddressRespVO>(buildApiPath('UMS', '/addresses/default'), undefined, { showError: false })
}

/** POST /api/v1/portal/account/addresses */
export function createAddress(data: AddressReqVO) {
  return post<number>(buildApiPath('UMS', '/addresses'), data)
}

/** PUT /api/v1/portal/account/addresses/{id} */
export function updateAddress(data: AddressReqVO) {
  const id = Number(data.id)
  if (!Number.isFinite(id) || id <= 0) {
    throw new Error('更新地址缺少有效 id')
  }
  return put<void>(buildApiPath('UMS', `/addresses/${id}`), data)
}

/** PUT /api/v1/portal/account/addresses/{id}/default */
export function setDefaultAddress(id: number) {
  return put<void>(buildApiPath('UMS', `/addresses/${id}/default`))
}

/** DELETE /api/v1/portal/account/addresses/{id} */
export function deleteAddress(id: number) {
  return del<void>(buildApiPath('UMS', `/addresses/${id}`))
}
