#!/usr/bin/env node

const fs = require('fs')
const path = require('path')

const projectRoot = path.resolve(__dirname, '..')

const read = (relativePath) => {
  const fullPath = path.join(projectRoot, relativePath)
  return fs.readFileSync(fullPath, 'utf8')
}

const includes = [
  {
    file: 'src/components/base/BaseOverlay.vue',
    patterns: ['provideSwipeGestureTracking']
  },
  {
    file: 'src/components/base/BaseSheet.vue',
    patterns: [':scroll-y="!isEdgeTracking"']
  },
  {
    file: 'src/components/base/BasePagingView.vue',
    patterns: [
      'const verticalScrollEnabled = useSwipeVerticalScrollEnabled()',
      'base.scrollable = verticalScrollEnabled.value',
      'base.refresherEnabled = verticalScrollEnabled.value'
    ]
  },
  {
    file: 'src/components/ui/ProductDetailView.vue',
    patterns: [':scroll-y="!isEdgeTracking"']
  },
  {
    file: 'src/components/ui/SearchView.vue',
    patterns: ['provideSwipeGestureTracking(isEdgeTracking)']
  },
  {
    file: 'src/pages/order/components/OrderListView.vue',
    patterns: [
      "import BasePagingView from '@/components/base/BasePagingView.vue'",
      '<BasePagingView',
      ':fixed="false"',
      '@query="queryOrders"',
      'paging.value?.completeByTotal?.('
    ]
  },
  {
    file: 'src/pages/home/components/CartView.vue',
    patterns: [
      "import BasePagingView from '@/components/base/BasePagingView.vue'",
      '<BasePagingView',
      '@query="queryCart"',
      'paging.value?.complete?.(pagingList.value)'
    ]
  },
  {
    file: 'src/pages/order/components/OrderDetailView.vue',
    patterns: [
      'const verticalScrollEnabled = useSwipeVerticalScrollEnabled()',
      ':scroll-y="verticalScrollEnabled"'
    ]
  },
  {
    file: 'src/pages/order/components/CheckoutView.vue',
    patterns: [
      'const verticalScrollEnabled = useSwipeVerticalScrollEnabled()',
      ':scroll-y="verticalScrollEnabled"'
    ]
  },
  {
    file: 'src/pages/order/components/PaymentView.vue',
    patterns: [
      'const verticalScrollEnabled = useSwipeVerticalScrollEnabled()',
      ':scroll-y="verticalScrollEnabled"'
    ]
  },
  {
    file: 'src/pages/address/components/AddressListView.vue',
    patterns: [
      'const verticalScrollEnabled = useSwipeVerticalScrollEnabled()',
      ':scroll-y="verticalScrollEnabled"'
    ]
  },
  {
    file: 'src/pages/address/components/AddressEditView.vue',
    patterns: [
      'const verticalScrollEnabled = useSwipeVerticalScrollEnabled()',
      ':scroll-y="verticalScrollEnabled"'
    ]
  },
  {
    file: 'src/pages/order/list.vue',
    patterns: ['isIOSStandaloneWebApp()', 'if (isIOSStandaloneWebApp()) {']
  },
  {
    file: 'src/pages/order/detail.vue',
    patterns: ['isIOSStandaloneWebApp()', 'if (isIOSStandaloneWebApp()) {']
  },
  {
    file: 'src/pages/order/payment.vue',
    patterns: ['isIOSStandaloneWebApp()', 'if (isIOSStandaloneWebApp()) {']
  },
  {
    file: 'src/pages/order/checkout.vue',
    patterns: ['isIOSStandaloneWebApp()', 'if (isIOSStandaloneWebApp()) {']
  },
  {
    file: 'src/pages/address/list.vue',
    patterns: ['isIOSStandaloneWebApp()', 'if (isIOSStandaloneWebApp()) {']
  },
  {
    file: 'src/pages/address/edit.vue',
    patterns: ['isIOSStandaloneWebApp()', 'if (isIOSStandaloneWebApp()) {']
  }
]

const excludes = [
  {
    file: 'src/pages/order/components/OrderListView.vue',
    patterns: [
      'uni.reLaunch({ url: redirectUrl })',
      '@refresherrefresh=',
      'useSwipeVerticalScrollEnabled',
      ':refresher-enabled="verticalScrollEnabled"'
    ]
  },
  {
    file: 'src/pages/order/components/OrderDetailView.vue',
    patterns: ['uni.reLaunch({ url: redirectUrl })']
  },
  {
    file: 'src/pages/address/components/AddressListView.vue',
    patterns: [
      "uni.reLaunch({\n    url: buildUrl('/pages/home/index', { tab: 'Account', overlay: 'address-edit'",
      "uni.reLaunch({\n    url: buildUrl('/pages/home/index', { tab: 'Account', overlay: 'address-edit' })"
    ]
  },
  {
    file: 'src/pages/home/components/CartView.vue',
    patterns: [
      ':refresher-enabled="true"',
      '@onRefresh='
    ]
  }
]

const failures = []

for (const rule of includes) {
  const content = read(rule.file)
  for (const pattern of rule.patterns) {
    if (!content.includes(pattern)) {
      failures.push(`缺少约束: ${rule.file} -> ${pattern}`)
    }
  }
}

for (const rule of excludes) {
  const content = read(rule.file)
  for (const pattern of rule.patterns) {
    if (content.includes(pattern)) {
      failures.push(`存在禁用写法: ${rule.file} -> ${pattern}`)
    }
  }
}

if (failures.length > 0) {
  console.error('返回锁定/页面栈约束检查未通过:')
  for (const failure of failures) {
    console.error(`- ${failure}`)
  }
  process.exit(1)
}

console.log('返回锁定/页面栈约束检查通过')
