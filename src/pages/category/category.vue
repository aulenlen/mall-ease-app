<template>
  <div class="category-page">
    <!-- Header -->
    <div class="header glass-effect">
      <h1 class="header-title">DISCOVER</h1>
      <div class="header-actions">
        <div class="search-bar" @click="handleSearch">
          <span class="icon" :class="true ? 'search-icon-sm' : ''">
            <span class="iconify" data-icon="ep:search"></span>
          </span>
          <span class="search-placeholder">Search</span>
        </div>
        <div class="cart-icon" @click="handleCart">
          <span class="iconify" data-icon="ep:shopping-bag"></span>
          <span v-if="props.cartCount && props.cartCount > 0" class="badge">{{ props.cartCount }}</span>
        </div>
      </div>
    </div>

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
      <scroll-view scroll-y class="content-area" :show-scrollbar="false">
        <div class="content-wrapper">
          
          <!-- View 1: All Categories (Grid) -->
          <div v-if="selectedCategory === 0" class="all-categories-view animate-fade-in">
            <h3 class="section-title italic">全部分类</h3>
            <div v-if="loading" class="loading-text">加载中...</div>
            <div v-else class="category-grid">
              <div 
                v-for="(cat, idx) in categoryList" 
                :key="cat.id" 
                class="category-card"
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
              </div>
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
                <div 
                  v-for="product in currentCategoryData.recommends.slice(0, 4)" 
                  :key="product.spuId" 
                  class="product-item"
                  @click="handleProductClick(product)"
                >
                  <div class="prod-img-box">
                    <image :src="product.pic" mode="aspectFill" class="prod-img" />
                  </div>
                  <div class="prod-info">
                    <h4 class="prod-title">{{ product.name }}</h4>
                    <p class="prod-desc">{{ product.subTitle || product.brandName || '精选好物' }}</p>
                    <div class="prod-bottom">
                      <span class="prod-price">¥{{ product.minPrice }}</span>
                      <button class="add-btn" @click.stop>
                        <span class="iconify" data-icon="ep:plus" style="font-size: 14px;"></span>
                      </button>
                    </div>
                  </div>
                </div>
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
import type { HomeRecommendVO } from '@/api/home.types';
import { IconifyIcon } from '@/components/common';
import ProductDetailView from '@/components/nomad/ProductDetailView.vue';
import type { ProductDetail, RecommendProduct, ProductVO } from '@/api/product.types';
import { getProductDetail, extractSpecOptions, parseSkuSpecValues } from '@/api/product.api';
import { mockRecommendProducts } from '@/api/product.mock';
import { getColorHex } from '@/utils/color';

// --- Props & Emit ---
const props = defineProps<{
  cartCount?: number;
}>();

const emit = defineEmits<{
  (e: 'cartClick'): void;
  (e: 'searchClick'): void;
}>();

// --- State ---
const selectedCategory = ref(0);
const categoryList = ref<CategoryTreeVO[]>([]);
const loading = ref(true);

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

// --- Computed ---
/**
 * 侧边栏分类列表
 * 第一项为"全部分类"，后续为一级分类
 */
const sidebarItems = computed(() => {
  const allCategory = { id: 'all', name: '全部分类' };
  return [allCategory, ...categoryList.value.map(c => ({ id: c.id, name: c.name }))];
});

/**
 * 当前选中分类的详情数据
 * 用于右侧内容区展示
 */
const currentCategoryData = computed(() => {
  if (selectedCategory.value === 0 || categoryList.value.length === 0) {
    return null;
  }
  const category = categoryList.value[selectedCategory.value - 1];
  if (!category) return null;

  return {
    id: category.id,
    name: category.name,
    enName: category.name.toUpperCase(), // 使用分类名作为英文名
    banner: category.image || getDefaultBanner(category),
    season: 'NEW SEASON', // 默认标签
    subs: (category.children || []).map(child => ({
      id: child.id,
      name: child.name,
      // 图片数据：按 categoryId 匹配商品图 > image > icon
      ...getChildCategoryImageData(child, category.recommends || [])
    })),
    recommends: category.recommends || []
  };
});

// --- Helper Functions ---
/**
 * 判断字符串是否为图片 URL
 */
