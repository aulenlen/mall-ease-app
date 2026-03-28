/**
 * 用户 API
 * 对接后端 /portal/account 接口
 */
import { get, type ResponseData } from '@/utils/request'
import { buildApiPath } from './api-config'
import { toMemberProfileModel, type MemberProfileModel } from './user.mapper'
import type { MemberRespVO } from './user.types'

/**
 * 获取当前登录会员信息
 * GET /api/v1/portal/account/profile
 */
export function getCurrentMember() {
    return get<MemberRespVO>(buildApiPath('UMS', '/profile')).then((res): ResponseData<MemberProfileModel | null> => ({
        ...res,
        data: toMemberProfileModel(res.data)
    }))
}
