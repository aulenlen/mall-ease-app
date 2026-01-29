/**
 * 用户 API
 * 对接后端 User 服务
 */
import { get } from '@/utils/request'
import { buildApiPath } from './api-config'
import type { MemberVO } from './user.types'

/**
 * 获取当前登录会员信息
 * GET /member/portal/me
 */
export function getCurrentMember() {
    return get<MemberVO>(buildApiPath('UMS', '/member/portal/me'))
}