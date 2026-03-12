<template>
  <BaseSheet
    :open="open"
    title=""
    :max-height-ratio="0.48"
    placement="bottom"
    :show-close="false"
    :close-on-mask="true"
    @update:open="handleOpenChange"
  >
    <template #header>
      <view class="sheet-header">
        <text class="sheet-title">取消订单</text>
      </view>
    </template>

    <view class="sheet-body">
      <view class="notice">
        <text class="notice-title">温馨提示</text>
        <text class="notice-text">确认取消这个订单吗？</text>
      </view>

      <BasePressable class="restore-row" :pressed-scale="0.99" @click="restoreCart = !restoreCart">
        <view class="restore-copy">
          <text class="restore-label">提交后，将本单商品放回购物车中</text>
        </view>
        <view class="switch-track" :class="{ active: restoreCart }">
          <view class="switch-thumb" />
        </view>
      </BasePressable>
    </view>

    <template #footer>
      <view class="sheet-footer">
        <BaseButton
          variant="primary"
          :loading="loading"
          :disabled="loading"
          :custom-style="{ width: '100%', height: '88rpx', borderRadius: '44rpx' }"
          :label-style="{ fontSize: '24rpx', letterSpacing: '0.08em' }"
          @click="emit('submit', { restoreCart })"
        >
          提交
        </BaseButton>
      </view>
    </template>
  </BaseSheet>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BasePressable from '@/components/base/BasePressable.vue'
import BaseSheet from '@/components/base/BaseSheet.vue'

const props = withDefaults(
  defineProps<{
    open: boolean
    loading?: boolean
  }>(),
  {
    loading: false
  }
)

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submit', payload: { restoreCart: boolean }): void
}>()

const restoreCart = ref(true)

watch(
  () => props.open,
  (next) => {
    if (next) {
      restoreCart.value = true
    }
  }
)

const handleOpenChange = (next: boolean) => {
  if (!next) emit('close')
}
</script>

<style lang="scss" scoped>
.sheet-header {
  display: flex;
  align-items: center;
  justify-content: flex-start;
}

.sheet-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #111827;
}

.sheet-body {
  padding: 0 24rpx 0 0;
}

.notice {
  padding: 28rpx;
  border-radius: 24rpx;
  background: #f3f4f6;
}

.notice-title {
  display: block;
  font-size: 24rpx;
  font-weight: 600;
  color: #374151;
}

.notice-text {
  display: block;
  margin-top: 12rpx;
  font-size: 24rpx;
  line-height: 1.6;
  color: #6b7280;
}

.restore-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 28rpx 36rpx 0 0;
  box-sizing: border-box;
}

.restore-copy {
  flex: 1;
  min-width: 0;
  max-width: calc(100% - 132rpx);
  padding-right: 12rpx;
}

.restore-label {
  font-size: 26rpx;
  line-height: 1.5;
  color: #111827;
}

.switch-track {
  position: relative;
  margin-left: auto;
  flex-shrink: 0;
  width: 80rpx;
  height: 50rpx;
  padding: 4rpx;
  margin-right: 12rpx;
  border-radius: 999rpx;
  background: #d1d5db;
  overflow: hidden;
  box-sizing: border-box;
  transition: background-color 0.2s ease;
}

.switch-track.active {
  background: #111827;
}

.switch-thumb {
  width: 42rpx;
  height: 42rpx;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 6rpx 18rpx rgba(17, 24, 39, 0.16);
  transition: transform 0.2s ease;
}

.switch-track.active .switch-thumb {
  transform: translateX(30rpx);
}

.sheet-footer {
  padding-top: 12rpx;
}

:deep(.base-sheet__footer) {
  border-top: none;
  padding-top: 0;
}

:deep(.base-sheet__panel.has-footer .base-sheet__content) {
  padding-bottom: 24rpx;
}
</style>