function isImageUrl(str: string): boolean {
  return str.startsWith('http://') || str.startsWith('https://') || str.startsWith('//');
}

/**
 * 获取子分类图片数据（具体分类视图）
 * 优先级：
 * 1. 按 categoryId 匹配的商品图
 * 2. 子分类的 image 字段
 * 3. 子分类的 icon（URL 或图标名）
 */
function getChildCategoryImageData(
  child: CategoryTreeVO, 
  parentRecommends: import('@/api/home.types').HomeRecommendVO[]
): { img?: string; iconName?: string } {
  // 1. 按 categoryId 匹配商品图
  const matchedProduct = parentRecommends.find(p => p.categoryId === child.id);
  if (matchedProduct && matchedProduct.pic) {
    return { img: matchedProduct.pic };
  }
  
  // 2. 使用子分类的 image 字段
  if (child.image) {
    return { img: child.image };
  }
  
  // 3. 使用 icon 字段
  if (child.icon) {
    if (isImageUrl(child.icon)) {
      return { img: child.icon };
    }
    return { iconName: child.icon };
  }
  
  // 4. 最终备用：占位图
  return { img: 'https://via.placeholder.com/200' };
}

/**
 * 获取分类预览图片（全部分类视图）
 * 优先级：商品图 > image > icon URL
 * 返回图片URL或空字符串（空字符串表示应使用图标）
 */
function getPreviewImage(category: CategoryTreeVO): string {
  // 1. 优先使用推荐商品图
  if (category.recommends && category.recommends.length > 0 && category.recommends[0].pic) {
    return category.recommends[0].pic;
  }
  // 2. 使用 image 字段
  if (category.image) {
    return category.image;
  }
  // 3. 如果 icon 是 URL，返回它
  if (category.icon && isImageUrl(category.icon)) {
    return category.icon;
  }
  // 4. 返回空字符串，让模板显示图标或占位图
  return '';
}

/**
 * 获取默认 Banner 图
 * 如果分类没有 image，使用第一个推荐商品图
 */
function getDefaultBanner(category: CategoryTreeVO): string {
  if (category.recommends && category.recommends.length > 0) {
    return category.recommends[0].pic;
  }
  return 'https://via.placeholder.com/600x300';
}

// --- API ---
async function fetchCategoryData() {
  try {
    loading.value = true;
    const res = await getCategoryTree();
    categoryList.value = res.data || [];
  } catch (error) {
    console.error('[Category] 获取分类数据失败:', error);
    uni.showToast({ title: '加载失败', icon: 'none' });
  } finally {
    loading.value = false;
  }
}

// --- Lifecycle ---
onMounted(() => {
  fetchCategoryData();
});

// --- Event Handlers ---
const handleSearch = () => {
  emit('searchClick');
};
const handleCart = () => {
  emit('cartClick');
};

/**
 * 将 API 响应转换为 UI 层的 ProductDetail 结构
 * 注意：spuDetail 可能为 null（如返回3的情况）
 */
