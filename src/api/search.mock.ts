/**
 * 搜索功能 Mock 数据
 * 包含完整的商品数据（含 specs、params）
 */
import type { SearchProductVO } from './search.types'

/**
 * 热门搜索关键词
 */
export const mockHotSearches = [
    '真丝睡衣',
    '机械键盘',
    '香薰蜡烛',
    '阔腿裤',
    '咖啡豆',
    '蓝牙耳机'
]

/**
 * Mock 商品数据（含 params 属性）
 */
export const mockSearchProducts: SearchProductVO[] = [
    // ==================== 女装 ====================
    {
        spuId: 1001,
        name: '重磅纯棉T恤',
        subTitle: '300g重磅纯棉，亲肤透气，宽松版型',
        pic: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400',
        categoryId: 1,
        categoryName: '女装',
        minPrice: 129,
        sale: 2580,
        specValues: ['白色', '黑色', '灰色', 'S', 'M', 'L', 'XL'],
        params: { material: '纯棉', season: '夏季', style: '基础大众' }
    },
    {
        spuId: 1002,
        name: '羊毛混纺大衣',
        subTitle: '双面呢工艺，保暖有型，经典翻领',
        pic: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400',
        categoryId: 1,
        categoryName: '女装',
        minPrice: 1599,
        sale: 856,
        specValues: ['驼色', '黑色', 'M', 'L', 'XL'],
        params: { material: '羊毛', season: '冬季', style: '商务正装' }
    },
    {
        spuId: 1004,
        name: '法式复古连衣裙',
        subTitle: '碎花印花，收腰设计，浪漫优雅',
        pic: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=400',
        categoryId: 1,
        categoryName: '女装',
        minPrice: 459,
        sale: 1230,
        specValues: ['碎花', 'S', 'M', 'L'],
        params: { style: '法式', pattern: '碎花' }
    },
    {
        spuId: 1006,
        name: '高腰直筒牛仔裤',
        subTitle: '经典水洗，修饰腿型，舒适弹力',
        pic: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=400',
        categoryId: 1,
        categoryName: '女装',
        minPrice: 329,
        sale: 3420,
        specValues: ['浅蓝', '深蓝', '26', '27', '28', '29'],
        params: { material: '牛仔', fit: '直筒' }
    },

    // ==================== 男装 ====================
    {
        spuId: 1003,
        name: '日系工装休闲裤',
        subTitle: '耐磨面料，多口袋设计，机能风',
        pic: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=400',
        categoryId: 2,
        categoryName: '男装',
        minPrice: 299,
        sale: 1560,
        specValues: ['军绿', '卡其', 'S', 'M', 'L', 'XL'],
        params: { material: '棉涤', style: '机能' }
    },
    {
        spuId: 1005,
        name: '美利奴羊毛衫',
        subTitle: '100%美利奴羊毛，细腻柔软，可机洗',
        pic: 'https://images.unsplash.com/photo-1620799140408-ed5341cd2431?w=400',
        categoryId: 2,
        categoryName: '男装',
        minPrice: 599,
        sale: 780,
        specValues: ['藏青', '浅灰', 'M', 'L', 'XL', 'XXL'],
        params: { material: '羊毛', season: '春秋' }
    },
    {
        spuId: 1007,
        name: '商务免烫衬衫',
        subTitle: '抗皱面料，挺括有型，商务通勤',
        pic: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400',
        categoryId: 2,
        categoryName: '男装',
        minPrice: 399,
        sale: 2100,
        specValues: ['白色', '浅蓝', '39', '40', '41', '42'],
        params: { style: '商务', occasion: '通勤' }
    },

    // ==================== 家居 ====================
    {
        spuId: 2001,
        name: '手作粗陶咖啡杯',
        subTitle: '景德镇匠人手作，温润质感，独一无二',
        pic: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=400',
        categoryId: 3,
        categoryName: '家居',
        minPrice: 129,
        sale: 650,
        specValues: ['粗陶', '300ml'],
        params: { material: '粗陶', style: '日式' }
    },
    {
        spuId: 2002,
        name: '日式枯山水香插',
        subTitle: '黄铜材质，静心凝神，禅意空间',
        pic: 'https://images.unsplash.com/photo-1602825419097-361591492923?w=400',
        categoryId: 3,
        categoryName: '家居',
        minPrice: 299,
        sale: 320,
        specValues: ['黄铜'],
        params: { material: '黄铜', style: '禅意' }
    },
    {
        spuId: 2003,
        name: '极简落地灯',
        subTitle: '柔光护眼，氛围营造神器，极简线条',
        pic: 'https://images.unsplash.com/photo-1507473888900-52e1ad1d1535?w=400',
        categoryId: 3,
        categoryName: '家居',
        minPrice: 699,
        sale: 450,
        specValues: ['暖光', '160cm'],
        params: { style: '极简' }
    },
    {
        spuId: 2004,
        name: '全棉针织四件套',
        subTitle: 'A类母婴级棉，裸睡神器，亲肤透气',
        pic: 'https://images.unsplash.com/photo-1631679706909-1844bbd07221?w=400',
        categoryId: 3,
        categoryName: '家居',
        minPrice: 499,
        sale: 980,
        specValues: ['浅灰', '米白', '1.5m', '1.8m'],
        params: { material: '纯棉' }
    },
    {
        spuId: 2005,
        name: '设计师款休闲椅',
        subTitle: '人体工学设计，进口白蜡木，舒适久坐',
        pic: 'https://images.unsplash.com/photo-1592078615290-033ee584e267?w=400',
        categoryId: 3,
        categoryName: '家居',
        minPrice: 2499,
        sale: 120,
        specValues: ['胡桃色'],
        params: { material: '胡桃木', style: '极简' }
    },

    // ==================== 数码 ====================
    {
        spuId: 3001,
        name: '机械键盘 Pro',
        subTitle: 'Gasket结构，麻将音，三模连接，RGB背光',
        pic: 'https://images.unsplash.com/photo-1587829741301-dc798b91add1?w=400',
        categoryId: 4,
        categoryName: '数码',
        minPrice: 899,
        sale: 1280,
        specValues: ['白光', 'RGB', '87键', '98键'],
        params: { style: '科技' }
    },
    {
        spuId: 3002,
        name: '降噪蓝牙耳机',
        subTitle: '40dB深度降噪，30小时续航，HiFi音质',
        pic: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
        categoryId: 4,
        categoryName: '数码',
        minPrice: 1299,
        sale: 2350,
        specValues: ['银色', '黑色'],
        params: { style: '极简' }
    },
    {
        spuId: 3003,
        name: '便携蓝牙音箱',
        subTitle: '360度环绕音效，IPX7防水，户外必备',
        pic: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400',
        categoryId: 4,
        categoryName: '数码',
        minPrice: 399,
        sale: 1560,
        specValues: ['黑色', '蓝色'],
        params: { style: '户外' }
    },
    {
        spuId: 3004,
        name: '智能无线充电座',
        subTitle: '三合一充电，极简设计，支持快充',
        pic: 'https://images.unsplash.com/photo-1616422285623-13ff0162193c?w=400',
        categoryId: 4,
        categoryName: '数码',
        minPrice: 259,
        sale: 890,
        specValues: ['白色'],
        params: { style: '极简' }
    },
    {
        spuId: 3005,
        name: '复古微单相机包',
        subTitle: '防水帆布，植鞣牛皮，多隔层设计',
        pic: 'https://images.unsplash.com/photo-1552062630-36324a3574d6?w=400',
        categoryId: 4,
        categoryName: '数码',
        minPrice: 350,
        sale: 420,
        specValues: ['卡其'],
        params: { style: '复古', material: '帆布' }
    },

    // ==================== 美妆 ====================
    {
        spuId: 4001,
        name: '焕颜精华液',
        subTitle: '夜间修护，焕发肌肤光彩，淡化细纹',
        pic: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400',
        categoryId: 5,
        categoryName: '美妆',
        minPrice: 420,
        sale: 1850,
        specValues: ['30ml', '50ml'],
        brandName: 'Aesop'
    },
    {
        spuId: 4002,
        name: '丝绒哑光唇釉',
        subTitle: '高级雾面，持久显色，不拔干',
        pic: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=400',
        categoryId: 5,
        categoryName: '美妆',
        minPrice: 220,
        sale: 3200,
        specValues: ['#01', '#02']
    },
    {
        spuId: 4003,
        name: '木质调香水',
        subTitle: '沉稳雪松，清冷檀香，留香持久',
        pic: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=400',
        categoryId: 5,
        categoryName: '美妆',
        minPrice: 680,
        sale: 560,
        specValues: ['50ml', '100ml']
    },

    // ==================== 箱包 ====================
    {
        spuId: 5001,
        name: '复古真皮周末包',
        subTitle: '头层植鞣牛皮，随时间沉淀色泽',
        pic: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400',
        categoryId: 6,
        categoryName: '箱包',
        minPrice: 1299,
        sale: 280,
        specValues: ['棕色', '黑色'],
        params: { material: '牛皮', style: '复古' }
    },
    {
        spuId: 5002,
        name: '极简通勤托特包',
        subTitle: '大容量，防水尼龙，轻便耐用',
        pic: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400',
        categoryId: 6,
        categoryName: '箱包',
        minPrice: 499,
        sale: 1560,
        specValues: ['黑色'],
        params: { material: '尼龙', style: '极简', occasion: '通勤' }
    },

    // ==================== 配饰 ====================
    {
        spuId: 5005,
        name: '极简石英腕表',
        subTitle: '日本机芯，蓝宝石镜面，极简表盘',
        pic: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=400',
        categoryId: 7,
        categoryName: '配饰',
        minPrice: 899,
        sale: 680,
        specValues: ['黑带', '棕带', '40mm'],
        params: { style: '极简' }
    },
    {
        spuId: 5006,
        name: '纯钛光学眼镜',
        subTitle: '超轻材质，佩戴舒适，修饰脸型',
        pic: 'https://images.unsplash.com/photo-1577803645773-f96470509666?w=400',
        categoryId: 7,
        categoryName: '配饰',
        minPrice: 699,
        sale: 450,
        specValues: ['银色', '枪色'],
        params: { material: '钛合金' }
    },
    {
        spuId: 5007,
        name: '巴洛克珍珠耳环',
        subTitle: '天然异形珍珠，18K金配件，法式优雅',
        pic: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400',
        categoryId: 7,
        categoryName: '配饰',
        minPrice: 320,
        sale: 890,
        specValues: ['金色'],
        params: { material: '珍珠', style: '法式' }
    },

    // ==================== 鞋履 ====================
    {
        spuId: 5003,
        name: '复古运动鞋',
        subTitle: '经典复古造型，柔软脚感，百搭休闲',
        pic: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
        categoryId: 8,
        categoryName: '鞋履',
        minPrice: 599,
        sale: 2100,
        specValues: ['白绿', '白红', '39', '40', '41', '42', '43', '44'],
        params: { style: '复古' }
    },
    {
        spuId: 5004,
        name: '切尔西短靴',
        subTitle: '进口牛皮，手工缝制，英伦风范',
        pic: 'https://images.unsplash.com/photo-1605732562742-3bce4cae695d?w=400',
        categoryId: 8,
        categoryName: '鞋履',
        minPrice: 899,
        sale: 560,
        specValues: ['黑色', '39', '40', '41', '42', '43', '44'],
        params: { material: '牛皮', style: '英伦' }
    },

    // ==================== 美食 ====================
    {
        spuId: 6001,
        name: '手冲咖啡壶套装',
        subTitle: '包含手冲壶、滤杯、分享壶，入门首选',
        pic: 'https://images.unsplash.com/photo-1544719576-9c4212920d49?w=400',
        categoryId: 9,
        categoryName: '美食',
        minPrice: 450,
        sale: 380,
        specValues: ['黑色']
    },
    {
        spuId: 6002,
        name: '精品挂耳咖啡',
        subTitle: '阿拉比卡豆，中深烘焙，油脂丰富',
        pic: 'https://images.unsplash.com/photo-1559496417-e7f25cb247f3?w=400',
        categoryId: 9,
        categoryName: '美食',
        minPrice: 89,
        sale: 5600,
        specValues: ['10包入', '混合口味']
    },

    // ==================== 办公 ====================
    {
        spuId: 6003,
        name: '实木桌面收纳盒',
        subTitle: '黑胡桃木，榫卯结构，桌面整洁有序',
        pic: 'https://images.unsplash.com/photo-1510137600163-2729bc699b0b?w=400',
        categoryId: 10,
        categoryName: '办公',
        minPrice: 159,
        sale: 720,
        specValues: ['胡桃木', '双层'],
        params: { material: '胡桃木' }
    },
    {
        spuId: 6004,
        name: 'LAMY 狩猎者钢笔',
        subTitle: '德国制造，书写顺滑，经典设计',
        pic: 'https://images.unsplash.com/photo-1585336261022-680e295ce3fe?w=400',
        categoryId: 10,
        categoryName: '办公',
        minPrice: 180,
        sale: 1280,
        specValues: ['磨砂黑', '极光蓝', 'F尖', 'EF尖'],
        params: { style: '商务' }
    },
    // ==================== 新增 Mock 数据 ====================
    {
        spuId: 7001,
        name: '极简白噪音助眠仪',
        subTitle: '自然音效，定是关闭，提升睡眠质量',
        pic: 'https://images.unsplash.com/photo-1522273400909-fd1a8f77637e?w=400',
        categoryId: 3,
        categoryName: '家居',
        minPrice: 199,
        sale: 4500,
        specValues: ['白色'],
        params: { style: '极简' }
    },
    {
        spuId: 7002,
        name: '复古黑胶唱片机',
        subTitle: '一体式音响，蓝牙连接，怀旧经典',
        pic: 'https://images.unsplash.com/photo-1594988291244-934af796bc9d?w=400',
        categoryId: 4,
        categoryName: '数码',
        minPrice: 2499,
        sale: 120,
        specValues: ['木纹'],
        params: { style: '复古' }
    },
    {
        spuId: 7003,
        name: '手工编织草编包',
        subTitle: '天然材质，度假风情，容量大',
        pic: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400',
        categoryId: 6,
        categoryName: '箱包',
        minPrice: 159,
        sale: 2300,
        specValues: ['原色', '卡其'],
        params: { style: '度假' }
    },
    {
        spuId: 7004,
        name: '日式粗陶花瓶',
        subTitle: '禅意插花，古朴质感，装饰摆件',
        pic: 'https://images.unsplash.com/photo-1581539250439-c96689b516dd?w=400',
        categoryId: 3,
        categoryName: '家居',
        minPrice: 89,
        sale: 560,
        specValues: ['大号', '中号'],
        params: { style: '日式' }
    },
    {
        spuId: 7005,
        name: '极简纯棉四件套',
        subTitle: '60支长绒棉，贡缎工艺，丝般顺滑',
        pic: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=400',
        categoryId: 3,
        categoryName: '家居',
        minPrice: 399,
        sale: 1200,
        specValues: ['白色', '灰色', '1.8m'],
        params: { material: '纯棉' }
    },
    {
        spuId: 7006,
        name: '智能温控手冲壶',
        subTitle: '精准控温，天鹅颈壶嘴，注水稳定',
        pic: 'https://images.unsplash.com/photo-1510137600163-2729bc699b0b?w=400',
        categoryId: 9,
        categoryName: '美食',
        minPrice: 599,
        sale: 890,
        specValues: ['黑色', '白色']
    },
    {
        spuId: 7007,
        name: '便携胶囊咖啡机',
        subTitle: '一键萃取，兼容多品牌胶囊，小巧便携',
        pic: 'https://images.unsplash.com/photo-1544719576-9c4212920d49?w=400',
        categoryId: 9,
        categoryName: '美食',
        minPrice: 499,
        sale: 3400,
        specValues: ['红色', '黑色']
    },
    {
        spuId: 7008,
        name: '全光谱护眼台灯',
        subTitle: '还原自然光，无蓝光危害，专注学习',
        pic: 'https://images.unsplash.com/photo-1507473888900-52e1ad1d1535?w=400',
        categoryId: 10,
        categoryName: '办公',
        minPrice: 329,
        sale: 5600,
        specValues: ['白色']
    },
    {
        spuId: 7009,
        name: '人体工学办公椅',
        subTitle: '多维调节，透气网布，久坐不累',
        pic: 'https://images.unsplash.com/photo-1592078615290-033ee584e267?w=400',
        categoryId: 10,
        categoryName: '办公',
        minPrice: 1299,
        sale: 450,
        specValues: ['黑色', '灰色'],
        params: { style: '商务' }
    },
    {
        spuId: 7010,
        name: '纯银莫比乌斯环戒指',
        subTitle: 'S925纯银，寓意永恒，情侣对戒',
        pic: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400',
        categoryId: 7,
        categoryName: '配饰',
        minPrice: 159,
        sale: 8900,
        specValues: ['男戒', '女戒'],
        params: { material: '银' }
    },
    {
        spuId: 7011,
        name: '法式复古珍珠项链',
        subTitle: '淡水珍珠，优雅气质，百搭单品',
        pic: 'https://images.unsplash.com/photo-1599643478518-17488fbbcd75?w=400',
        categoryId: 7,
        categoryName: '配饰',
        minPrice: 299,
        sale: 1500,
        specValues: ['38cm', '42cm'],
        params: { style: '法式' }
    },
    {
        spuId: 7012,
        name: '真丝眼罩',
        subTitle: '100%桑蚕丝，双面真丝，遮光透气',
        pic: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400',
        categoryId: 3,
        categoryName: '家居',
        minPrice: 89,
        sale: 2100,
        specValues: ['香槟金', '银灰'],
        params: { material: '真丝' }
    }
]

/**
 * 筛选器配置
 */
export const mockFilterOptions = {
    categories: ['女装', '男装', '家居', '数码', '美妆', '箱包', '配饰', '鞋履'],
    priceRanges: [
        { label: '¥0-300', min: 0, max: 300 },
        { label: '¥300-800', min: 300, max: 800 },
        { label: '¥800+', min: 800, max: 99999 }
    ],
    colors: [
        { label: '黑色', value: '#000000' },
        { label: '白色', value: '#FFFFFF' },
        { label: '灰色', value: '#808080' },
        { label: '驼色', value: '#C19A6B' },
        { label: '藏青', value: '#000080' }
    ],
    brands: ['NOMAD', 'Lululemon', 'Aesop', 'Sony', 'Apple', 'Muji', 'Nike', 'HAY'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL', '均码'],
    materials: ['纯棉', '羊毛', '牛仔', '真丝', '牛皮', '黄铜', '粗陶'],
    styles: ['极简', '商务', '法式', '机能', '复古', '日式']
}
