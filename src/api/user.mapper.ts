import type { MemberRespVO } from './user.types'

export interface MemberProfileModel extends MemberRespVO {}

export function toMemberProfileModel(member?: MemberRespVO | null): MemberProfileModel | null {
  if (!member) return null

  return {
    id: Number(member.id || 0),
    username: String(member.username || ''),
    nickname: member.nickname,
    phone: member.phone,
    email: member.email,
    icon: member.icon,
    gender: member.gender,
    birthday: member.birthday,
    city: member.city,
    job: member.job,
    personalizedSignature: member.personalizedSignature,
    integration: member.integration,
    growth: member.growth,
    memberLevelId: member.memberLevelId,
    createTime: member.createTime
  }
}
