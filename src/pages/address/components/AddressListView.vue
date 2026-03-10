<template>
  <view class="address-list-view">
    <BaseNavBar :title="isSelect ? '选择地址' : '地址管理'" @back="handleBack" />

    <scroll-view scroll-y class="content" :show-scrollbar="false" @scrolltolower="() => {}">
      <view class="content-inner">
        <!-- 空态 -->
        <view v-if="!loading && list.length === 0" class="empty">
          <text class="empty-text">暂无收货地址</text>
          <text class="empty-sub">点击下方按钮新增地址</text>
        </view>

        <!-- 地址列表 -->
        <view v-for="item in list" :key="item.id" class="address-card">
          <BasePressable :pressed-scale="0.99" @click="handleCardClick(item)">
            <BaseCard padding="32rpx" border="var(--app-border-card)" shadow="var(--app-shadow-md)">
              <view class="card-head">
                <view class="card-user">
                  <text class="card-name">{{ item.name }}</text>
                  <text class="card-phone">{{ maskPhone(item.phone) }}</text>
                </view>
                <view class="card-tags">
                  <view v-if="item.isDefault" class="tag tag--default">默认</view>
                  <view v-if="item.label" class="tag">{{ item.label }}</view>
                </view>
              </view>
              <text class="card-address">{{ item.fullAddress }}</text>

              <view class="card-actions">
                <BasePressable v-if="!item.isDefault" :pressed-scale="0.95" @click.stop="handleSetDefault(item)">
                  <text class="action-text">设为默认</text>
                </BasePressable>
                <BasePressable :pressed-scale="0.95" @click.stop="handleEdit(item)">
                  <text class="action-text">编辑</text>
                </BasePressable>
                <BasePressable :pressed-scale="0.95" @click.stop="handleDelete(item)">
                  <text class="action-text action-text--danger">删除</text>
                </BasePressable>
              </view>
            </BaseCard>
          </BasePressable>
        </view>
      </view>
    </scroll-view>

    <BaseActionBar fixed mode="glass" :safe-bottom="true">
      <BaseButton
        :custom-style="{ flex: '1', height: '96rpx', borderRadius: '0' }"
        :label-style="{ letterSpacing: '0.2em', textTransform: 'uppercase' }"
        @click="handleAdd"
      >
        新增地址
      </BaseButton>
    </BaseActionBar>
  </view>
</template>

<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import BaseNavBar from '@/components/base/BaseNavBar.vue'
import BaseActionBar from '@/components/base/BaseActionBar.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseCard from '@/components/base/BaseCard.vue'
import BasePressable from '@/components/base/BasePressable.vue'
import { getAddressList, setDefaultAddress, deleteAddress } from '@/api/address.api'
import { convertToAddressModel, maskPhone } from '@/api/address.mapper'
import type { AddressModel } from '@/api/address.mapper'
import { toast, toastSuccess } from '@/utils/feedback'
import { buildUrl, isIOSStandaloneWebApp } from '@/utils/auth'

const props = withDefaults(
  defineProps<{
    embed?: boolean
    mode?: 'manage' | 'select'
  }>(),
  {
    embed: false,
    mode: 'manage'
  }
)

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'select', address: AddressModel): void
  (e: 'open-edit', id?: number): void
}>()

const list = ref<AddressModel[]>([])
const loading = ref(false)
const isSelect = computed(() => props.mode === 'select')

const handleBack = () => {
  if (props.embed) return emit('close')
  try {
    const pages = getCurrentPages?.() as any[]
    if (Array.isArray(pages) && pages.length > 1) return uni.navigateBack()
  } catch { /* ignore */ }
  uni.reLaunch({ url: buildUrl('/pages/home/index', { tab: 'Account' }) })
}

const loadList = async () => {
  loading.value = true
  try {
    const res = await getAddressList()
    list.value = (res.data || []).map(convertToAddressModel)
  } catch {
    toast('加载地址列表失败')
  } finally {
    loading.value = false
  }
}

const handleCardClick = (item: AddressModel) => {
  if (isSelect.value) {
    emit('select', item)
    return
  }
  handleEdit(item)
}

const handleEdit = (item: AddressModel) => {
  if (props.embed) {
    emit('open-edit', item.id)
    return
  }
  const isStandalone = isIOSStandaloneWebApp()
  if (isStandalone) {
    uni.reLaunch({
      url: buildUrl('/pages/home/index', { tab: 'Account', overlay: 'address-edit', id: item.id })
    })
  } else {
    uni.navigateTo({ url: buildUrl('/pages/address/edit', { id: item.id }) })
  }
}

const handleAdd = () => {
  if (props.embed) {
    emit('open-edit')
    return
  }
  const isStandalone = isIOSStandaloneWebApp()
  if (isStandalone) {
    uni.reLaunch({
      url: buildUrl('/pages/home/index', { tab: 'Account', overlay: 'address-edit' })
    })
  } else {
    uni.navigateTo({ url: '/pages/address/edit' })
  }
}

const handleSetDefault = async (item: AddressModel) => {
  try {
    await setDefaultAddress(item.id)
    toastSuccess('已设为默认')
    await loadList()
  } catch {
    toast('操作失败')
  }
}

const handleDelete = async (item: AddressModel) => {
  uni.showModal({
    title: '提示',
    content: '确定要删除该地址吗？',
    success: async (res) => {
      if (!res.confirm) return
      try {
        await deleteAddress(item.id)
        toastSuccess('已删除')
        await loadList()
      } catch {
        toast('删除失败')
      }
    }
  })
}

/** 暴露 reload 方法供外部刷新 */
const reload = () => loadList()
defineExpose({ reload })

onMounted(() => {
  loadList()
})
</script>

<style lang="scss" scoped>
.address-list-view {
  height: var(--app-viewport-height);
  display: flex;
  flex-direction: column;
  background: $theme-gray-50;
  overflow: hidden;
}

.content {
  flex: 1;
  height: 100%;
  min-height: 0;
}

.content-inner {
  padding: 24rpx 32rpx;
  padding-bottom: calc(240rpx + var(--app-safe-bottom));
  box-sizing: border-box;
}

.empty {
  padding: 120rpx 0;
  text-align: center;
}

.empty-text {
  display: block;
  font-size: 28rpx;
  font-weight: 700;
  color: $theme-gray-400;
}

.empty-sub {
  display: block;
  margin-top: 12rpx;
  font-size: 22rpx;
  color: $theme-gray-300;
}

.address-card {
  margin-bottom: 24rpx;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12rpx;
}

.card-user {
  display: flex;
  align-items: baseline;
  gap: 12rpx;
}

.card-name {
  font-size: 28rpx;
  font-weight: 700;
  color: $theme-gray-900;
}

.card-phone {
  font-size: 22rpx;
  color: $theme-gray-400;
}

.card-tags {
  display: flex;
  gap: 8rpx;
}

.tag {
  font-size: 18rpx;
  padding: 4rpx 12rpx;
  border-radius: 4rpx;
  background: $theme-gray-100;
  color: $theme-gray-500;
}

.tag--default {
  background: $theme-gray-900;
  color: #fff;
}

.card-address {
  font-size: 24rpx;
  line-height: 1.6;
  color: $theme-gray-500;
}

.card-actions {
  display: flex;
  justify-content: flex-end;
  gap: 32rpx;
  margin-top: 20rpx;
  padding-top: 16rpx;
  border-top: 1rpx solid $theme-gray-100;
}

.action-text {
  font-size: 20rpx;
  font-weight: 700;
  color: $theme-gray-500;
  letter-spacing: 0.08em;
}

.action-text--danger {
  color: #dc2626;
}
</style>
