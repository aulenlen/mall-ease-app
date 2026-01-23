<template>
  <view
    class="base-search-pill"
    :class="[`is-${tone}`, `is-${size}`]"
    hover-class="base-search-pill--pressed"
    :hover-start-time="0"
    :hover-stay-time="70"
    @click="emit('click')"
  >
    <AppIcon name="search" :size="iconSize" :color="iconColor" />
    <text class="base-search-pill__placeholder" :style="{ color: placeholderColor }">
      {{ placeholder }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'

type Tone = 'light' | 'dark'
type Size = 'sm' | 'md'

/**
 * BaseSearchPill
 *
 * 设计目标：
 * - 统一“搜索触发胶囊”的视觉与交互（DRY）
 * - 业务层只关心点击事件与文案，不关心实现细节（SRP / DIP）
 */

const props = withDefaults(
  defineProps<{
    placeholder?: string
    tone?: Tone
    size?: Size
  }>(),
  {
    placeholder: '搜索',
    tone: 'light',
    size: 'md'
  }
)

const emit = defineEmits<{
  (e: 'click'): void
}>()

const iconSize = computed(() => (props.size === 'sm' ? 16 : 18))

const iconColor = computed(() => {
  if (props.tone === 'dark') return 'rgba(255,255,255,0.9)'
  return '#9ca3af' // gray-400
})

const placeholderColor = computed(() => {
  if (props.tone === 'dark') return 'rgba(255,255,255,0.85)'
  return '#6b7280' // gray-500
})
</script>

<style lang="scss" scoped>
.base-search-pill {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  border-radius: 9999px;
  transition: background-color $app-motion-fast ease, transform $app-motion-fast ease;

  &.is-md {
    height: 36px;
  }

  &.is-sm {
    height: 32px;
  }

  &.is-light {
    /* 与搜索页保持一致：只用底色，不要边框 */
    background-color: var(--app-field-bg);
  }

  &.is-dark {
    background-color: rgba(255, 255, 255, 0.16);
  }

  &.base-search-pill--pressed {
    transform: scale(0.99);
  }

  &.is-light.base-search-pill--pressed {
    background-color: $theme-gray-100;
  }

  &.is-dark.base-search-pill--pressed {
    background-color: rgba(255, 255, 255, 0.22);
  }
}

.base-search-pill__placeholder {
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.base-search-pill.is-md .base-search-pill__placeholder {
  font-size: 13px;
}

.base-search-pill.is-sm .base-search-pill__placeholder {
  font-size: 12px;
}
</style>

