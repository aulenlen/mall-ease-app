/**
 * 认证 API
 * 对接后端 Auth 服务 /auth/portal 接口
 */
import { post } from '@/utils/request'
import { buildApiPath } from './api-config'
import type { LoginCmd, MemberRegisterCmd, AuthResponse } from './auth.types'

/**
 * 会员登录
 * POST /auth/portal/login
 */
export function login(data: LoginCmd) {
    return post<AuthResponse['data']>(buildApiPath('AUTH', '/portal/login'), data)
}

/**
 * 会员注册（注册成功后自动登录并返回 Token）
 * POST /auth/portal/register
 */
export function register(data: MemberRegisterCmd) {
    return post<AuthResponse['data']>(buildApiPath('AUTH', '/portal/register'), data)
}

/**
 * 会员退出登录
 * POST /auth/portal/logout
 */
export function logout() {
    return post<void>(buildApiPath('AUTH', '/portal/logout'))
}