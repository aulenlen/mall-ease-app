/**
 * 认证 API 类型定义
 * 根据后端 OpenAPI 规范定义 (/v3/api-docs)
 */

/** 登录请求 */
export interface MemberLoginReqVO {
    username: string
    password: string
}

/** 注册请求 */
export interface MemberRegisterReqVO {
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
export interface TokenRespVO {
    token?: string
    tokenHead?: string
}
