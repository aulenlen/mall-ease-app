/**
 * 收货地址 API
 * 对接后端 UMS 服务 /address/portal 接口
 */
import { get, post, put, del } from '@/utils/request'
import { buildApiPath } from './api-config'
import type { AddressVO, AddressCmd } from './address.types'

/** GET /address/portal/list */
export function getAddressList() {
  return get<AddressVO[]>(buildApiPath('UMS', '/address/portal/list'))
}

/** GET /address/portal/detail?id= */
export function getAddressDetail(id: number) {
  return get<AddressVO>(buildApiPath('UMS', '/address/portal/detail'), { id })
}

/** GET /address/portal/default */
export function getDefaultAddress() {
  return get<AddressVO>(buildApiPath('UMS', '/address/portal/default'), undefined, { showError: false })
}

/** POST /address/portal/create */
export function createAddress(data: AddressCmd) {
  return post<boolean>(buildApiPath('UMS', '/address/portal/create'), data)
}

/** PUT /address/portal/update */
export function updateAddress(data: AddressCmd) {
  return put<boolean>(buildApiPath('UMS', '/address/portal/update'), data)
}

/** PUT /address/portal/setDefault?id= */
export function setDefaultAddress(id: number) {
  return put<boolean>(`${buildApiPath('UMS', '/address/portal/setDefault')}?id=${id}`)
}

/** DELETE /address/portal/delete?id= */
export function deleteAddress(id: number) {
  return del<boolean>(`${buildApiPath('UMS', '/address/portal/delete')}?id=${id}`)
}
