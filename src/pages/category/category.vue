<template>
  <div class="category-page">
    <!-- Main Content Split View -->
    <div class="main-content">
      <!-- Sidebar -->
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

      <!-- Right Content -->
      <scroll-view scroll-y class="content-area" :show-scrollbar="false" @scroll="handleScroll">
        <div class="content-wrapper">
          
          <!-- View 1: All Categories (Grid) -->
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
                  <!-- 使用当前一级分类的商品图/image/icon -->
                  <!-- 优先：该分类的推荐商品图 -->
                  <template v-if="cat.recommends && cat.recommends.length > 0">
                    <div v-for="prod in cat.recommends.slice(0, 2)" :key="prod.spuId" class="preview-img-box">
                      <image :src="prod.pic" mode="aspectFill" class="preview-img" />
                    </div>
                  </template>
                  <!-- 其次：分类的 image -->
                  <template v-else-if="cat.image">
                    <div class="preview-img-box">
                      <image :src="cat.image" mode="aspectFill" class="preview-img" />
                    </div>
                  </template>
                  <!-- 最后：分类的 icon -->
                  <template v-else-if="cat.icon">
                    <div class="preview-img-box">
                      <IconifyIcon :icon="cat.icon" :size="32" color="#6b7280" class="preview-icon" />
                    </div>
                  </template>
                </div>
              </BasePressable>
            </div>
          </div>

          <!-- View 2: Specific Category -->
          <div v-else-if="currentCategoryData" class="single-category-view animate-fade-in">
            <!-- Banner -->
            <div class="category-banner">
              <image :src="currentCategoryData.banner" mode="aspectFill" class="banner-img" />
              <div class="banner-overlay"></div>
              <div class="banner-text">
                <h2 class="banner-title">{{ currentCategoryData.enName }}</h2>
                <span class="banner-tag">{{ currentCategoryData.season }}</span>
              </div>
            </div>

            <!-- Sub Categories -->
            <div v-if="currentCategoryData.subs.length > 0" class="section-block">
              <h3 class="section-subtitle"><span class="line-marker"></span>Categories</h3>
              <div class="sub-grid">
                <div v-for="sub in currentCategoryData.subs" :key="sub.id" class="sub-item">
                  <div class="sub-img-box">
                    <!-- 图片 URL -->
                    <image v-if="sub.img" :src="sub.img" mode="aspectFill" class="sub-img" />
                    <!-- 图标（URL 或图标名） -->
                    <IconifyIcon v-else-if="sub.iconName" :icon="sub.iconName" :size="28" color="#4b5563" class="sub-icon" />
                  </div>
                  <span class="sub-name">{{ sub.name }}</span>
                </div>
              </div>
            </div>

            <!-- Trending - 使用真实推荐商品 -->
            <div v-if="currentCategoryData.recommends.length > 0" class="section-block">
              <h3 class="section-subtitle"><span class="line-marker gray"></span>Trending</h3>
              <div class="product-list">
                <BasePressable
                  v-for="product in currentCategoryData.recommends.slice(0, 4)" 
                  :key="product.spuId" 
                  class="product-item"
                  :pressed-scale="0.98"
                  @click="handleProductClick(product)"
                >
                  <div class="prod-img-box">
                    <image :src="product.pic" mode="aspectFill" class="prod-img" />
                  </div>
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

    <!-- 商品详情 Overlay -->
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
import { ref, computed, onMounted } from 'vue';
import { getCategoryTree } from '@/api/category';
import type { CategoryTreeVO } from '@/api/category.types';
import { buildSidebarCategories, convertToCategoryDetailViewData, type CategoryDetailViewData } from '@/api/category.mapper';
import type { HomeRecommendVO } from '@/api/home.types';
import { IconifyIcon } from '@/components/common';
import BaseIconButton from '@/components/base/BaseIconButton.vue';
import BasePressable from '@/components/base/BasePressable.vue';
import ProductDetailView from '@/components/ui/ProductDetailView.vue';
import type { ProductDetail, RecommendProduct } from '@/api/product.types';
import { getProductDetail } from '@/api/product.api';
import { convertToProductDetail, createProductDetailPreview } from '@/api/product.mapper';
import { mockRecommendProducts } from '@/api/product.mock';
import { toast, toastSuccess } from '@/utils/feedback';
import { useCartStore } from '@/stores/cart';
const emit = defineEmits<{
  (e: 'scroll', ev: any): void
}>()

