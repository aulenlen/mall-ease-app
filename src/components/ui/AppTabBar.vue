<template>
  <view v-if="visible" class="app-tabbar">
    <!-- 使用 uview-plus 的 up-tabbar 承担多端 TabBar 基础能力（安全区/点击态/事件模型） -->
    <up-tabbar
      :value="current"
      :fixed="true"
      :placeholder="false"
      :safe-area-inset-bottom="false"
      :z-index="zIndex"
      :active-color="activeColor"
      :inactive-color="inactiveColor"
      :custom-style="tabbarCustomStyle"
      @change="handleSwitch"
    >
      <up-tabbar-item
        v-for="tab in tabs"
        :key="tab.id"
        :name="tab.id"
        :badge="tab.id === 'Cart' ? cartCount : 0"
        :badge-style="badgeStyle"
      >
        <template #active-icon>
          <AppIcon :name="tab.icon" :size="26" :strokeWidth="2" :color="activeColor" />
        </template>
        <template #inactive-icon>
          <AppIcon :name="tab.icon" :size="26" :strokeWidth="1.5" :color="inactiveColor" />
        </template>
        <!-- 本项目 TabBar 仅展示图标，不展示文字 -->
        <template #text>
          <view class="tab-text-placeholder" />
        </template>
      </up-tabbar-item>
    </up-tabbar>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from './AppIcon.vue'
import { UI_Z_INDEX } from '@/utils/ui'

interface TabItem {
  id: string
  label: string
  icon: string
}

const props = withDefaults(
  defineProps<{
    current?: string
    cartCount?: number
    visible?: boolean
  }>(),
  {
    current: 'Home',
    cartCount: 0,
    visible: true
  }
)

const emit = defineEmits<{
  (e: 'change', id: string): void
}>()

const tabs: TabItem[] = [
  { id: 'Home', label: '首页', icon: 'home' },
  { id: 'Category', label: '分类', icon: 'layout-grid' },
  { id: 'Cart', label: '购物车', icon: 'shopping-bag' },
  { id: 'Account', label: '我的', icon: 'user' }
]

const activeColor = '#000000'
const inactiveColor = '#d1d5db'
const zIndex = UI_Z_INDEX.Chrome

const tabbarCustomStyle = computed<Record<string, string>>(() => ({
  height: 'var(--app-tabbar-height)',
  paddingBottom: 'var(--app-safe-bottom)',
  boxSizing: 'border-box',
  backgroundColor: 'rgba(255,255,255,0.95)',
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
  borderTop: '1px solid rgba(0,0,0,0.05)'
}))

const badgeStyle = computed<Record<string, string>>(() => ({
  backgroundColor: '#ef4444',
  color: '#ffffff',
  minWidth: '16px',
  height: '16px',
  borderRadius: '8px',
  border: '2px solid #ffffff',
  fontSize: '9px',
  lineHeight: '16px',
  textAlign: 'center'
}))

const handleSwitch = (id: string | number) => {
  emit('change', String(id))
}
</script>

<style lang="scss" scoped>
.tab-text-placeholder {
  height: 0;
  overflow: hidden;
}

/* 覆写 uview-plus 默认 TabBar 高度（默认 50px），与项目变量保持一致 */
::v-deep(.u-tabbar__content__item-wrapper) {
  height: var(--app-tabbar-row-height);
}

/* 默认的 icon 容器宽度 150rpx 偏大，这里收紧，避免点击区域“看起来很松散” */
::v-deep(.u-tabbar-item__icon) {
  width: auto;
}
</style>