function convertToProductDetail(vo: ProductVO): ProductDetail {
  const { spuBasic, spuDetail, brand, category, skuList } = vo;
  
  // 提取规格选项
  const specOptions = extractSpecOptions(skuList || []);
  
  // 找出颜色规格和尺码规格
  const colorSpec = specOptions.find(s => s.name.includes('颜色') || s.name.includes('材质') || s.name.includes('Color'));
  const sizeSpec = specOptions.find(s => s.name.includes('尺码') || s.name.includes('尺寸') || s.name.includes('规格') || s.name.includes('Size'));
  
  // 转换颜色规格为色块
  const specs = (colorSpec?.values || ['默认']).map(name => ({
    name,
    colorHex: getColorHex(name)
  }));
  
  // 尺码列表
  const sizes = sizeSpec?.values || ['均码'];
  
  // 从 SKU 列表获取价格（当 spuDetail 为 null 时的备用方案）
  const firstSkuPrice = skuList?.[0]?.price?.price || 0;
  const minPrice = spuDetail?.minPrice ?? firstSkuPrice;
  const maxPrice = spuDetail?.maxPrice ?? firstSkuPrice;
  const totalSale = spuDetail?.totalSale ?? 0;
  
  // 构建参数表
  const params: Record<string, string> = {
    '品牌': brand?.name || '自营',
    '单位': spuBasic?.unit || '件',
    '重量': spuBasic?.weight ? `${spuBasic.weight}g` : '-',
    '总销量': totalSale ? `${totalSale}+` : '-'
  };
  
  // 生成图文详情（如果后端没返回，使用默认样式）
  const detailSections = [
    {
      type: 'header' as const,
      img: spuBasic?.albumPicList?.[1] || spuBasic?.pic || '',
      title: 'DESIGN PHILOSOPHY',
      text: spuDetail?.detailTitle || 'Designed for the modern lifestyle.'
    },
    {
      type: 'feature' as const,
      img: spuBasic?.albumPicList?.[2] || spuBasic?.pic || '',
      title: 'MATERIAL & CRAFTSMANSHIP',
      text: spuDetail?.detailDesc || 'Premium quality materials and meticulous craftsmanship.'
    }
  ];
  
  return {
    id: spuBasic?.id || 0,
    name: spuBasic?.name || '',
    price: minPrice,
    originalPrice: skuList?.[0]?.price?.originalPrice,
    images: spuBasic?.albumPicList?.length ? spuBasic.albumPicList : [spuBasic?.pic || ''],
    description: spuBasic?.description || spuBasic?.subTitle || '精选好物',
    categoryName: category?.name || '精选',
    specs,
    sizes,
    params,
    detailSections,
    rating: 4.9,
    reviewCount: totalSale,
    skuList,
    brandName: brand?.name,
    subTitle: spuBasic?.subTitle,
    minPrice,
    maxPrice,
    totalSale,
    serviceList: spuDetail?.serviceList
  };
}

/**
 * 处理商品点击，调用真实 API 获取详情
 */
const handleProductClick = async (product: HomeRecommendVO) => {
  try {
    detailLoading.value = true;
    showProductDetail.value = true;
    
    // 先显示基本信息，让用户感知加载中
    selectedProductDetail.value = {
      id: product.spuId,
      name: product.name,
      price: product.minPrice,
      images: [product.pic],
      description: product.subTitle || '加载中...',
      categoryName: currentCategoryData.value?.name || '精选',
      specs: [],
      sizes: [],
      params: {},
      detailSections: [],
      rating: 4.9,
      reviewCount: 0
    };
    
    // 调用真实 API
    const res = await getProductDetail(product.spuId);
    // request.ts 的 successCodes 包含 [200, 0]，成功时 res 包含 code/message/data
    if (res.data) {
      selectedProductDetail.value = convertToProductDetail(res.data);
    }
  } catch (error) {
    console.error('[Category] 获取商品详情失败:', error);
    uni.showToast({ title: '加载失败', icon: 'none' });
  } finally {
    detailLoading.value = false;
  }
};

/**
 * 处理加入购物车
 */
const handleAddToCart = (payload: { product: ProductDetail; spec: string; size: string; qty: number }) => {
  console.log('[Category] 加入购物车:', payload);
  uni.showToast({
    title: '已加入购物车',
    icon: 'success'
  });
};
</script>

<style lang="scss" scoped>
/* 引入 uni.scss 变量 */
@import '@/uni.scss';

