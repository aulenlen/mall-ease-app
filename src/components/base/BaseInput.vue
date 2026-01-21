<template>
  <up-input
    v-model="innerValue"
    :type="type"
    :placeholder="placeholder"
    :focus="focus"
    :confirmType="confirmType"
    :disabled="disabled"
    :clearable="clearable"
    :inputAlign="inputAlign"
    :fontSize="fontSize"
    :color="color"
    :maxlength="maxlength"
    border="none"
    shape="square"
    :customStyle="customStyle"
    @confirm="handleConfirm"
    @clear="handleClear"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'

type InputAlign = 'left' | 'center' | 'right'
type InputType = 'text' | 'number' | 'idcard' | 'digit' | 'password'
type ConfirmType = 'done' | 'search' | 'send' | 'next' | 'go'

/**
 * BaseInput
 *
 * 设计目标：
 * - 统一输入框实现与兼容性细节（DIP / DRY）
 * - 只暴露当前项目需要的最小参数集合（KISS / YAGNI / ISP）
 *
 * 说明：
 * - 内部使用 uview-plus 的 up-input，默认不带边框（border="none"），更贴合当前项目的“简洁胶囊/卡片”风格
 */

const props = withDefaults(
  defineProps<{
    modelValue?: string | number
    type?: InputType
    placeholder?: string
    focus?: boolean
    confirmType?: ConfirmType
    disabled?: boolean
    clearable?: boolean
    inputAlign?: InputAlign
    fontSize?: string | number
    color?: string
    maxlength?: string | number
    customStyle?: Record<string, string>
  }>(),
  {
    modelValue: '',
    type: 'text',
    placeholder: '',
    focus: false,
    confirmType: 'done',
    disabled: false,
    clearable: false,
    inputAlign: 'left',
    fontSize: '28rpx',
    color: '#1a1a1a',
    maxlength: -1,
    customStyle: () => ({})
  }
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number): void
  (e: 'confirm', value: string | number): void
  (e: 'clear'): void
}>()

const innerValue = computed({
  get: () => (props.modelValue ?? '') as string | number,
  set: (value) => emit('update:modelValue', value)
})

const handleConfirm = (value: string | number) => {
  emit('confirm', value)
}

const handleClear = () => {
  emit('clear')
}
</script>