// --- State ---
const selectedCategory = ref(0);
const categoryList = ref<CategoryTreeVO[]>([]);
const loading = ref(true);
const cart = useCartStore();

// 商品详情状态
const showProductDetail = ref(false);
const detailLoading = ref(false);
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
});
const recommendProducts = ref<RecommendProduct[]>(mockRecommendProducts);

const handleScroll = (e: any) => {
  emit('scroll', e)
}

// --- Computed ---
const sidebarItems = computed(() => buildSidebarCategories(categoryList.value))

const currentCategoryData = computed<CategoryDetailViewData | null>(() => {
  if (selectedCategory.value === 0) return null

  const cat = categoryList.value[selectedCategory.value - 1]
  if (!cat) return null

  return convertToCategoryDetailViewData(cat)
})

const fetchCategoryData = async () => {
  try {
    loading.value = true
    const res = await getCategoryTree()
    categoryList.value = res.data || []
    if (selectedCategory.value > categoryList.value.length) selectedCategory.value = 0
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
/**
 * 处理商品点击，调用真实 API 获取详情
 */
const handleProductClick = async (product: HomeRecommendVO) => {
  try {
    detailLoading.value = true;
    showProductDetail.value = true;
    
    selectedProductDetail.value = createProductDetailPreview({
      spuId: product.spuId,
      name: product.name,
      minPrice: product.minPrice,
      pic: product.pic,
      subTitle: product.subTitle,
      categoryName: currentCategoryData.value?.name || '精选',
      brandName: product.brandName
    })
    
    // 调用真实 API
    const res = await getProductDetail(product.spuId);
    // request.ts 的 successCodes 包含 [200, 0]，成功时 res 包含 code/message/data
    if (res.data) {
      selectedProductDetail.value = convertToProductDetail(res.data);
    }
  } catch (error) {
    console.error('[Category] 获取商品详情失败:', error);
    toast('加载失败');
  } finally {
    detailLoading.value = false;
  }
};

const handleAddToCart = (payload: { product: ProductDetail; spec: string; size: string; qty: number }) => {
  cart.addFromProductDetail(payload);
  toastSuccess('已加入购物车');
};

const quickAddToCart = (product: HomeRecommendVO) => {
  if (!product?.spuId) return
  cart.addFromProductCard(product, 1)
  toastSuccess('已加入购物车');
}
</script>

<style lang="scss" scoped>
/* 1. Layout */
.category-page {
  width: 100%;
  height: 100%; /* Take full parent height */
  display: flex;
  flex-direction: column;
  background-color: white;
}

.main-content {
  flex: 1;
  display: flex;
  // margin-top: calc(44px + var(--status-bar-height)); // Removed margin as it's flex parent now
  height: 0; // Important for flex scroll
  overflow: hidden;
}

/* 3. Sidebar */
.sidebar {
  width: 26%;
  background-color: $theme-gray-50;
  height: 100%;
  border-right: 1px solid $theme-gray-100;
  
  /* Hide scrollbar logic usually handled by scroll-view props in UniApp, but adding CSS just in case */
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
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 2px;
      height: 16px;
      background-color: $theme-black;
    }

    .sidebar-text {
      font-size: 12px;
      color: $theme-gray-400;
      font-weight: 500;
      display: block;
      transition: all 0.2s;
      letter-spacing: 0.05em;
    }
  }
}

/* 4. Content Area */
.content-area {
  flex: 1;
  height: 100%;
  background-color: $theme-white;
}

.content-wrapper {
  padding: 20px;
  /* 底部留呼吸空间，避免内容贴近 Home Indicator；TabBar 避让由外层统一处理 */
  padding-bottom: calc(24px + var(--app-safe-bottom));
}

