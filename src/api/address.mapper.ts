import type { AddressRespVO, AddressReqVO } from './address.types'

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

export function convertToAddressModel(vo: AddressRespVO): AddressModel {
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

export function toAddressReqVO(model: Partial<AddressModel>, isDefault?: boolean): AddressReqVO {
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

export function maskPhone(phone: string): string {
  const raw = String(phone || '').trim()
  if (raw.length < 7) return raw
  return `${raw.slice(0, 3)}****${raw.slice(-4)}`
}