/* 1. Header */
.header {
  /* --- 🔧 顶部距离调整 (MANUAL ADJUSTMENT) 🔧 --- */
  $header-top-spacing: 20px;

  height: calc(44px + $header-top-spacing); 
  padding-top: $header-top-spacing; 
  
  /* PWA环境安全区域 (可选，如果不需要可以注释掉) */
  @supports (padding-top: env(safe-area-inset-top)) {
    // height: calc(44px + env(safe-area-inset-top));
    // padding-top: env(safe-area-inset-top);
  }

  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-left: 20px;
  padding-right: 20px;
  z-index: 99;
  border-bottom: 1px solid rgba(243, 244, 246, 0.5);
  background-color: rgba(255, 255, 255, 0.95);
  // backdrop-filter: blur(10px); // Might not work in embedded view without container support

  .header-title {
    font-family: $nomad-font-serif;
    font-weight: bold;
    font-size: 18px;
    letter-spacing: 0.05em;
    font-style: italic;
    color: $nomad-black;
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 16px;

    .search-bar {
      display: flex;
      align-items: center;
      background-color: $nomad-gray-50;
      padding: 6px 12px;
      border-radius: 9999px;
      transition: all 0.3s ease;
      
      .icon {
        color: $nomad-gray-400;
        font-size: 16px;
        display: flex;
      }
      // .search-icon-sm 样式已移除（无需特别调整）
      
      .search-placeholder {
        font-size: 12px;
        color: $nomad-gray-400;
        margin-left: 6px;
        font-weight: 500;
      }
    }

    .cart-icon {
      position: relative;
      color: $nomad-gray-800;
      font-size: 20px;
      display: flex;

      .badge {
        position: absolute;
        top: -4px;
        right: -4px;
        background-color: $nomad-black;
        color: white;
        font-size: 9px;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
      }
    }
  }
}

/* 2. Layout */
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
  background-color: $nomad-gray-50;
  height: 100%;
  border-right: 1px solid $nomad-gray-100;
  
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
      background-color: $nomad-white;
      
      .sidebar-text {
        font-weight: bold;
        color: $nomad-black;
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
      background-color: $nomad-black;
    }

    .sidebar-text {
      font-size: 12px;
      color: $nomad-gray-400;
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
  background-color: $nomad-white;
}

.content-wrapper {
  padding: 20px;
  padding-bottom: 80px; /* Safe space */
}

/* View 1: All Categories Grid */
.all-categories-view {
  .loading-text {
    text-align: center;
    color: $nomad-gray-400;
    font-size: 14px;
    padding: 40px 0;
  }

  .section-title {
    font-family: $nomad-font-serif;
    font-size: 18px;
    font-weight: bold;
    color: $nomad-black;
    margin-bottom: 24px;
  }

  .category-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
    
    .category-card {
      background-color: $nomad-gray-50;
      padding: 12px;
      transition: all 0.3s;
      
      &:active {
        opacity: 0.9;
      }

      .card-header {
        margin-bottom: 8px;
        
        .cat-name {
          font-size: 12px;
          font-weight: bold;
          color: $nomad-black;
          margin-bottom: 2px;
        }
        
        .cat-en-name {
          font-size: 10px;
          font-family: $nomad-font-serif;
          font-style: italic;
          color: $nomad-gray-400;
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
          color: $nomad-gray-500;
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
    background-color: $nomad-gray-900;
    margin-bottom: 32px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    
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
        font-family: $nomad-font-serif;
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
      color: $nomad-black;
      margin-bottom: 16px;
      letter-spacing: 0.1em;
      display: flex;
      align-items: center;
      text-transform: uppercase;
      
      .line-marker {
        width: 16px;
        height: 1px;
        background-color: $nomad-black;
        margin-right: 8px;
        
        &.gray {
          background-color: $nomad-gray-300;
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
        background-color: $nomad-gray-50;
        overflow: hidden;
        border: 1px solid $nomad-gray-100;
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
          color: $nomad-gray-600;
        }
      }
      
      .sub-name {
        font-size: 10px;
        color: $nomad-gray-500;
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
      // border-bottom: 1px solid $nomad-gray-50; // Optional divider
      
      .prod-img-box {
        width: 80px;
        height: 96px;
        background-color: $nomad-gray-100;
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
        border-bottom: 1px solid $nomad-gray-50;
        padding-bottom: 16px;
        padding-right: 8px;
        
        .prod-title {
          font-size: 12px;
          font-weight: bold;
          color: $nomad-black;
          letter-spacing: 0.05em;
          margin-bottom: 4px;
        }
        
        .prod-desc {
          font-size: 10px;
          color: $nomad-gray-400;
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
            font-family: $nomad-font-serif;
            font-weight: bold;
            font-size: 14px;
            color: $nomad-black;
          }
          
          .add-btn {
            width: 24px;
            height: 24px;
            border-radius: 50%;
            background-color: transparent;
            border: 1px solid $nomad-gray-200;
            color: $nomad-black;
            padding: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            
            &:active {
              background-color: $nomad-black;
              color: white;
            }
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
