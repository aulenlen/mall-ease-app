<template>
  <view class="register-page">
    <view class="register-container">
      <view class="custom-nav">
        <BaseIconButton
          size="72rpx"
          radius="var(--app-radius-pill)"
          bg-color="transparent"
          active-bg-color="var(--app-press-bg-strong)"
          :pressed-scale="0.96"
          @click="handleBack"
        >
          <AppIcon name="arrow-left" :size="18" color="#111827" />
        </BaseIconButton>
      </view>

      <view class="content">
        <view class="brand">
          <text class="brand-title font-serif">EASE</text>
          <text class="brand-subtitle">CREATE YOUR ACCOUNT</text>
        </view>

        <view class="form">
          <view class="field">
            <BaseInput
              class="field-input"
              v-model="username"
              placeholder="用户名（4-20位字母数字下划线）"
              :customStyle="inputCustomStyle"
            />
          </view>

          <view class="field">
            <BaseInput
              class="field-input"
              v-model="phone"
              type="number"
              :maxlength="11"
              placeholder="手机号（选填）"
              :customStyle="inputCustomStyle"
            />
          </view>

          <view class="field">
            <BaseInput
              class="field-input"
              v-model="nickname"
              placeholder="昵称（选填）"
              :customStyle="inputCustomStyle"
            />
          </view>

          <view class="field field--row">
            <BaseInput
              class="field-input"
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="密码（6-20位）"
              :customStyle="inputCustomStyle"
            />
            <BasePressable class="toggle-btn" :pressed-scale="0.98" @click="showPassword = !showPassword">
              <text class="toggle-btn-text">{{ showPassword ? '隐藏' : '显示' }}</text>
            </BasePressable>
          </view>

          <view class="field field--row">
            <BaseInput
              class="field-input"
              v-model="confirmPassword"
              :type="showConfirmPassword ? 'text' : 'password'"
              placeholder="确认密码"
              :customStyle="inputCustomStyle"
            />
            <BasePressable class="toggle-btn" :pressed-scale="0.98" @click="showConfirmPassword = !showConfirmPassword">
              <text class="toggle-btn-text">{{ showConfirmPassword ? '隐藏' : '显示' }}</text>
            </BasePressable>
          </view>

          <BaseButton
            class="submit"
            :loading="submitting"
            :custom-style="{ borderRadius: '4rpx', height: '88rpx' }"
            :label-style="{ letterSpacing: '0.22em', textTransform: 'uppercase' }"
            @click="submit"
          >
            注册
          </BaseButton>

          <view class="footer">
            <text class="footer-text">已有账号？</text>
            <BasePressable class="footer-link" :pressed-scale="0.98" @click="goToLogin">
              <text class="footer-link-text">立即登录</text>
            </BasePressable>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseIconButton from '@/components/base/BaseIconButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import BasePressable from '@/components/base/BasePressable.vue'
import { toast, toastSuccess } from '@/utils/feedback'
import { useUserStore } from '@/stores/user'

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
  toLogin: []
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

const username = ref('')
const phone = ref('')
const nickname = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const submitting = ref(false)

const inputCustomStyle = computed<Record<string, string>>(() => ({
  backgroundColor: 'transparent',
  padding: '0',
  fontSize: '28rpx',
  height: '56rpx'
}))

const submit = async () => {
  if (submitting.value) return

  // 表单验证
  const usernameVal = username.value.trim()
  if (!usernameVal) {
    toast('请输入用户名')
    return
  }
  if (!/^[a-zA-Z0-9_]{4,20}$/.test(usernameVal)) {
    toast('用户名需为4-20位字母数字下划线')
    return
  }

  if (!password.value) {
    toast('请输入密码')
    return
  }
  if (password.value.length < 6 || password.value.length > 20) {
    toast('密码需为6-20位')
    return
  }

  if (password.value !== confirmPassword.value) {
    toast('两次密码输入不一致')
    return
  }

  if (phone.value && !/^1[3-9]\d{9}$/.test(phone.value)) {
    toast('手机号格式不正确')
    return
  }

  submitting.value = true
  try {
    const result = await user.register({
      username: usernameVal,
      password: password.value,
      confirmPassword: confirmPassword.value,
      phone: phone.value || undefined,
      nickname: nickname.value.trim() || undefined
    })

    if (result.success) {
      toastSuccess('注册成功')
      const target = String(redirect.value || '/pages/home/index').trim() || '/pages/home/index'
      if (props.embed) emit('success', target)
      else uni.reLaunch({ url: target })
    } else {
      toast(result.message || '注册失败')
    }
  } catch (err: any) {
    toast(err?.message || '注册失败')
  } finally {
    submitting.value = false
  }
}

const goToLogin = () => {
  if (props.embed) {
    emit('toLogin')
    return
  }
  const qs = redirect.value ? `?redirect=${encodeURIComponent(redirect.value)}` : ''
  uni.redirectTo({ url: `/pages/login/index${qs}` })
}

const handleBack = () => {
  if (props.embed) {
    emit('toLogin')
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
</script>

<style scoped lang="scss">
.register-page {
  height: var(--app-viewport-height);
  background: $app-surface;
  overflow: hidden;
  overscroll-behavior: none;
}

.register-container {
  height: var(--app-viewport-height);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.custom-nav {
  padding-top: var(--app-safe-top);
  padding-left: 24rpx;
  padding-right: 24rpx;
  height: calc(var(--app-safe-top) + 88rpx);
  display: flex;
  align-items: center;
}

.content {
  flex: 1;
  min-height: 0;
  padding: 0 32rpx;
  padding-bottom: calc(var(--app-safe-bottom) + 40rpx);
  overflow-y: auto;
  box-sizing: border-box;
}

.brand {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40rpx 0 48rpx;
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

.form {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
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

.toggle-btn {
  flex-shrink: 0;
}

.toggle-btn-text {
  font-size: 22rpx;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: #111827;
}

.submit {
  margin-top: 20rpx;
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
</style>
