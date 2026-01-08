<template>
  <view class="iconify-icon">
    <image
      v-if="isUrl"
      :src="icon"
      mode="aspectFit"
      class="icon-image"
    />
    <Icon
      v-else
      :icon="iconName"
      :width="size"
      :height="size"
      :style="{ color }"
    />
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Icon } from '@iconify/vue';
import { isImageUrl } from '@/utils/preset-icons';

const props = defineProps({
  icon: {
    type: String,
    default: ''
  },
  size: {
    type: Number,
    default: 24
  },
  color: {
    type: String,
    default: 'currentColor'
  }
});

const isUrl = computed(() => isImageUrl(props.icon));

const iconName = computed(() => {
  return props.icon || 'ep:question-filled';
});
</script>

<style scoped>
.iconify-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.icon-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
</style>