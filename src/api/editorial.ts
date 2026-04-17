import { get, type ResponseData } from '@/utils/request'
import { buildApiPath } from './api-config'
import { toEditorialDetailModel, type EditorialDetailModel } from './editorial.mapper'
import type { EditorialDetailRespVO } from './editorial.types'

export function getEditorialDetail(id: number | string) {
  const normalizedId = Number(id || 0)
  return get<EditorialDetailRespVO>(buildApiPath('APP', `/editorials/${normalizedId}`)).then(
    (res): ResponseData<EditorialDetailModel> => ({
      ...res,
      data: toEditorialDetailModel(res.data)
    })
  )
}
