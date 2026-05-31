import { get, post, type ResponseData } from '@/utils/request'
import { buildApiPath } from './api-config'
import {
  toSignCalendarModel,
  toSignCheckInResultModel,
  toSignInfoModel,
  toSignRuleModel,
  type SignCalendarModel,
  type SignCheckInResultModel,
  type SignInfoModel,
  type SignRuleModel
} from './sign.mapper'
import type { SignCalendarRespVO, SignCheckInRespVO, SignInfoRespVO, SignRuleRespVO } from './sign.types'

export function getSignInfo() {
  return get<SignInfoRespVO>(buildApiPath('APP', '/sign/info')).then(
    (res): ResponseData<SignInfoModel> => ({
      ...res,
      data: toSignInfoModel(res.data)
    })
  )
}

export function getSignRules() {
  return get<SignRuleRespVO[]>(buildApiPath('APP', '/sign/rules')).then(
    (res): ResponseData<SignRuleModel[]> => ({
      ...res,
      data: (res.data || []).map(toSignRuleModel).sort((a, b) => a.continuousDays - b.continuousDays)
    })
  )
}

export function getSignCalendar(yearMonth: string) {
  return get<SignCalendarRespVO>(buildApiPath('APP', '/sign/calendar'), { yearMonth }).then(
    (res): ResponseData<SignCalendarModel> => ({
      ...res,
      data: toSignCalendarModel(res.data)
    })
  )
}

export function checkInToday() {
  return post<SignCheckInRespVO>(buildApiPath('APP', '/sign/check-in')).then(
    (res): ResponseData<SignCheckInResultModel> => ({
      ...res,
      data: toSignCheckInResultModel(res.data)
    })
  )
}
