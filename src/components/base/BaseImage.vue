<template>
  <view class="base-image" :style="wrapperStyle">
    <image :src="src" :mode="mode" class="base-image__img" :style="innerImageStyle" />
    <slot />
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { toCssSize } from '@/utils/css'

type RadiusPreset = 'thumb' | 'card' | 'none'
type Shape = 'rounded' | 'circle'

const props = withDefaults(
  defineProps<{
    src?: string
    mode?: string
    radiusPreset?: RadiusPreset
    radius?: string | number
    shape?: Shape
    blendMode?: string
    filter?: string
    opacity?: string | number
  }>(),
  {
    src: '',
    mode: 'aspectFill',
    radiusPreset: 'thumb',
    radius: '',
    shape: 'rounded',
    blendMode: '',
    filter: '',
    opacity: ''
  }
)

const wrapperStyle = computed<Record<string, string>>(() => {
  const style: Record<string, string> = {}

  if (props.shape === 'circle') {
    style.borderRadius = '50%'
    return style
  }

  if (props.radius !== '') {
    style.borderRadius = toCssSize(props.radius)
    return style
  }

  if (props.radiusPreset === 'card') {
    style.borderRadius = 'var(--app-media-radius-card)'
    return style
  }

  if (props.radiusPreset === 'none') {
    style.borderRadius = '0'
    return style
  }

  style.borderRadius = 'var(--app-media-radius-thumb)'
  return style
})

const innerImageStyle = computed<Record<string, string>>(() => {
  const style: Record<string, string> = {}
  if (props.blendMode) style.mixBlendMode = props.blendMode
  if (props.filter) style.filter = props.filter
  if (props.opacity !== '') style.opacity = String(props.opacity)
  return style
})
</script>

<style lang="scss" scoped>
.base-image {
  position: relative;
  overflow: hidden;
  box-sizing: border-box;
}

.base-image__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}
</style>
