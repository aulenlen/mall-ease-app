<template>
  <view class="account-view">
    <view class="account-content">
      <BaseTopSpacer height="24rpx" :animated="false" />

      <view class="card-section">
        <view class="member-card">
          <view class="card-glow" />

          <view class="card-header">
            <view class="user-info">
              <BaseImage class="avatar" :src="userAvatar" mode="aspectFill" shape="circle" filter="grayscale(100%)" />
              <view class="user-text">
                <text class="user-name">{{ displayName }}</text>
                <text class="user-level">金卡会员</text>
              </view>
            </view>
            <view class="card-actions">
              <BasePressable
                class="sign-entry"
                :class="{ 'is-checked': signCheckedToday }"
                :pressed-scale="0.96"
                @click="handleSignClick"
              >
                <AppIcon name="calendar" :size="12" :color="signCheckedToday ? '#ca8a04' : '#ffffff'" />
                <text class="sign-entry-text">{{ signEntryText }}</text>
              </BasePressable>
              <view class="card-badge">
                <AppIcon name="star" :size="14" color="#ca8a04" :fill="true" />
              </view>
            </view>
          </view>

          <view class="card-footer">
            <view class="points-info">
              <text class="points-label">积分：{{ userPoints.toLocaleString() }}</text>
              <text class="points-label">成长值：{{ userGrowth.toLocaleString() }}</text>
            </view>
            <view class="progress-bar">
              <view class="progress-fill" :style="{ width: `${progressPercent}%` }" />
            </view>
          </view>
        </view>
      </view>

      <view class="order-section">
        <view class="order-grid">
          <BasePressable
            v-for="item in orderStatus"
            :key="item.id"
            class="order-item"
            :pressed-scale="0.96"
            @click="handleOrderClick(item.id)"
          >
            <view class="order-icon-wrap">
              <AppIcon :name="item.icon" :size="20" :stroke-width="1.5" color="#1f2937" />
            </view>
            <text class="order-label">{{ item.label }}</text>
          </BasePressable>
        </view>
      </view>

      <view class="menu-section">
        <BasePressable
          v-for="(item, idx) in menuItems"
          :key="item.id"
          class="menu-item"
          :class="{ 'is-last': idx === menuItems.length - 1 }"
          :pressed-scale="0.99"
          @click="handleMenuClick(item.id)"
        >
          <view class="menu-left">
            <view class="menu-icon">
              <AppIcon :name="item.icon" :size="16" :stroke-width="1.5" color="#9ca3af" />
            </view>
            <text class="menu-text">{{ item.label }}</text>
          </view>
          <view class="menu-right">
            <view v-if="item.badge" class="menu-badge">
              <text class="menu-badge-text">{{ item.badge }}</text>
            </view>
            <AppIcon name="chevron-right" :size="14" color="#d1d5db" />
          </view>
        </BasePressable>
      </view>

      <view class="logout-section">
        <BasePressable class="logout-btn" :pressed-scale="0.98" @click="handleLogout">
          <text class="logout-text">退出登录</text>
        </BasePressable>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import BaseImage from '@/components/base/BaseImage.vue'
import BasePressable from '@/components/base/BasePressable.vue'
import BaseTopSpacer from '@/components/base/BaseTopSpacer.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { quickEntryToOrderTab, type OrderTabKey } from '@/api/order.mapper'
import { getSignInfo } from '@/api/sign.api'
import { useUserStore } from '@/stores/user'
import { toast } from '@/utils/feedback'

const emit = defineEmits<{
  (e: 'open-orders', tab?: OrderTabKey): void
  (e: 'open-address'): void
  (e: 'open-sign'): void
}>()

const user = useUserStore()

const displayName = computed(() => user.nickname.value || '访客')
const userAvatar = computed(
  () => user.userInfo.value?.icon || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200'
)
const userPoints = computed(() => user.userInfo.value?.integration ?? 0)
const userGrowth = computed(() => user.userInfo.value?.growth ?? 0)
const progressPercent = computed(() => Math.min(100, Math.round((userGrowth.value / 2000) * 100)))
const signCheckedToday = ref(false)
const signLoading = ref(false)
const signEntryText = computed(() => {
  if (signLoading.value) return '加载中'
  return signCheckedToday.value ? '今日已签' : '签到有礼'
})

const orderStatus = [
  { id: 'unpaid', label: '待支付', icon: 'wallet' },
  { id: 'processing', label: '处理中', icon: 'package' },
  { id: 'shipped', label: '已发货', icon: 'truck' },
  { id: 'returns', label: '退换/售后', icon: 'rotate-ccw' }
]

const menuItems = [
  { id: 'orders', label: '我的订单', icon: 'package', badge: '' },
  { id: 'coupons', label: '优惠券', icon: 'ticket', badge: '新' },
  { id: 'address', label: '收货地址', icon: 'map-pin', badge: '' },
  { id: 'settings', label: '设置', icon: 'settings', badge: '' },
  { id: 'service', label: '客服', icon: 'headphones', badge: '' }
]

const handleOrderClick = (id: string) => {
  emit('open-orders', quickEntryToOrderTab(id))
}

const handleSignClick = () => {
  emit('open-sign')
}

const reloadSignEntry = async () => {
  signLoading.value = true
  try {
    const res = await getSignInfo()
    signCheckedToday.value = Boolean(res.data?.checkedToday)
  } catch {
    signCheckedToday.value = false
  } finally {
    signLoading.value = false
  }
}

