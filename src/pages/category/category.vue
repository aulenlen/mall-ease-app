<template>
  <div class="category-page">
    <div class="main-content">
      <scroll-view scroll-y class="sidebar" :show-scrollbar="false">
        <div
          v-for="(cat, index) in sidebarItems"
          :key="cat.id"
          class="sidebar-item"
          :class="{ active: selectedCategory === index }"
          @click="selectedCategory = index"
        >
          <div v-if="selectedCategory === index" class="active-indicator"></div>
          <span class="sidebar-text">{{ cat.name }}</span>
        </div>
      </scroll-view>

      <scroll-view scroll-y class="content-area" :show-scrollbar="false" @scroll="handleScroll">
        <div class="content-wrapper">
          <div v-if="selectedCategory === 0" class="all-categories-view animate-fade-in">
            <h3 class="section-title italic">全部分类</h3>
            <div v-if="loading" class="loading-text">加载中...</div>
            <div v-else class="category-grid">
              <BasePressable
                v-for="(cat, idx) in categoryList"
                :key="cat.id"
                class="category-card"
                :pressed-scale="1"
                :pressed-opacity="0.9"
                @click="selectedCategory = idx + 1"
              >
                <div class="card-header">
                  <h4 class="cat-name">{{ cat.name }}</h4>
                  <p class="cat-en-name">{{ cat.name.toUpperCase() }}</p>
                </div>
                <div class="cat-preview-grid">
                  <template v-if="cat.recommends && cat.recommends.length > 0">
                    <BaseImage
                      v-for="prod in cat.recommends.slice(0, 2)"
                      :key="prod.spuId"
                      :src="prod.pic"
                      mode="aspectFill"
                      radius-preset="thumb"
                      blend-mode="multiply"
                      class="preview-img-box"
                    />
                  </template>
                  <template v-else-if="cat.image">
                    <BaseImage
                      :src="cat.image"
                      mode="aspectFill"
                      radius-preset="thumb"
                      blend-mode="multiply"
                      class="preview-img-box"
                    />
                  </template>
                  <template v-else-if="cat.icon">
                    <div class="preview-img-box">
                      <IconifyIcon :icon="cat.icon" :size="32" color="#6b7280" class="preview-icon" />
                    </div>
                  </template>
                </div>
              </BasePressable>
            </div>
          </div>

          <div v-else-if="currentCategoryData" class="single-category-view animate-fade-in">
            <div class="category-banner">
              <BaseImage
                :src="currentCategoryData.banner"
                mode="aspectFill"
                radius-preset="none"
                opacity="0.8"
                class="banner-img"
              />
              <div class="banner-overlay"></div>
              <div class="banner-text">
                <h2 class="banner-title">{{ currentCategoryData.enName }}</h2>
                <span class="banner-tag">{{ currentCategoryData.season }}</span>
              </div>
            </div>

            <div v-if="currentCategoryData.subs.length > 0" class="section-block">
              <h3 class="section-subtitle"><span class="line-marker"></span>分类</h3>
              <div class="sub-grid">
                <div v-for="sub in currentCategoryData.subs" :key="sub.id" class="sub-item">
                  <BaseImage
                    v-if="sub.img"
                    :src="sub.img"
                    mode="aspectFill"
                    shape="circle"
                    blend-mode="multiply"
                    opacity="0.9"
                    class="sub-img-box"
                  />
                  <div v-else class="sub-img-box">
                    <IconifyIcon
                      v-if="sub.iconName"
                      :icon="sub.iconName"
                      :size="28"
                      color="#4b5563"
                      class="sub-icon"
                    />
                  </div>
                  <span class="sub-name">{{ sub.name }}</span>
                </div>
              </div>
            </div>

            <div v-if="currentCategoryData.recommends.length > 0" class="section-block">
              <h3 class="section-subtitle"><span class="line-marker gray"></span>热门推荐</h3>
              <div class="product-list">
                <BasePressable
                  v-for="product in currentCategoryData.recommends.slice(0, 4)"
                  :key="product.spuId"
                  class="product-item"
                  :pressed-scale="0.98"
                  @click="handleProductClick(product)"
                >
                  <BaseImage
                    :src="product.pic"
                    mode="aspectFill"
                    radius-preset="thumb"
                    blend-mode="multiply"
                    class="prod-img-box"
                  />
                  <div class="prod-info">
                    <h4 class="prod-title">{{ product.name }}</h4>
                    <p class="prod-desc">{{ product.subTitle || product.brandName || '精选好物' }}</p>
                    <div class="prod-bottom">
                      <span class="prod-price">￥{{ product.minPrice }}</span>
                      <BaseIconButton
                        class="add-btn"
                        size="24px"
                        radius="var(--app-radius-pill)"
                        bg-color="#000"
                        active-bg-color="#111"
                        @click.stop="quickAddToCart(product)"
                      >
                        <span class="iconify" data-icon="ep:plus" style="font-size: 14px; color: #fff;"></span>
                      </BaseIconButton>
                    </div>
                  </div>
                </BasePressable>
              </div>
            </div>
          </div>
        </div>
      </scroll-view>
    </div>

    <ProductDetailView
      :visible="showProductDetail"
      :product="selectedProductDetail"
      :recommend-products="recommendProducts"
      @close="showProductDetail = false"
      @add-to-cart="handleAddToCart"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import BaseIconButton from '@/components/base/BaseIconButton.vue'
