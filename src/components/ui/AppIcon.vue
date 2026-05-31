<template>
  <view 
    class="app-icon" 
    :style="{ width: size + 'px', height: size + 'px' }"
  >
    <image :src="svgDataUrl" mode="aspectFit" class="icon-img" />
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps({
  name: {
    type: String,
    required: true
  },
  size: {
    type: [Number, String],
    default: 24
  },
  color: {
    type: String, // Hex color
    default: '#000000'
  },
  fill: {
    type: Boolean,
    default: false
  },
  strokeWidth: {
    type: Number,
    default: 1.5
  }
});

// Simple SVG Path Dictionary (Lucide Style)
const ICONS: Record<string, string> = {
  'search': '<path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>',
  'home': '<path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline>',
  'layout-grid': '<rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect>',
  'shopping-bag': '<path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 01-8 0"></path>',
  'user': '<path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"></path><circle cx="12" cy="7" r="4"></circle>',
  'arrow-left': '<line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline>',
  'map-pin': '<path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 1 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>',
  'package': '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"></path><path d="m3.3 7 8.7 5 8.7-5"></path><path d="M12 22V12"></path>',
  'chevron-right': '<polyline points="9 18 15 12 9 6"></polyline>',
  'share': '<path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8"></path><polyline points="16 6 12 2 8 6"></polyline><line x1="12" y1="2" x2="12" y2="15"></line>',
  'calendar': '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line>',
  'gift': '<polyline points="20 12 20 22 4 22 4 12"></polyline><rect x="2" y="7" width="20" height="5"></rect><line x1="12" y1="22" x2="12" y2="7"></line><path d="M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7z"></path><path d="M12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z"></path>',
  'star': '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>',
  'shirt': '<path d="M20.38 3.46L16 2a4 4 0 01-8 0L3.62 3.46a2 2 0 00-1.34 2.23l.58 3.47a1 1 0 00.99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 002-2V10h2.15a1 1 0 00.99-.84l.58-3.47a2 2 0 00-1.34-2.23z"></path>',
  'heart': '<path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"></path>',
  'smartphone': '<rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line>',
  'coffee': '<path d="M18 8h1a4 4 0 010 8h-1"></path><path d="M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z"></path><line x1="6" y1="1" x2="6" y2="4"></line><line x1="10" y1="1" x2="10" y2="4"></line><line x1="14" y1="1" x2="14" y2="4"></line>',
  'briefcase': '<rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"></path>',
  'percent': '<line x1="19" y1="5" x2="5" y2="19"></line><circle cx="6.5" cy="6.5" r="2.5"></circle><circle cx="17.5" cy="17.5" r="2.5"></circle>',
  'footprints': '<path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 11 3.8 11 8c0 2.2-1.03 4.2-2 6v4.25c0 2.38 2.3 3.75 2.3 3.75"></path><path d="M20 16v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 2 13 3.8 13 8c0 2.2 1.03 4.2 2 6v4.25c0 2.38-2.3 3.75-2.3 3.75"></path>',
  'list': '<line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line>',
  'x': '<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>',
  'filter': '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>',
  'check': '<polyline points="20 6 9 17 4 12"></polyline>',
  'rotate-ccw': '<path d="M1 4v6h6"></path><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>',
  'chevron-down': '<polyline points="6 9 12 15 18 9"></polyline>',
  'trash-2': '<polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line>',
  'flame': '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path>',
  'plus': '<line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line>',
  'minus': '<line x1="5" y1="12" x2="19" y2="12"></line>',
  'wallet': '<path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1"></path><path d="M16 12h6v4h-6a2 2 0 0 1 0-4z"></path>',
  'truck': '<path d="M10 17h4V5H2v12h3"></path><path d="M14 8h5l3 3v6h-2"></path><path d="M17 17h1a2 2 0 0 0 2-2v-5h-6"></path><circle cx="5.5" cy="17.5" r="2.5"></circle><circle cx="17.5" cy="17.5" r="2.5"></circle>',
  'ticket': '<path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V7z"></path><line x1="12" y1="7" x2="12" y2="17"></line>',
  'settings': '<circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.8 1.8 0 0 0 .3 2l.1.1a2 2 0 0 1-1.4 3.4h-.2a2 2 0 0 1-1.7-1l-.1-.2a1.8 1.8 0 0 0-1.9-.8 1.8 1.8 0 0 0-1.4 1.4l-.1.2a2 2 0 0 1-3.8 0l-.1-.2a1.8 1.8 0 0 0-1.4-1.4 1.8 1.8 0 0 0-1.9.8l-.1.2a2 2 0 0 1-3.4-1.4v-.2a2 2 0 0 1 1-1.7l.1-.1a1.8 1.8 0 0 0 .8-1.9 1.8 1.8 0 0 0-1.4-1.4l-.2-.1a2 2 0 0 1 0-3.8l.2-.1a1.8 1.8 0 0 0 1.4-1.4 1.8 1.8 0 0 0-.8-1.9l-.1-.1A2 2 0 0 1 5 3.6h.2a2 2 0 0 1 1.7 1l.1.2a1.8 1.8 0 0 0 1.9.8 1.8 1.8 0 0 0 1.4-1.4l.1-.2a2 2 0 0 1 3.8 0l.1.2a1.8 1.8 0 0 0 1.4 1.4 1.8 1.8 0 0 0 1.9-.8l.1-.2a2 2 0 0 1 3.4 1.4v.2a2 2 0 0 1-1 1.7l-.1.1a1.8 1.8 0 0 0-.8 1.9 1.8 1.8 0 0 0 1.4 1.4l.2.1a2 2 0 0 1 0 3.8l-.2.1a1.8 1.8 0 0 0-1.4 1.4z"></path>',
  'headphones': '<path d="M3 18v-6a9 9 0 0 1 18 0v6"></path><path d="M21 19a2 2 0 0 1-2 2h-1v-8h1a2 2 0 0 1 2 2z"></path><path d="M3 19a2 2 0 0 0 2 2h1v-8H5a2 2 0 0 0-2 2z"></path>'
};

// Helper: Convert SVG string to Data URI
// Not using btoa to avoid environment issues in some mini-program runtimes, using pure URL encoding.
function svgToUrl(svg: string): string {
  const encoded = svg
    .replace(/</g, '%3C')
    .replace(/>/g, '%3E')
    .replace(/"/g, "'")
    .replace(/#/g, '%23');
  return `data:image/svg+xml;utf8,${encoded}`;
}

const svgDataUrl = computed(() => {
   const path = ICONS[props.name] || '';
   // CSS encoded SVG needs specific format. 
   // Note: For colors to work in 'background-image' or 'src' with utf8, # must be encoded as %23.
   // We handle this in svgToUrl.
   const fillColor = props.fill ? props.color : 'none'
   const svgStr = `<svg xmlns='http://www.w3.org/2000/svg' width='${props.size}' height='${props.size}' viewBox='0 0 24 24' fill='${fillColor}' stroke='${props.color}' stroke-width='${props.strokeWidth}' stroke-linecap='round' stroke-linejoin='round'>${path}</svg>`;
   return svgToUrl(svgStr);
});
</script>

<style scoped>
.app-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.icon-img {
  width: 100%;
  height: 100%;
}
</style>
