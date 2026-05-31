export type SignRewardStatus = 0 | 1 | 2

export interface SignRuleRespVO {
  id?: number
  continuousDays?: number
  integration?: number
  growth?: number
  remark?: string
  enableStatus?: number
  createTime?: string
  updateTime?: string
}

export interface SignInfoRespVO {
  todaySigned?: boolean
  currentContinuousDays?: number
  nextMilestone?: SignRuleRespVO
}

export interface SignCalendarDayRespVO {
  date?: string
  continuousDays?: number
  rewardStatus?: SignRewardStatus
}

export interface SignCalendarRespVO {
  yearMonth?: string
  days?: SignCalendarDayRespVO[]
  rules?: SignRuleRespVO[]
}

export interface SignCheckInRespVO {
  signDate?: string
  continuousDays?: number
  integration?: number
  growth?: number
}
