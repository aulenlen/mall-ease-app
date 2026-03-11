<template>
  <view
    class="login-page"
    :class="{ 'is-gesture-tracking': isEdgeTracking }"
    :style="pageStyle"
    @touchstart="edgeSwipe.onTouchStart"
    @touchmove="edgeSwipe.onTouchMove"
    @touchend="edgeSwipe.onTouchEnd"
    @touchcancel="edgeSwipe.onTouchEnd"
  >
    <view class="login-container">
      <BaseNavBar :border="false" @back="handleBack" />

      <view class="content">
        <view class="brand">
          <text class="brand-title font-serif">EASE</text>
          <text class="brand-subtitle">MINIMALIST LIFESTYLE</text>
        </view>

        <view class="tabs">
          <BasePressable class="tab" :class="{ active: mode === 'sms' }" radius="0" @click="mode = 'sms'">
            <text class="tab-text">验证码登录</text>
          </BasePressable>
          <BasePressable class="tab" :class="{ active: mode === 'password' }" radius="0" @click="mode = 'password'">
            <text class="tab-text">密码登录</text>
          </BasePressable>
        </view>

        <view class="form">
          <template v-if="mode === 'sms'">
            <view class="field">
              <BaseInput
                class="field-input"
                v-model="mobile"
                type="number"
                :maxlength="11"
                placeholder="请输入手机号"
                :customStyle="inputCustomStyle"
              />
            </view>
            <view class="field field--row">
              <BaseInput
                class="field-input"
                v-model="code"
                type="number"
                :maxlength="6"
                placeholder="请输入验证码"
                :customStyle="inputCustomStyle"
              />
              <BasePressable class="code-btn" :disabled="countdown > 0" :pressed-scale="0.98" @click="sendCode">
                <text class="code-btn-text" :class="{ disabled: countdown > 0 }">
                  {{ countdown > 0 ? `${countdown}s` : '发送验证码' }}
                </text>
              </BasePressable>
            </view>
          </template>

          <template v-else>
            <view class="field">
              <BaseInput
                class="field-input"
                v-model="account"
                placeholder="请输入账号/手机号"
                :customStyle="inputCustomStyle"
              />
            </view>
            <view class="field field--row">
              <BaseInput
                class="field-input"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="请输入密码"
                :customStyle="inputCustomStyle"
              />
              <BasePressable class="code-btn" :pressed-scale="0.98" @click="showPassword = !showPassword">
                <text class="code-btn-text">{{ showPassword ? '隐藏' : '显示' }}</text>
              </BasePressable>
            </view>
          </template>

          <BaseButton
            class="submit"
            :loading="submitting"
            :custom-style="{ borderRadius: '4rpx', height: '88rpx' }"
            :label-style="{ letterSpacing: '0.22em', textTransform: 'uppercase' }"
            @click="submit"
          >
            登录
          </BaseButton>

          <text class="hint">登录后将返回原页面</text>

          <view class="footer">
            <text class="footer-text">还没有账号？</text>
            <BasePressable class="footer-link" :pressed-scale="0.98" @click="goToRegister">
              <text class="footer-link-text">立即注册</text>
            </BasePressable>
          </view>
        </view>
      </view>
    </view>
    <view
      v-if="isEdgeTracking"
      class="swipe-mask"
      @touchstart.stop.prevent
      @touchmove.stop.prevent
      @touchend.stop.prevent
      @touchcancel.stop.prevent
    />
  </view>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseNavBar from '@/components/base/BaseNavBar.vue'
import BasePressable from '@/components/base/BasePressable.vue'
import { toast, toastSuccess } from '@/utils/feedback'
import { useUserStore } from '@/stores/user'
import { createEdgeSwipeClose } from '@/utils/edgeSwipeClose'

const props = withDefaults(
  defineProps<{
    embed?: boolean
    redirect?: string
  }>(),
  {
    embed: false,
    redirect: undefined
  }
)

const emit = defineEmits<{
  close: []
  toRegister: []
  success: [target: string]
}>()

const user = useUserStore()

