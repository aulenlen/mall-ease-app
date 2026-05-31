<template>
  <view class="sign-in-view">
    <BaseNavBar title="每日签到" @back="handleBack" />

    <scroll-view scroll-y class="content" :show-scrollbar="false">
      <view class="content-inner">
        <view class="summary-card">
          <view class="summary-head">
            <view class="summary-icon">
              <AppIcon name="gift" :size="28" color="#ca8a04" />
            </view>
            <view class="summary-text">
              <text class="summary-label">当前积分</text>
              <text class="summary-points">{{ currentPoints.toLocaleString() }}</text>
            </view>
          </view>

          <view class="streak-row">
            <text class="streak-title">已连续签到</text>
            <text class="streak-value">{{ streakDays }} 天</text>
          </view>

          <view class="milestone-row">
            <text class="milestone-text">{{ milestoneText }}</text>
            <text class="milestone-reward">{{ nextRewardText }}</text>
          </view>

          <view class="week-track">
            <view class="week-line" />
            <view class="week-line week-line--active" :style="{ width: `${weekProgress}%` }" />
            <view v-for="day in weekDays" :key="day.day" class="week-item">
              <view class="week-dot" :class="{ 'is-checked': day.checked }">
                <AppIcon v-if="day.checked" name="check" :size="13" color="#ffffff" :stroke-width="2.5" />
                <text v-else class="week-reward">{{ day.reward }}</text>
              </view>
              <text class="week-label">第{{ day.day }}天</text>
            </view>
          </view>
        </view>

        <view class="section-card">
          <view class="section-head">
            <text class="section-title">本月记录</text>
            <text class="section-sub">{{ currentMonthText }}</text>
          </view>
          <view class="weekday-grid">
            <text v-for="item in weekdayLabels" :key="item" class="weekday-label">{{ item }}</text>
          </view>
          <view class="calendar-grid">
            <view
              v-for="cell in calendarCells"
              :key="cell.key"
              class="calendar-cell"
              :class="{ 'is-empty': cell.empty, 'is-signed': cell.signed, 'is-today': cell.today, 'is-failed': cell.failed }"
            >
              <text v-if="!cell.empty" class="calendar-day">{{ cell.day }}</text>
            </view>
          </view>
        </view>

        <view class="section-card">
          <view class="section-head">
            <text class="section-title">签到奖励</text>
            <text class="section-sub">连续签到奖励会自动发放</text>
          </view>
          <view class="rule-list">
            <view v-for="rule in rewardRules" :key="rule.days" class="rule-item">
              <view class="rule-days">
                <text class="rule-days-num">{{ rule.days }}</text>
                <text class="rule-days-unit">天</text>
              </view>
              <view class="rule-content">
                <text class="rule-title">{{ rule.title }}</text>
                <text class="rule-reward">{{ rule.reward }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <BaseActionBar fixed mode="glass" :safe-bottom="true">
      <BaseButton
        :disabled="primaryButtonDisabled"
        :loading="submitting"
        :custom-style="primaryButtonStyle"
        :label-style="primaryLabelStyle"
        @click="handleCheckInClick"
      >
        {{ primaryButtonText }}
      </BaseButton>
    </BaseActionBar>
  </view>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import BaseActionBar from '@/components/base/BaseActionBar.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseNavBar from '@/components/base/BaseNavBar.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { checkInToday, getSignCalendar, getSignInfo } from '@/api/sign.api'
import {
  createEmptySignCalendarModel,
  createEmptySignInfoModel,
  createSignCalendarCells,
  createSignWeekDays,
  formatSignMonthText,
  getCurrentSignYearMonth,
  getSignWeekProgress,
  toSignRewardRuleItems,
  type SignCalendarModel,
  type SignInfoModel
} from '@/api/sign.mapper'
import { useUserStore } from '@/stores/user'
import { buildUrl, navigateBackOrReLaunch } from '@/utils/auth'
import { toast, toastSuccess } from '@/utils/feedback'

const props = withDefaults(defineProps<{ embed?: boolean }>(), {
  embed: false
})

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'changed'): void
}>()