const handleMenuClick = (id: string) => {
  if (id === 'orders') {
    emit('open-orders', 'all')
    return
  }

  if (id === 'address') {
    emit('open-address')
    return
  }

  toast('功能开发中')
}

const handleLogout = async () => {
  await user.logout()
  uni.reLaunch({ url: '/pages/home/index' })
}

defineExpose({ reloadSignEntry })

onMounted(() => {
  void reloadSignEntry()
})
</script>

<style lang="scss" scoped>
.account-view {
  width: 100%;
  height: 100%;
  background: $theme-gray-50;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  @include hide-scrollbar;
}

.account-content {
  min-height: calc(100% + 100rpx);
}

.card-section {
  background: $app-surface;
  padding: 32rpx 32rpx 48rpx;
}

.member-card {
  position: relative;
  width: 100%;
  height: 340rpx;
  padding: 40rpx;
  box-sizing: border-box;
  border-radius: var(--app-radius-lg);
  background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 50%, #1a1a1a 100%);
  border: 1rpx solid rgba(255, 255, 255, 0.1);
  box-shadow: var(--app-shadow-lg);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
}

.card-glow {
  position: absolute;
  top: -80rpx;
  right: -80rpx;
  width: 280rpx;
  height: 280rpx;
  background: rgba(202, 138, 4, 0.05);
  border-radius: 50%;
  filter: blur(60rpx);
  pointer-events: none;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  position: relative;
  z-index: 1;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.avatar {
  width: 88rpx;
  height: 88rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.1);
}

.user-text {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.user-name {
  font-family: $theme-font-serif;
  font-size: 36rpx;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: 0.04em;
}

.user-level {
  font-size: 20rpx;
  font-weight: 500;
  color: #ca8a04;
  letter-spacing: 0.12em;
}

.card-actions {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.sign-entry {
  height: 48rpx;
  padding: 0 18rpx;
  border-radius: var(--app-radius-pill);
  display: flex;
  align-items: center;
  gap: 8rpx;
  background: rgba(255, 255, 255, 0.14);
  border: 1rpx solid rgba(255, 255, 255, 0.2);
}

.sign-entry.is-checked {
  background: rgba(202, 138, 4, 0.12);
  border-color: rgba(202, 138, 4, 0.26);
}

.sign-entry-text {
  font-size: 20rpx;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: 0.04em;
}

.card-badge {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(202, 138, 4, 0.12);
}

.card-footer {
  position: relative;
  z-index: 1;
}

.points-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16rpx;
}

.points-label {
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.55);
  letter-spacing: 0.08em;
}

.progress-bar {
  width: 100%;
  height: 4rpx;
  background: rgba(255, 255, 255, 0.1);
  border-radius: var(--app-radius-hairline);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #a16207;
  border-radius: var(--app-radius-hairline);
  transition: width 0.3s ease;
}

.order-section {
  background: $app-surface;
  padding: 0 32rpx 40rpx;
}

.order-grid {
  display: flex;
  justify-content: space-between;
}

.order-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
  padding: 16rpx 24rpx;
}

.order-icon-wrap {
  width: 80rpx;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: $theme-gray-50;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.order-item.base-pressable--pressed .order-icon-wrap {
  background: #1a1a1a;
}

.order-item.base-pressable--pressed .order-icon-wrap :deep(svg) {
  color: #ffffff !important;
}

.order-label {
  font-size: 20rpx;
  font-weight: 500;
  color: $theme-gray-500;
  letter-spacing: 0.04em;
}

.menu-section {
  background: $app-surface;
  margin-top: 24rpx;
  padding: 0 48rpx;
}

.menu-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 40rpx 0;
  border-bottom: 1rpx solid $theme-gray-50;
  transition: background 0.2s ease;
}

.menu-item.is-last {
  border-bottom: none;
}

.menu-item.base-pressable--pressed {
  background: $theme-gray-50;
  margin: 0 -48rpx;
  padding: 40rpx 48rpx;
}

.menu-left {
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.menu-item.base-pressable--pressed .menu-icon :deep(svg) {
  color: #1a1a1a !important;
}

.menu-text {
  font-size: 24rpx;
  font-weight: 500;
  color: $theme-gray-600;
  letter-spacing: 0.04em;
  transition: color 0.2s ease;
}

.menu-item.base-pressable--pressed .menu-text {
  color: #1a1a1a;
}

.menu-right {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.menu-badge {
  padding: 4rpx 12rpx;
  background: #1a1a1a;
  border-radius: var(--app-radius-xxs);
}

.menu-badge-text {
  font-size: 18rpx;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: 0.04em;
}

.logout-section {
  padding: 64rpx 32rpx;
  padding-bottom: calc(120rpx + var(--app-tabbar-height) + var(--app-safe-bottom));
}

.logout-btn {
  width: 100%;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2rpx solid #1a1a1a;
  background: transparent;
  transition: all 0.2s ease;
}

.logout-btn.base-pressable--pressed {
  background: #1a1a1a;
}

.logout-text {
  font-size: 24rpx;
  font-weight: 700;
  color: #1a1a1a;
  letter-spacing: 0.12em;
  transition: color 0.2s ease;
}

.logout-btn.base-pressable--pressed .logout-text {
  color: #ffffff;
}
</style>
