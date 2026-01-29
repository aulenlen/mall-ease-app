<template>
  <view class="base-top-spacer" :class="{ 'is-no-animate': !animated }" :style="{ height: resolvedHeight }" />
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    height?: string
    animated?: boolean
  }>(),
  {
    height: 'var(--app-header-height)',
    animated: true
  }
)

const resolvedHeight = computed(() => {
  const v = String(props.height || '').trim()
  return v || '0px'
})
</script>

<style lang="scss" scoped>
.base-top-spacer {
  width: 100%;
  transition: height $app-motion-base ease;
}

.base-top-spacer.is-no-animate {
  transition: none;
}
</style>