const user = useUserStore()
const yearMonth = ref(getCurrentSignYearMonth())
const signInfo = ref<SignInfoModel>(createEmptySignInfoModel())
const signCalendar = ref<SignCalendarModel>(createEmptySignCalendarModel(yearMonth.value))
const loading = ref(false)
const submitting = ref(false)
const weekdayLabels = ['日', '一', '二', '三', '四', '五', '六']

const checkedToday = computed(() => signInfo.value.checkedToday)
const currentPoints = computed(() => user.userInfo.value?.integration ?? 0)
const streakDays = computed(() => signInfo.value.streakDays)
const remainingDays = computed(() => signInfo.value.remainingDays)
const nextRewardText = computed(() => signInfo.value.nextRewardText || '连续签到奖励')
const milestoneText = computed(() => {
  if (!signInfo.value.nextMilestone) return '已达成当前连续奖励'
  return `距离下个奖励还差 ${remainingDays.value} 天`
})
const currentMonthText = computed(() => formatSignMonthText(signCalendar.value.yearMonth))
const dailyRewardText = computed(() => signCalendar.value.rules.find((rule) => rule.continuousDays === 1)?.rewardText || '+10 积分')
const weekProgress = computed(() => getSignWeekProgress(streakDays.value))
const weekDays = computed(() => createSignWeekDays(streakDays.value, signCalendar.value.rules))
const calendarCells = computed(() => createSignCalendarCells(signCalendar.value))
const rewardRules = computed(() => toSignRewardRuleItems(signCalendar.value.rules))
const primaryButtonDisabled = computed(() => checkedToday.value || loading.value || submitting.value)
const primaryButtonText = computed(() => {
  if (loading.value) return '加载中'
  if (checkedToday.value) return '今日已签到'
  return `立即签到领取 ${dailyRewardText.value}`
})

const primaryButtonStyle = computed<Record<string, string>>(() => ({
  flex: '1',
  height: '88rpx',
  borderRadius: '44rpx',
  backgroundColor: checkedToday.value || loading.value ? '#f3f4f6' : '#000000',
  borderColor: checkedToday.value || loading.value ? '#f3f4f6' : '#000000'
}))

const primaryLabelStyle = computed<Record<string, string>>(() => ({
  letterSpacing: '0.08em',
  color: checkedToday.value || loading.value ? '#9ca3af' : '#ffffff'
}))

const loadSignData = async (silent = false) => {
  if (!silent) loading.value = true

  try {
    const [infoRes, calendarRes] = await Promise.all([getSignInfo(), getSignCalendar(yearMonth.value)])
    signInfo.value = infoRes.data || createEmptySignInfoModel()
    signCalendar.value = calendarRes.data || createEmptySignCalendarModel(yearMonth.value)
    void user.fetchUserInfo()
  } catch {
    toast('加载签到信息失败')
  } finally {
    if (!silent) loading.value = false
  }
}

const handleBack = () => {
  if (props.embed) {
    emit('close')
    return
  }

  navigateBackOrReLaunch(buildUrl('/pages/home/index', { tab: 'Account' }))
}

const handleCheckInClick = async () => {
  if (primaryButtonDisabled.value) return

  submitting.value = true
  try {
    const res = await checkInToday()
    const rewardText = res.data?.rewardText || dailyRewardText.value
    toastSuccess(rewardText ? `签到成功，${rewardText}` : '签到成功')
    await loadSignData(true)
    await user.fetchUserInfo()
    emit('changed')
  } catch {
    await loadSignData(true)
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  void loadSignData()
})
</script>

<style lang="scss" scoped>
.sign-in-view {
  height: var(--app-viewport-height);
  display: flex;
  flex-direction: column;
  background: $theme-gray-50;
  overflow: hidden;
}

.content {
  flex: 1;
  height: 100%;
  min-height: 0;
}

.content-inner {
  padding: 24rpx 32rpx;
  padding-bottom: calc(240rpx + var(--app-safe-bottom));
  box-sizing: border-box;
}

