<template>
  <AddressEditView :addressId="addressId" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { buildUrl, isIOSStandaloneWebApp, checkLogin } from '@/utils/auth'
import AddressEditView from './components/AddressEditView.vue'

const addressId = ref(0)

onLoad((query) => {
  const id = Number((query as any)?.id ?? 0)
  addressId.value = id

  const isStandalone = isIOSStandaloneWebApp()
  const redirectUrl = isStandalone
    ? buildUrl('/pages/home/index', { tab: 'Account', overlay: 'address-edit', id: id || '' })
    : buildUrl('/pages/address/edit', { id: id || '' })
  if (!checkLogin({ redirectUrl, silent: true })) return

  if (isStandalone) {
    uni.reLaunch({
      url: buildUrl('/pages/home/index', {
        tab: 'Account',
        overlay: 'address-edit',
        id: id || ''
      })
    })
  }
})
</script>
