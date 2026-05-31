import type {
  SignCalendarDayRespVO,
  SignCalendarRespVO,
  SignCheckInRespVO,
  SignInfoRespVO,
  SignRewardStatus,
  SignRuleRespVO
} from './sign.types'

export interface SignRuleModel {
  id: number
  continuousDays: number
  integration: number
  growth: number
  remark: string
  enableStatus: number
  enabled: boolean
  rewardText: string
  createTime: string
  updateTime: string
}

export interface SignInfoModel {
  checkedToday: boolean
  streakDays: number
  nextMilestone: SignRuleModel | null
  nextRewardText: string
  remainingDays: number
}

export interface SignCalendarDayModel {
  date: string
  dayOfMonth: number
  continuousDays: number
  rewardStatus: SignRewardStatus
  rewardStatusText: string
  rewarded: boolean
  pending: boolean
  failed: boolean
}

export interface SignCalendarModel {
  yearMonth: string
  days: SignCalendarDayModel[]
  rules: SignRuleModel[]
}

export interface SignCalendarCellModel {
  key: string
  day: number
  empty: boolean
  signed: boolean
  today: boolean
  pending: boolean
  failed: boolean
  rewardStatusText: string
}

export interface SignWeekDayModel {
  day: number
  checked: boolean
  reward: string
}

export interface SignRewardRuleItemModel {
  days: number
  title: string
  reward: string
}

export interface SignCheckInResultModel {
  signDate: string
  streakDays: number
  integration: number
  growth: number
  rewardText: string
}

const toSafeNumber = (value: unknown, fallback = 0) => {
  const num = Number(value)
  return Number.isFinite(num) ? num : fallback
}

const toSafeInteger = (value: unknown, fallback = 0) => Math.max(0, Math.floor(toSafeNumber(value, fallback)))

const toSafeString = (value: unknown) => String(value ?? '').trim()

const toRewardStatus = (value: unknown): SignRewardStatus => {
  const status = Number(value)
  return status === 0 || status === 1 || status === 2 ? status : 0
}

const toDayOfMonth = (date: string) => {
  const matched = date.match(/-(\d{2})$/)
  return matched ? toSafeInteger(matched[1]) : 0
}

const pad2 = (value: number) => String(value).padStart(2, '0')

const parseYearMonth = (value?: string) => {
  const raw = toSafeString(value)
  const matched = raw.match(/^(\d{4})-(\d{2})$/)
  if (!matched) {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() + 1 }
  }

  const year = toSafeInteger(matched[1])
  const month = toSafeInteger(matched[2])
  if (year <= 0 || month < 1 || month > 12) {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() + 1 }
  }

  return { year, month }
}

export const formatSignRewardText = (integration?: number, growth?: number) => {
  const parts: string[] = []
  const safeIntegration = toSafeInteger(integration)
  const safeGrowth = toSafeInteger(growth)

  if (safeIntegration > 0) parts.push(`+${safeIntegration} 积分`)
  if (safeGrowth > 0) parts.push(`+${safeGrowth} 成长值`)

  return parts.join(' ')
}

export const getCurrentSignYearMonth = (date = new Date()) => `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`

export const formatSignMonthText = (yearMonth: string) => {
  const { year, month } = parseYearMonth(yearMonth)
  return `${year} 年 ${month} 月`
}

export function toSignRuleModel(rule?: SignRuleRespVO | null): SignRuleModel {
  const integration = toSafeInteger(rule?.integration)
  const growth = toSafeInteger(rule?.growth)
  const enableStatus = toSafeInteger(rule?.enableStatus ?? 1)

  return {
    id: toSafeInteger(rule?.id),
    continuousDays: Math.max(1, toSafeInteger(rule?.continuousDays, 1)),
    integration,
    growth,
    remark: toSafeString(rule?.remark),
    enableStatus,
    enabled: enableStatus === 1,
    rewardText: formatSignRewardText(integration, growth),
    createTime: toSafeString(rule?.createTime),
    updateTime: toSafeString(rule?.updateTime)
  }
}

export function toSignInfoModel(info?: SignInfoRespVO | null): SignInfoModel {
  const streakDays = toSafeInteger(info?.currentContinuousDays)
  const nextMilestone = info?.nextMilestone ? toSignRuleModel(info.nextMilestone) : null
  const remainingDays = nextMilestone ? Math.max(0, nextMilestone.continuousDays - streakDays) : 0

  return {
    checkedToday: Boolean(info?.todaySigned),
    streakDays,
    nextMilestone,
    nextRewardText: nextMilestone?.rewardText || '',
    remainingDays
  }
}

