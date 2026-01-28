/**
 * 认证 API 类型定义
 * 对接后端 Auth 服务 /auth/portal 接口
 */

/** 登录请求 */
export interface LoginCmd {
    username: string
    password: string
}

/** 注册请求 */
export interface MemberRegisterCmd {
    /** 用户名（4-20位字母数字下划线） */
    username: string
    /** 密码（6-20位） */
    password: string
    /** 确认密码 */
    confirmPassword: string
    /** 手机号（可选） */
    phone?: string
    /** 昵称（可选） */
    nickname?: string
}

/** 登录/注册响应 */
export interface AuthResponse {
    code: number
    message: string
    data?: {
        token?: string
        [key: string]: string | undefined
    }
}