const redirect = ref('/pages/home/index')

onLoad((query) => {
  if (props.redirect) return
  const raw = String((query as any)?.redirect ?? '').trim()
  if (!raw) return
  try {
    redirect.value = decodeURIComponent(raw)
  } catch {
    redirect.value = raw
  }
})

watch(
  () => props.redirect,
  (value) => {
    if (typeof value !== 'string') return
    const v = value.trim()
    if (v) redirect.value = v
  },
  { immediate: true }
)

const mode = ref<'sms' | 'password'>('password')
const mobile = ref('')
const code = ref('')
const account = ref('')
const password = ref('')
const showPassword = ref(false)
const submitting = ref(false)
const dragOffsetX = ref(0)
const isEdgeTracking = ref(false)
const isEdgeSwiping = ref(false)

const isDev = Boolean(import.meta.env.DEV)

const inputCustomStyle = computed<Record<string, string>>(() => ({
  backgroundColor: 'transparent',
  padding: '0',
  fontSize: '28rpx',
  height: '56rpx'
}))

const getWindowWidthPx = () => {
  try {
    return Number(uni.getSystemInfoSync().windowWidth) || 375
  } catch {
    return 375
  }
}

const edgeSwipe = createEdgeSwipeClose({
  enabled: () => true,
  getWidthPx: () => getWindowWidthPx(),
  onTrackingChange: (tracking) => {
    isEdgeTracking.value = tracking
    if (!tracking) dragOffsetX.value = 0
  },
  onDrag: (dx) => {
    isEdgeSwiping.value = dx > 0
    dragOffsetX.value = dx
  },
  onClose: () => handleBack()
})

const pageStyle = computed<Record<string, string>>(() => {
  if (!isEdgeSwiping.value) return {} as Record<string, string>
  return {
    transform: `translateX(${dragOffsetX.value}px)`,
    transition: 'none',
    touchAction: 'none'
  }
})

const countdown = ref(0)
let timer: number | null = null

const startCountdown = (seconds: number) => {
  countdown.value = Math.max(0, Math.floor(seconds))
  if (timer) {
    clearInterval(timer)
    timer = null
  }

  timer = setInterval(() => {
    countdown.value = Math.max(0, countdown.value - 1)
    if (countdown.value <= 0 && timer) {
      clearInterval(timer)
      timer = null
    }
  }, 1000) as unknown as number
}

const sendCode = () => {
  if (countdown.value > 0) return
  toastSuccess('验证码已发送')
  startCountdown(60)
}

