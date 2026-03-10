/**
 * 收货地址数据映射层
 * VO -> AddressModel / Model -> AddressCmd / Model -> 订单地址字段
 */
import type { AddressVO, AddressCmd } from './address.types'

/** UI 层地址模型 */
export interface AddressModel {
  id: number
  name: string
  phone: string
  province: string
  city: string
  district: string
  detail: string
  fullAddress: string
  isDefault: boolean
  label: string
}

/** VO -> AddressModel */
export function convertToAddressModel(vo: AddressVO): AddressModel {
  const province = String(vo.province || '').trim()
  const city = String(vo.city || '').trim()
  const district = String(vo.district || '').trim()
  const detail = String(vo.detailAddress || '').trim()
  const parts = [province, city, district, detail].filter(Boolean)
  const rawLabel = String(vo.label || '').trim()

  return {
    id: vo.id,
    name: String(vo.receiverName || '').trim(),
    phone: String(vo.receiverPhone || '').trim(),
    province,
    city,
    district,
    detail,
    fullAddress: parts.join(' '),
    isDefault: vo.isDefault === 1,
    label: rawLabel || ''
  }
}

/** AddressModel -> AddressCmd（提交用） */
export function toAddressCmd(model: Partial<AddressModel>, isDefault?: boolean): AddressCmd {
  return {
    id: model.id,
    receiverName: String(model.name || '').trim(),
    receiverPhone: String(model.phone || '').trim(),
    province: String(model.province || '').trim(),
    city: String(model.city || '').trim(),
    district: String(model.district || '').trim(),
    detailAddress: String(model.detail || '').trim(),
    isDefault: isDefault ? 1 : 0,
    label: model.label || undefined
  }
}

/** AddressModel -> SubmitOrderCmd 地址字段 */
export function toOrderReceiverFields(model: AddressModel) {
  return {
    receiverName: model.name,
    receiverPhone: model.phone,
    receiverProvince: model.province,
    receiverCity: model.city,
    receiverDistrict: model.district,
    receiverAddress: model.detail
  }
}

/** 手机号脱敏 */
export function maskPhone(phone: string): string {
  const raw = String(phone || '').trim()
  if (raw.length < 7) return raw
  return `${raw.slice(0, 3)}****${raw.slice(-4)}`
}