.summary-card,
.section-card {
  background: $app-surface;
  border: var(--app-border-card);
  border-radius: var(--app-radius-lg);
  box-shadow: var(--app-shadow-md);
}

.summary-card {
  padding: 40rpx;
  background: linear-gradient(135deg, #18181b 0%, #27272a 100%);
  color: #ffffff;
  overflow: hidden;
}

.summary-head {
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.summary-icon {
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(202, 138, 4, 0.12);
  border: 1rpx solid rgba(202, 138, 4, 0.28);
}

.summary-text {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.summary-label {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.58);
  letter-spacing: 0.08em;
}

.summary-points {
  font-size: 56rpx;
  line-height: 1;
  font-weight: 800;
  color: #ffffff;
  @include app-price-text;
}

.streak-row,
.milestone-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.streak-row {
  margin-top: 40rpx;
}

.streak-title {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.72);
}

.streak-value {
  font-size: 32rpx;
  font-weight: 800;
  color: #facc15;
}

.milestone-row {
  margin-top: 16rpx;
  padding: 18rpx 20rpx;
  border-radius: var(--app-radius-md);
  background: rgba(255, 255, 255, 0.08);
}

.milestone-text {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.66);
}

.milestone-reward {
  font-size: 22rpx;
  font-weight: 700;
  color: #facc15;
}

.week-track {
  position: relative;
  display: flex;
  justify-content: space-between;
  margin-top: 44rpx;
}

.week-line,
.week-line--active {
  position: absolute;
  left: 28rpx;
  right: 28rpx;
  top: 28rpx;
  height: 2rpx;
  background: rgba(255, 255, 255, 0.18);
}

.week-line--active {
  right: auto;
  background: #facc15;
  transition: width $app-motion-base ease;
}

.week-item {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.week-dot {
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #3f3f46;
  border: 1rpx solid rgba(255, 255, 255, 0.16);
}

.week-dot.is-checked {
  background: #111827;
  border-color: #facc15;
}

.week-reward {
  font-size: 18rpx;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.5);
}

.week-label {
  font-size: 18rpx;
  color: rgba(255, 255, 255, 0.52);
}

.section-card {
  margin-top: 24rpx;
  padding: 32rpx;
}

.section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 28rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 800;
  color: $theme-gray-900;
}

.section-sub {
  font-size: 22rpx;
  color: $theme-gray-400;
}

.weekday-grid,
.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
}

.weekday-grid {
  margin-bottom: 12rpx;
}

.weekday-label {
  text-align: center;
  font-size: 20rpx;
  color: $theme-gray-400;
}

.calendar-grid {
  gap: 10rpx;
}

.calendar-cell {
  aspect-ratio: 1;
  border-radius: var(--app-radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  background: $theme-gray-50;
  border: 1rpx solid transparent;
}

.calendar-cell.is-empty {
  background: transparent;
}

.calendar-cell.is-signed {
  background: #111827;
}

.calendar-cell.is-today {
  border-color: #ca8a04;
}

.calendar-cell.is-failed {
  background: #fef2f2;
  border-color: #fecaca;
}

.calendar-day {
  font-size: 22rpx;
  font-weight: 700;
  color: $theme-gray-600;
}

.calendar-cell.is-signed .calendar-day {
  color: #ffffff;
}

.calendar-cell.is-failed .calendar-day {
  color: #ef4444;
}

.rule-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.rule-item {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.rule-days {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  display: flex;
  align-items: baseline;
  justify-content: center;
  background: $theme-gray-50;
}

.rule-days-num {
  font-size: 28rpx;
  font-weight: 800;
  color: $theme-gray-900;
}

.rule-days-unit {
  font-size: 18rpx;
  color: $theme-gray-400;
}

.rule-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.rule-title {
  font-size: 26rpx;
  font-weight: 700;
  color: $theme-gray-800;
}

.rule-reward {
  font-size: 22rpx;
  color: #ca8a04;
}
</style>
