<template>
  <z-paging
    ref="pagingRef"
    v-model="list"
    v-bind="mergedAttrs"
  >
    <template v-if="shouldRenderTopSlot" #top>
      <BaseTopSpacer v-if="hasTopSpacer" :height="normalizedTopOffset" :animated="topOffsetAnimated" />
      <slot name="top" />
    </template>

    <slot />
  </z-paging>
</template>

<script setup lang="ts">
import { computed, ref, useAttrs, useSlots } from 'vue'
import BaseTopSpacer from '@/components/base/BaseTopSpacer.vue'
import { useSwipeVerticalScrollEnabled } from '@/utils/swipeGesture'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    topOffset?: string
    topOffsetAnimated?: boolean
    hideEmptyView?: boolean
  }>(),
  {
    topOffset: '0px',
    topOffsetAnimated: true,
    hideEmptyView: false
  }
)

const attrs = useAttrs()
const slots = useSlots()
const verticalScrollEnabled = useSwipeVerticalScrollEnabled()

const list = defineModel<any[]>({ default: () => [] })

const mergedAttrs = computed<Record<string, any>>(() => {
  const base: Record<string, any> = { ...(attrs as any) }
  const scrollable = base.scrollable ?? base['scrollable']
  const refresherEnabled = base.refresherEnabled ?? base['refresher-enabled']

  base.scrollable = verticalScrollEnabled.value && scrollable !== false && scrollable !== 'false'
  base.refresherEnabled = verticalScrollEnabled.value && refresherEnabled !== false && refresherEnabled !== 'false'
  delete base['refresher-enabled']

  if (!props.hideEmptyView) return base

  const existing = base.emptyViewSuperStyle ?? base['empty-view-super-style']
  const existingStyle = existing && typeof existing === 'object' ? existing : {}

  base.emptyViewSuperStyle = { ...existingStyle, display: 'none' }
  delete base['empty-view-super-style']

  return base
})

const normalizedTopOffset = computed(() => String(props.topOffset || '').trim() || '0px')

const hasTopSpacer = computed(() => {
  const v = normalizedTopOffset.value
  return v !== '0' && v !== '0px' && v !== '0rpx'
})

const shouldRenderTopSlot = computed(() => hasTopSpacer.value || !!slots.top)

const pagingRef = ref<any>(null)

const complete = (...args: any[]) => pagingRef.value?.complete?.(...args)
const completeByTotal = (...args: any[]) => pagingRef.value?.completeByTotal?.(...args)
const completeByError = (...args: any[]) => pagingRef.value?.completeByError?.(...args)
const reload = (...args: any[]) => pagingRef.value?.reload?.(...args)

defineExpose({
  pagingRef,
  complete,
  completeByTotal,
  completeByError,
  reload
})
</script>
