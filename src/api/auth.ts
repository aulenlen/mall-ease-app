/**
 * 认证 API
 * 对接后端 /portal/auth 接口
 */
import { post } from '@/utils/request'
import { buildApiPath } from './api-config'
import type { MemberLoginReqVO, MemberRegisterReqVO, TokenRespVO } from './auth.types'

/**
 * 会员登录
 * POST /api/v1/portal/auth/login
 */
export function login(data: MemberLoginReqVO) {
    return post<TokenRespVO>(buildApiPath('AUTH', '/login'), data)
}

/**
 * 会员注册（注册成功后自动登录并返回 Token）
 * POST /api/v1/portal/auth/register
 */
export function register(data: MemberRegisterReqVO) {
    return post<TokenRespVO>(buildApiPath('AUTH', '/register'), data)
}

/**
 * 会员退出登录
 * POST /api/v1/portal/auth/logout
 */
export function logout() {
    return post<void>(buildApiPath('AUTH', '/logout'))
}