const normalizeTarget = (raw: string) => {
  let target = String(raw || '').trim()
  if (!target) target = '/pages/home/index'

  if (/^https?:\/\//i.test(target)) {
    return '/pages/home/index'
  }

  if (!target.startsWith('/')) {
    target = `/${target}`
  }

  if (target.startsWith('/pages/login/index')) {
    return '/pages/home/index'
  }

  return target
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

const runNav = (type: 'reLaunch' | 'redirectTo', url: string) =>
  new Promise<boolean>((resolve) => {
    const done = (ok: boolean) => resolve(ok)
    if (type === 'reLaunch') {
      uni.reLaunch({ url, success: () => done(true), fail: () => done(false) })
      return
    }
    uni.redirectTo({ url, success: () => done(true), fail: () => done(false) })
  })

const forceNavigateAfterLogin = async (rawTarget: string) => {
  const target = normalizeTarget(rawTarget)
  await wait(120)

  const ok1 = await runNav('reLaunch', target)
  if (ok1) return

  const ok2 = await runNav('redirectTo', target)
  if (ok2) return

  const ok3 = await runNav('reLaunch', '/pages/home/index')
  if (ok3) return

  // H5 最后兜底
  if (typeof window !== 'undefined') {
    const hash = target.startsWith('/') ? `#${target}` : target
    window.location.replace(hash)
  }
}

const submit = async () => {
  if (submitting.value) return

  if (mode.value === 'sms') {
    toast('验证码登录暂未接入，请使用密码登录')
    return
  }

  // 表单验证
  if (!account.value.trim()) {
    toast('请输入账号')
    return
  }
  if (!password.value) {
    toast('请输入密码')
    return
  }

  submitting.value = true
  try {
    const result = await user.login({
      username: mode.value === 'password' ? account.value.trim() : mobile.value.trim(),
      password: mode.value === 'password' ? password.value : code.value.trim()
    })

    if (result.success) {
      toastSuccess('登录成功')
      const target = normalizeTarget(redirect.value)

      if (props.embed) {
        emit('success', target)
        // 事件链丢失时兜底；正常情况下父层会处理跳转
        setTimeout(() => {
          forceNavigateAfterLogin(target)
        }, 36)
      } else {
        await forceNavigateAfterLogin(target)
      }
    } else {
      toast(result.message || '登录失败')
    }
  } catch (err: any) {
    toast(err?.message || '登录失败')
  } finally {
    submitting.value = false
  }
}

const handleBack = () => {
  isEdgeTracking.value = false
  isEdgeSwiping.value = false
  dragOffsetX.value = 0

  if (props.embed) {
    emit('close')
    return
  }
  try {
    const pages = getCurrentPages?.() as any[]
    if (Array.isArray(pages) && pages.length > 1) {
      uni.navigateBack()
      return
    }
  } catch {
    // ignore
  }
  uni.reLaunch({ url: '/pages/home/index' })
}

const goToRegister = () => {
  if (props.embed) {
    emit('toRegister')
    return
  }
  const qs = redirect.value ? `?redirect=${encodeURIComponent(redirect.value)}` : ''
  uni.redirectTo({ url: `/pages/register/index${qs}` })
}

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
})
</script>

<style scoped lang="scss">
.login-page {
  height: var(--app-viewport-height);
  position: relative;
  background: $app-surface;
  overflow: hidden;
  overscroll-behavior: none;

  &.is-gesture-tracking {
    @include app-swipe-scroll-lock;
  }
}

.login-container {
  height: var(--app-viewport-height);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.content {
  flex: 1;
  min-height: 0;
  padding: 0 32rpx;
  padding-bottom: calc(var(--app-safe-bottom) + 40rpx);
  overflow: hidden;
  box-sizing: border-box;
}

.brand {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 56rpx 0 64rpx;
}

.brand-title {
  font-size: 76rpx;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: #111827;
}

.brand-subtitle {
  margin-top: 10rpx;
  font-size: 18rpx;
  letter-spacing: 0.28em;
  color: #9ca3af;
  text-transform: uppercase;
}

.tabs {
  display: flex;
  justify-content: center;
  gap: 48rpx;
  margin-bottom: 56rpx;
}

.tab {
  padding: 16rpx 0;
  position: relative;
}

.tab-text {
  font-size: 26rpx;
  font-weight: 600;
  color: #9ca3af;
}

.tab.active .tab-text {
  color: #111827;
  font-weight: 700;
}

.tab.active::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 4rpx;
  background: #111827;
  border-radius: var(--app-radius-hairline);
}

.form {
  display: flex;
  flex-direction: column;
  gap: 28rpx;
}

.field {
  padding: 18rpx 0;
  border-bottom: 1rpx solid #e5e7eb;
}

.field--row {
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.field-input {
  flex: 1;
  min-width: 0;
}

.code-btn {
  flex-shrink: 0;
}

.code-btn-text {
  font-size: 22rpx;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: #111827;
}

.code-btn-text.disabled {
  color: #9ca3af;
}

.submit {
  margin-top: 20rpx;
}

.hint {
  margin-top: 18rpx;
  display: block;
  text-align: center;
  font-size: 20rpx;
  color: $app-text-muted;
}

.footer {
  margin-top: 32rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8rpx;
}

.footer-text {
  font-size: 24rpx;
  color: #9ca3af;
}

.footer-link-text {
  font-size: 24rpx;
  font-weight: 600;
  color: #111827;
}

.swipe-mask {
  position: absolute;
  inset: 0;
  z-index: 9999;
  background: transparent;
}
</style>