/* View 1: All Categories Grid */
.all-categories-view {
  .loading-text {
    text-align: center;
    color: $theme-gray-400;
    font-size: 14px;
    padding: 40px 0;
  }

  .section-title {
    font-family: $theme-font-serif;
    font-size: 18px;
    font-weight: bold;
    color: $theme-black;
    margin-bottom: 24px;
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
          font-size: 12px;
          font-weight: bold;
          color: $theme-black;
          margin-bottom: 2px;
        }
        
        .cat-en-name {
          font-size: 10px;
          font-family: $theme-font-serif;
          font-style: italic;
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
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
        
        .preview-img {
          width: 100%;
          height: 100%;
          border-radius: 0;
          mix-blend-mode: multiply;
        }

        .preview-icon {
          font-size: 24px;
          color: $theme-gray-500;
        }
      }
    }
  }
}

/* View 2: Single Category */
.single-category-view {
  /* Banner */
    .category-banner {
      position: relative;
      width: 100%;
      aspect-ratio: 2/1;
      background-color: $theme-gray-900;
      margin-bottom: 32px;
      box-shadow: var(--app-shadow-banner);
      
      .banner-img {
        width: 100%;
        height: 100%;
        opacity: 0.8;
      /* filter: grayscale(20%); UniApp might not support complex filters on image directly on all platforms, usually ok on H5 */
    }
    
    .banner-overlay {
      position: absolute;
      inset: 0;
      background-color: rgba(0,0,0,0.2);
    }
    
    .banner-text {
      position: absolute;
      bottom: 16px;
      left: 16px;
      color: white;
      
      .banner-title {
        font-family: $theme-font-serif;
        font-size: 24px;
        font-style: italic;
        margin-bottom: 4px;
      }
      
      .banner-tag {
        font-size: 10px;
        text-transform: uppercase;
        letter-spacing: 0.2em;
        border: 1px solid rgba(255,255,255,0.3);
        padding: 2px 8px;
        backdrop-filter: blur(4px);
      }
    }
  }

  /* Section Styles */
  .section-block {
    margin-bottom: 40px;
    
    .section-subtitle {
      font-size: 12px;
      font-weight: bold;
      color: $theme-black;
      margin-bottom: 16px;
      letter-spacing: 0.1em;
      display: flex;
      align-items: center;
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

  /* Sub Grid */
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
        border-radius: 50%;
        background-color: $theme-gray-50;
        overflow: hidden;
        border: 1px solid $theme-gray-100;
        display: flex;
        align-items: center;
        justify-content: center;
        
        .sub-img {
          width: 100%;
          height: 100%;
          mix-blend-mode: multiply;
          opacity: 0.9;
        }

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

  /* Product List */
  .product-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
    
    .product-item {
      display: flex;
      gap: 16px;
      padding-bottom: 16px;
      // border-bottom: 1px solid $theme-gray-50; // Optional divider
      
      .prod-img-box {
        width: 80px;
        height: 96px;
        background-color: $theme-gray-100;
        flex-shrink: 0;
        
        .prod-img {
          width: 100%;
          height: 100%;
          mix-blend-mode: multiply;
        }
      }
      
      .prod-info {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: center;
        border-bottom: 1px solid $theme-gray-50;
        padding-bottom: 16px;
        padding-right: 8px;
        
        .prod-title {
          font-size: 12px;
          font-weight: bold;
          color: $theme-black;
          letter-spacing: 0.05em;
          margin-bottom: 4px;
        }
        
        .prod-desc {
          font-size: 10px;
          color: $theme-gray-400;
          margin-bottom: auto; /* Push bottom part down if needed, or just standard spacing */
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        .prod-bottom {
          display: flex;
          justify-content: justify;
          justify-content: space-between;
          align-items: flex-end;
          margin-top: 8px;
          
          .prod-price {
            @include app-price-text;
            font-weight: bold;
            font-size: 14px;
            color: $theme-black;
          }
          

        }
      }
    }
  }
}

/* Animations */
.animate-fade-in {
  animation: fadeIn 0.3s ease-out forwards;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateX(10px); }
  to { opacity: 1; transform: translateX(0); }
}
</style>
