<template>
  <up-button
    :type="upType"
    :plain="upPlain"
    :shape="upShape"
    :disabled="disabled"
    :loading="loading"
    :hairline="false"
    :throttleTime="0"
    :color="upColor"
    :customStyle="btnCustomStyle"
    @click="handleClick"
  >
    <text
      class="base-button__label"
      :class="[`is-${size}`, `is-${variant}`]"
      :style="labelStyle"
    >
      <slot>{{ label }}</slot>
    </text>
  </up-button>
</template>

<script setup lang="ts">
import { computed } from 'vue'

type ButtonVariant = 'primary' | 'secondary' | 'danger'
type ButtonSize = 'sm' | 'md'

// BaseButton（按钮）

const props = withDefaults(
  defineProps<{
    label?: string
    variant?: ButtonVariant
    size?: ButtonSize
    disabled?: boolean
    loading?: boolean
    customStyle?: Record<string, string>
    labelStyle?: Record<string, string>
  }>(),
  {
    label: '',
    variant: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
    customStyle: () => ({}),
    labelStyle: () => ({})
  }
)

const emit = defineEmits<{
  (e: 'click', event: any): void
}>()

const variant = computed(() => props.variant)
const size = computed(() => props.size)
const labelStyle = computed(() => props.labelStyle ?? {})

const upType = computed<'info' | 'primary' | 'error'>(() => {
  if (variant.value === 'danger') return 'error'
  // primary / secondary 都走 info/primary 的基础交互态即可，具体视觉由 color/customStyle 控制
  return variant.value === 'secondary' ? 'info' : 'primary'
})

const upPlain = computed(() => false)
const upShape = computed(() => 'circle' as const)

const upColor = computed(() => {
  // secondary 使用 customStyle 自己控制底色/边框，避免 uview-plus 的 color 同步改掉 borderColor 导致描边“不明显”
  if (variant.value === 'secondary') return ''
  if (variant.value === 'danger') return '#ef4444'
  return ''
})

const btnCustomStyle = computed<Record<string, string>>(() => {
  const base: Record<string, string> = {
    padding: '0',
    height: size.value === 'sm' ? '76rpx' : '88rpx',
    borderRadius: size.value === 'sm' ? '38rpx' : '44rpx',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  }

  if (variant.value === 'secondary') {
    // 次要按钮：用于“重置/取消”等场景，需要在白底上也有清晰轮廓
    base.backgroundColor = '#ffffff'
    base.borderStyle = 'solid'
    base.borderWidth = '1px'
    base.borderColor = '#111827'
    return { ...base, ...(props.customStyle ?? {}) }
  }

  if (variant.value === 'danger') {
    base.borderColor = '#ef4444'
    return { ...base, ...(props.customStyle ?? {}) }
  }

  // primary
  base.borderColor = '#000000'
  base.backgroundColor = '#000000'
  return { ...base, ...(props.customStyle ?? {}) }
})

const handleClick = (event: any) => {
  if (props.disabled || props.loading) return
  emit('click', event)
}
</script>

<style lang="scss" scoped>
.base-button__label {
  font-weight: 700;
  letter-spacing: 0.02em;
}

.base-button__label.is-md {
  font-size: 28rpx;
}

.base-button__label.is-sm {
  font-size: 26rpx;
}

.base-button__label.is-primary {
  color: #ffffff;
}

.base-button__label.is-secondary {
  color: $theme-gray-900;
}

.base-button__label.is-danger {
  color: #ffffff;
}
</style>
