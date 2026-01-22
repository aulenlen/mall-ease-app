/**
 * 商品详情 API 类型定义
 */

// ===== SKU 相关类型 =====

/** SKU 基础信息 - 对应 SkuBasicInfo */
export interface SkuBasicInfo {
    id: number              // SKU ID
    skuCode?: string        // SKU编码
    attrValues?: string     // SKU属性值（JSON格式，后端字段：attrValues）
    pic?: string            // SKU图片URL
    enableStatus: number    // 启用状态: 0-禁用, 1-启用
}

/** SKU 价格信息 - 对应 SkuPriceInfo */
export interface SkuPriceInfo {
    price: number           // SKU售价
    originalPrice?: number  // 市场价
}

/** SKU 促销信息 - 对应 SkuPromotionInfo */
export interface SkuPromotionInfo {
    type: number            // 促销类型: 0-无, 1-促销价, 2-会员价, 3-阶梯价, 4-满减, 5-限时购
    price?: number          // 促销价格
    startTime?: string      // 促销开始时间
    endTime?: string        // 促销结束时间
    perLimit?: number       // 活动限购数量
}

/** SKU 会员权益 - 对应 SkuBenefitInfo */
export interface SkuBenefitInfo {
    giftPoint?: number      // 赠送积分
    giftGrowth?: number     // 赠送成长值
}

/** SKU 配置信息 - 对应 SkuConfigInfo */
export interface SkuConfigInfo {
    lowStock?: number       // 库存预警值
}

/** SKU 聚合信息 - 对应 SkuInfo */
export interface SkuInfo {
    basic: SkuBasicInfo
    price: SkuPriceInfo
    promotion?: SkuPromotionInfo
    benefit?: SkuBenefitInfo
    config?: SkuConfigInfo
}

// ===== SPU 相关类型 =====

/** SPU 基础信息 - 对应 SpuBasicInfo */
export interface SpuBasicInfo {
    id: number                  // SPU ID
    spuCode?: string            // SPU编码
    name: string                // SPU名称
    subTitle?: string           // 副标题
    description?: string        // SPU描述
    keywords?: string           // 关键字
    pic: string                 // SPU主图URL
    albumPicList?: string[]     // 画册图片列表
    unit?: string               // 单位
    weight?: number             // 商品重量（克）
    publishStatus: number       // 上架状态: 0-下架, 1-上架
    newStatus?: number          // 新品状态: 0-不是新品, 1-新品
    recommendStatus?: number    // 推荐状态: 0-不推荐, 1-推荐
    sort?: number               // 排序
}

/** SPU 详情信息 - 对应 SpuDetailInfo */
export interface SpuDetailInfo {
    detailTitle?: string        // 详情标题
    detailDesc?: string         // 详情描述（摘要）
    serviceList?: string[]      // 产品服务列表
    freightTemplateId?: number  // 运费模板ID
    totalSale?: number          // 总销量
    minPrice: number            // 最低价格
    maxPrice?: number           // 最高价格
    totalStock?: number         // 总库存（快照值）
}

// ===== 品牌和分类 =====

/** 品牌信息 - 对应 BrandInfo */
export interface BrandInfo {
    id: number
    name: string
    logo?: string
}

/** 分类信息 - 对应 CategoryInfo */
export interface CategoryInfo {
    id: number
    name: string
    categoryIds?: string  // 分类路径
}

/** 满减规则 - 对应 FullReductionInfo */
export interface FullReductionInfo {
    fullPrice: number
    reducePrice: number
}

// ===== 商品详情 API 响应 =====

/** 商品详情 VO - 对应 ProductVO */
export interface ProductVO {
    spuBasic: SpuBasicInfo
    spuDetail: SpuDetailInfo
    brand?: BrandInfo
    category?: CategoryInfo
    skuList: SkuInfo[]
    fullReductionList?: FullReductionInfo[]
    cacheTime?: number
    version?: number
    // 便捷方法对应的字段（后端 getId() / getName()）
    id?: number
    name?: string
}

// ===== 规格解析辅助类型 =====

/** 解析后的规格值 */
export interface ParsedSpecValue {
    specName: string   // 规格名称，如"颜色"、"尺码"
    specValue: string  // 规格值，如"黑色"、"XL"
}

/** 规格选项（用于 UI 展示） */
export interface SpecOptionGroup {
    name: string       // 规格名称
    values: string[]   // 规格值列表
}

// ===== UI 层使用的商品详情结构 =====

/** 图文详情区块（前端生成） */
export interface DetailSection {
    type: 'header' | 'feature' | 'usage'
    img: string
    title: string
    text: string
}

/** UI 层商品详情结构（转换自 ProductVO） */
export interface ProductDetail {
    id: number
    name: string
    price: number
    originalPrice?: number
    images: string[]
    description: string
    categoryName: string
    specs: { name: string; colorHex: string }[]
    sizes: string[]
    params: Record<string, string>
    detailSections: DetailSection[]
    rating: number
    reviewCount: number
    // 扩展字段（保留原始数据供业务使用）
    skuList?: SkuInfo[]
    brandName?: string
    subTitle?: string
    minPrice?: number
    maxPrice?: number
    totalSale?: number
    totalStock?: number
    serviceList?: string[]
}

/** 推荐商品（简化版） */
export interface RecommendProduct {
    id: number
    name: string
    price: number
    image: string
    categoryName: string
}
