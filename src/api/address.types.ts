/**
 * 收货地址类型定义
 * 对接后端 UMS 服务 /address/portal 接口
 */

/** 收货地址 VO（后端返回） */
export interface AddressVO {
  id: number
  receiverName: string
  receiverPhone: string
  province: string
  city: string
  district: string
  detailAddress: string
  isDefault: number // 1-默认 0-非默认
  label?: string
  createTime?: string
}

/** 新增/修改收货地址请求体 */
export interface AddressCmd {
  id?: number
  receiverName: string
  receiverPhone: string
  province: string
  city: string
  district: string
  detailAddress: string
  isDefault?: number
  label?: string
}

/** 地址标签 */
export const ADDRESS_LABELS = ['家', '公司', '学校', '父母', '朋友'] as const
export type AddressLabel = (typeof ADDRESS_LABELS)[number]