export function toSignCalendarDayModel(day?: SignCalendarDayRespVO | null): SignCalendarDayModel {
  const date = toSafeString(day?.date)
  const rewardStatus = toRewardStatus(day?.rewardStatus)

  return {
    date,
    dayOfMonth: toDayOfMonth(date),
    continuousDays: toSafeInteger(day?.continuousDays),
    rewardStatus,
    rewardStatusText: rewardStatus === 1 ? '已发放' : rewardStatus === 2 ? '发放失败' : '处理中',
    rewarded: rewardStatus === 1,
    pending: rewardStatus === 0,
    failed: rewardStatus === 2
  }
}

export function toSignCalendarModel(calendar?: SignCalendarRespVO | null): SignCalendarModel {
  return {
    yearMonth: toSafeString(calendar?.yearMonth) || getCurrentSignYearMonth(),
    days: (calendar?.days || []).map(toSignCalendarDayModel),
    rules: (calendar?.rules || []).map(toSignRuleModel).sort((a, b) => a.continuousDays - b.continuousDays)
  }
}

export function createEmptySignInfoModel(): SignInfoModel {
  return {
    checkedToday: false,
    streakDays: 0,
    nextMilestone: null,
    nextRewardText: '',
    remainingDays: 0
  }
}

export function createEmptySignCalendarModel(yearMonth = getCurrentSignYearMonth()): SignCalendarModel {
  return {
    yearMonth,
    days: [],
    rules: []
  }
}

export function createSignCalendarCells(calendar: SignCalendarModel, today = new Date()): SignCalendarCellModel[] {
  const { year, month } = parseYearMonth(calendar.yearMonth)
  const firstDay = new Date(year, month - 1, 1).getDay()
  const monthDays = new Date(year, month, 0).getDate()
  const totalCells = 42
  const todayYearMonth = getCurrentSignYearMonth(today)
  const todayDay = todayYearMonth === `${year}-${pad2(month)}` ? today.getDate() : 0
  const signedDayMap = new Map(calendar.days.map((item) => [item.dayOfMonth, item]))

  return Array.from({ length: totalCells }, (_, index) => {
    const day = index - firstDay + 1
    const empty = day < 1 || day > monthDays
    const record = empty ? null : signedDayMap.get(day) || null

    return {
      key: `${calendar.yearMonth}-${index}`,
      day,
      empty,
      signed: Boolean(record),
      today: !empty && day === todayDay,
      pending: Boolean(record?.pending),
      failed: Boolean(record?.failed),
      rewardStatusText: record?.rewardStatusText || ''
    }
  })
}

export function createSignWeekDays(streakDays: number, rules: SignRuleModel[]): SignWeekDayModel[] {
  const ruleByDay = new Map(rules.map((rule) => [rule.continuousDays, rule]))
  const dailyReward = ruleByDay.get(1)?.rewardText || '+10 积分'

  return Array.from({ length: 7 }, (_, index) => {
    const day = index + 1
    const rewardText = ruleByDay.get(day)?.rewardText || dailyReward

    return {
      day,
      checked: index < Math.min(7, Math.max(0, streakDays)),
      reward: rewardText.replace(/\s.*$/, '')
    }
  })
}

export function getSignWeekProgress(streakDays: number) {
  const checkedCount = Math.min(7, Math.max(0, streakDays))
  if (checkedCount <= 1) return 0
  return Math.round(((checkedCount - 1) / 6) * 100)
}

export function toSignRewardRuleItems(rules: SignRuleModel[]): SignRewardRuleItemModel[] {
  if (!rules.length) {
    return [
      { days: 1, title: '每日签到', reward: '+10 积分' },
      { days: 3, title: '连续 3 天', reward: '+20 积分' },
      { days: 7, title: '连续 7 天', reward: '+30 积分 +10 成长值' }
    ]
  }

  return rules.map((rule) => ({
    days: rule.continuousDays,
    title: rule.continuousDays === 1 ? '每日签到' : `连续 ${rule.continuousDays} 天`,
    reward: rule.rewardText || '奖励待配置'
  }))
}

export function toSignCheckInResultModel(result?: SignCheckInRespVO | null): SignCheckInResultModel {
  const integration = toSafeInteger(result?.integration)
  const growth = toSafeInteger(result?.growth)

  return {
    signDate: toSafeString(result?.signDate),
    streakDays: toSafeInteger(result?.continuousDays),
    integration,
    growth,
    rewardText: formatSignRewardText(integration, growth)
  }
}
