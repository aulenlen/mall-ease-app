/**
 * Mock 商品详情数据
 * 用于开发阶段测试商品详情页
 */
import type { ProductDetail, RecommendProduct } from './product.types'
import { getColorHex } from '@/utils/color'

/**
 * 根据分类生成不同的图文详情内容
 */
const categoryDetailImages: Record<string, string[]> = {
    '家居': [
        'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800',
        'https://images.unsplash.com/photo-1594040226829-7f251ab46d80?w=800',
        'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800'
    ],
    '数码': [
        'https://images.unsplash.com/photo-1550745165-90c2327a70e2?w=800',
        'https://images.unsplash.com/photo-1468436139062-f60a71c5c892?w=800',
        'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800'
    ],
    '女装': [
        'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800',
        'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800',
        'https://images.unsplash.com/photo-1529139574466-a302d27f3d9c?w=800'
    ],
    '男装': [
        'https://images.unsplash.com/photo-1617137968427-85924c809a22?w=800',
        'https://images.unsplash.com/photo-1593032465175-481ac7f401a0?w=800',
        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800'
    ],
    '美妆': [
        'https://images.unsplash.com/photo-1612817288484-9691c9567299?w=800',
        'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800',
        'https://images.unsplash.com/photo-1596462502278-27bfdd403348?w=800'
    ],
    default: [
        'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800',
        'https://images.unsplash.com/photo-1512314889357-e157c22f938d?w=800',
        'https://images.unsplash.com/photo-1507473888900-52e1ad1d1535?w=800'
    ]
}

/**
 * 生成图文详情区内容
 */
function generateDetailSections(categoryName: string) {
    const images = categoryDetailImages[categoryName] || categoryDetailImages.default
    return [
        {
            type: 'header' as const,
            img: images[0],
            title: 'DESIGN PHILOSOPHY',
            text: 'Designed for the modern lifestyle. Embracing minimalism without compromising on utility.'
        },
        {
            type: 'feature' as const,
            img: images[1],
            title: 'MATERIAL & CRAFTSMANSHIP',
            text: 'Sourced from the finest sustainable materials. Every stitch is a testament to our dedication to quality.'
        },
        {
            type: 'usage' as const,
            img: images[2] || images[0],
            title: 'LIFESTYLE INTEGRATION',
            text: 'Seamlessly blends into your daily routine, elevating the ordinary to the extraordinary.'
        }
    ]
}

/**
 * 根据商品基础信息生成完整的商品详情 Mock 数据
 */
export function generateMockProductDetail(
    id: number,
    name: string,
    price: number,
    image: string,
    categoryName: string = '精选',
    description: string = '精选材质，匠心工艺，为您带来无与伦比的使用体验。'
): ProductDetail {
    // 根据分类生成不同的规格
    const specsByCategory: Record<string, string[]> = {
        '女装': ['白色', '黑色', '灰色', '驼色'],
        '男装': ['藏青', '浅灰', '黑色'],
        '家居': ['暖光', '胡桃色'],
        '数码': ['银色', '黑色', '白色'],
        '美妆': ['30ml', '50ml'],
        default: ['默认']
    }

    const sizesByCategory: Record<string, string[]> = {
        '女装': ['S', 'M', 'L', 'XL'],
        '男装': ['M', 'L', 'XL', 'XXL'],
        '鞋履': ['39', '40', '41', '42', '43', '44'],
        default: ['均码']
    }

    const specNames = specsByCategory[categoryName] || specsByCategory.default
    const sizes = sizesByCategory[categoryName] || sizesByCategory.default

    return {
        id,
        name,
        price,
        originalPrice: Math.round(price * 1.3),
        images: [
            image,
            image.replace('?w=400', '?w=800&q=80'),
            image.replace('?w=400', '?w=600&q=90')
        ],
        description,
        categoryName,
        specs: specNames.map(name => ({
            name,
            colorHex: getColorHex(name)
        })),
        sizes,
        params: {
            Material: 'Imported Premium',
            Origin: 'Design in Milan',
            Warranty: '2 Years',
            Dimensions: 'Standard Fit'
        },
        detailSections: generateDetailSections(categoryName),
        rating: 4.9,
        reviewCount: 128
    }
}

/**
 * Mock 推荐商品列表
 */
export const mockRecommendProducts: RecommendProduct[] = [
    {
        id: 1001,
        name: '重磅纯棉T恤',
        price: 129,
        image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400',
        categoryName: '女装'
    },
    {
        id: 1002,
        name: '羊毛混纺大衣',
        price: 1599,
        image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400',
        categoryName: '女装'
    },
    {
        id: 2001,
        name: '手作粗陶咖啡杯',
        price: 129,
        image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=400',
        categoryName: '家居'
    },
    {
        id: 3002,
        name: '降噪蓝牙耳机',
        price: 1299,
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
        categoryName: '数码'
    }
]