import BaseImage from '@/components/base/BaseImage.vue'
import BasePressable from '@/components/base/BasePressable.vue'
import { IconifyIcon } from '@/components/common'
import ProductDetailView from '@/components/ui/ProductDetailView.vue'
import { getCategoryTree } from '@/api/category'
import { buildSidebarCategories, convertToCategoryDetailViewData, type CategoryDetailViewData, type CategoryTreeModel } from '@/api/category.mapper'
import type { HomeRecommendModel } from '@/api/home.mapper'
import { getProductDetail } from '@/api/product.api'
import { convertToProductDetail, createProductDetailPreview } from '@/api/product.mapper'
import type { ProductDetail, ProductDetailCartSelection, RecommendProduct } from '@/api/product.types'
import { toast, toastSuccess } from '@/utils/feedback'
import { useCartStore } from '@/stores/cart'

const emit = defineEmits<{
  (e: 'scroll', ev: any): void
}>()
const props = withDefaults(defineProps<{
  initialCategoryId?: number
}>(), {
  initialCategoryId: 0
})

const selectedCategory = ref(0)
const categoryList = ref<CategoryTreeModel[]>([])
const loading = ref(true)
const cart = useCartStore()

const showProductDetail = ref(false)
const detailLoading = ref(false)
const selectedProductDetail = ref<ProductDetail>({
  id: 0,
  name: '',
  price: 0,
  images: [],
  description: '',
  categoryName: '',
  specs: [],
  sizes: [],
  params: {},
  detailSections: [],
  rating: 4.9,
  reviewCount: 0
})
const recommendProducts = ref<RecommendProduct[]>([])

const handleScroll = (e: any) => {
  emit('scroll', e)
}

const sidebarItems = computed(() => buildSidebarCategories(categoryList.value))

const currentCategoryData = computed<CategoryDetailViewData | null>(() => {
  if (selectedCategory.value === 0) return null

  const cat = categoryList.value[selectedCategory.value - 1]
  if (!cat) return null

  return convertToCategoryDetailViewData(cat)
})

const syncSelectedCategoryById = (categoryId?: number) => {
  const normalizedId = Number(categoryId || 0)
  if (!normalizedId) return

  const nextIndex = categoryList.value.findIndex((cat) => Number(cat.id || 0) === normalizedId)
  if (nextIndex >= 0) {
    selectedCategory.value = nextIndex + 1
  }
}

const fetchCategoryData = async () => {
  try {
    loading.value = true
    const res = await getCategoryTree()
    categoryList.value = res.data || []
    if (selectedCategory.value > categoryList.value.length) selectedCategory.value = 0
    syncSelectedCategoryById(props.initialCategoryId)
  } catch (error) {
    console.error('[Category] 获取分类数据失败:', error)
    toast('加载失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchCategoryData()
})

watch(
  () => props.initialCategoryId,
  (categoryId) => {
    syncSelectedCategoryById(categoryId)
  },
  { immediate: true }
)

const handleProductClick = async (product: HomeRecommendModel) => {
  try {
    detailLoading.value = true
    showProductDetail.value = true

    selectedProductDetail.value = createProductDetailPreview({
      spuId: product.spuId,
      name: product.name,
      minPrice: product.minPrice,
      pic: product.pic,
      subTitle: product.subTitle,
      categoryName: currentCategoryData.value?.name || '精选推荐',
      brandName: product.brandName
    })

    const res = await getProductDetail(product.spuId)
    if (res.data) {
      selectedProductDetail.value = convertToProductDetail(res.data)
    }
  } catch (error) {
    console.error('[Category] 获取商品详情失败:', error)
    toast('加载失败')
  } finally {
    detailLoading.value = false
  }
}

const handleAddToCart = (payload: ProductDetailCartSelection) => {
  cart.addFromProductDetail(payload)
  toastSuccess('已加入购物车')
}

const quickAddToCart = (product: HomeRecommendModel) => {
  if (!product?.spuId) return
  cart.addFromProductCard(product, 1)
  toastSuccess('已加入购物车')
}
</script>

<style lang="scss" scoped>
.category-page {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: white;
}

.main-content {
  flex: 1;
  display: flex;
  height: 0;
  overflow: hidden;
}

.sidebar {
  width: 26%;
  height: 100%;
  background-color: $theme-gray-50;
  border-right: 1px solid $theme-gray-100;

  ::-webkit-scrollbar {
    width: 0;
    height: 0;
    color: transparent;
  }

  .sidebar-item {
    position: relative;
    padding: 16px 8px;
    text-align: center;
    cursor: pointer;
    transition: all 0.2s ease;

    &.active {
      background-color: $theme-white;

      .sidebar-text {
        font-weight: bold;
        color: $theme-black;
        transform: scale(1.05);
      }
    }

    .active-indicator {
      position: absolute;
      top: 50%;
      left: 0;
      width: 2px;
      height: 16px;
      background-color: $theme-black;
      transform: translateY(-50%);
    }

    .sidebar-text {
      display: block;
      font-size: 12px;
      color: $theme-gray-400;
      font-weight: 500;
      letter-spacing: 0.05em;
      transition: all 0.2s;
    }
  }
}

.content-area {
  flex: 1;
  height: 100%;
  background-color: $theme-white;
}

.content-wrapper {
  padding: 20px;
  padding-bottom: calc(24px + var(--app-safe-bottom));
}

.all-categories-view {
  .loading-text {
    padding: 40px 0;
    text-align: center;
    color: $theme-gray-400;
    font-size: 14px;
  }

  .section-title {
    margin-bottom: 24px;
    font-family: $theme-font-serif;
    font-size: 18px;
    font-weight: bold;
    color: $theme-black;
  }

  .category-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;

    .category-card {
      background-color: $theme-gray-50;
      padding: 12px;
      transition: all 0.3s;

      .card-header {
        margin-bottom: 8px;

        .cat-name {
          margin-bottom: 2px;
          font-size: 12px;
          font-weight: bold;
          color: $theme-black;
        }

        .cat-en-name {
          font-size: 10px;
          font-family: $theme-font-sans;
          font-style: normal;
          color: $theme-gray-400;
        }
      }

      .cat-preview-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 4px;
        opacity: 0.8;
      }

      .preview-img-box {
        aspect-ratio: 1;
        background-color: white;
        display: flex;
        align-items: center;
        justify-content: center;

        .preview-icon {
          font-size: 24px;
          color: $theme-gray-500;
        }
      }
    }
  }
}

