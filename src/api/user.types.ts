/**
 * 用户 API 类型定义
 * 对接后端 User 服务
 */

/** 会员信息 VO */
export interface MemberRespVO {
    id: number
    username: string
    nickname?: string
    phone?: string
    email?: string
    icon?: string
    /** 性别：0-未知 1-男 2-女 */
    gender?: number
    birthday?: string
    city?: string
    job?: string
    personalizedSignature?: string
    integration?: number
    growth?: number
    memberLevelId?: number
    createTime?: string
}
