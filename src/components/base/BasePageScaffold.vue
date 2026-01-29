<template>
  <view class="base-page-scaffold">
    <slot name="header" />

    <view
      class="base-page-scaffold__content"
      :class="{ 'is-no-animate': !animateOffset }"
      :style="contentStyle"
    >
      <slot />
    </view>

    <slot name="footer" />
    <slot name="overlay" />
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    topOffset?: string
    bottomOffset?: string
    animateOffset?: boolean
  }>(),
  {
    topOffset: '0px',
    bottomOffset: '0px',
    animateOffset: true
  }
)

const normalizeOffset = (value: string | undefined) => {
  const v = String(value ?? '').trim()
  return v || '0px'
}

const contentStyle = computed(() => ({
  marginTop: normalizeOffset(props.topOffset),
  paddingBottom: normalizeOffset(props.bottomOffset)
}))
</script>

<style lang="scss" scoped>
.base-page-scaffold {
  width: 100%;
  height: var(--app-viewport-height);
  display: flex;
  flex-direction: column;
  background-color: $app-surface;
  position: relative;
  overflow: hidden;
}

.base-page-scaffold__content {
  flex: 1;
  width: 100%;
  height: 100%;
  position: relative;
  box-sizing: border-box;
  transition: margin-top $app-motion-base ease;
}

.base-page-scaffold__content.is-no-animate {
  transition: none;
}
</style>