.single-category-view {
  .category-banner {
    position: relative;
    width: 100%;
    aspect-ratio: 2 / 1;
    background-color: $theme-gray-900;
    margin-bottom: 32px;
    box-shadow: var(--app-shadow-banner);

    .banner-img {
      width: 100%;
      height: 100%;
    }

    .banner-overlay {
      position: absolute;
      inset: 0;
      background-color: rgba(0, 0, 0, 0.2);
    }

    .banner-text {
      position: absolute;
      bottom: 16px;
      left: 16px;
      color: white;

      .banner-title {
        margin-bottom: 4px;
        font-family: $theme-font-sans;
        font-size: 24px;
        font-style: normal;
      }

      .banner-tag {
        font-size: 10px;
        text-transform: uppercase;
        letter-spacing: 0.2em;
        border: 1px solid rgba(255, 255, 255, 0.3);
        padding: 2px 8px;
        backdrop-filter: blur(4px);
      }
    }
  }

  .section-block {
    margin-bottom: 40px;

    .section-subtitle {
      display: flex;
      align-items: center;
      margin-bottom: 16px;
      font-size: 12px;
      font-weight: bold;
      color: $theme-black;
      letter-spacing: 0.1em;
      text-transform: uppercase;

      .line-marker {
        width: 16px;
        height: 1px;
        background-color: $theme-black;
        margin-right: 8px;

        &.gray {
          background-color: $theme-gray-300;
        }
      }
    }
  }

  .sub-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;

    .sub-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      cursor: pointer;

      .sub-img-box {
        width: 64px;
        height: 64px;
        background-color: $theme-gray-50;
        border: 1px solid $theme-gray-100;
        display: flex;
        align-items: center;
        justify-content: center;

        .sub-icon {
          font-size: 28px;
          color: $theme-gray-600;
        }
      }

      .sub-name {
        font-size: 10px;
        color: $theme-gray-500;
        text-transform: uppercase;
        font-weight: 500;
        letter-spacing: 0.05em;
      }
    }
  }

  .product-list {
    display: flex;
    flex-direction: column;
    gap: 16px;

    .product-item {
      display: flex;
      gap: 16px;
      padding-bottom: 16px;

      .prod-img-box {
        width: 80px;
        height: 96px;
        background-color: $theme-gray-100;
        flex-shrink: 0;
      }

      .prod-info {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: center;
        border-bottom: 1px solid $theme-gray-50;
        padding-right: 8px;
        padding-bottom: 16px;

        .prod-title {
          margin-bottom: 4px;
          font-size: 12px;
          font-weight: bold;
          color: $theme-black;
          letter-spacing: 0.05em;
        }

        .prod-desc {
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
          font-size: 10px;
          color: $theme-gray-400;
        }

        .prod-bottom {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-top: 8px;

          .prod-price {
            @include app-price-text;
            font-size: 14px;
            font-weight: bold;
            color: $theme-black;
          }
        }
      }
    }
  }
}

.animate-fade-in {
  animation: fadeIn 0.3s ease-out forwards;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateX(10px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
  }
}
</style>
