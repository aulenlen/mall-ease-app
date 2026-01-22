/**
 * 颜色名称到十六进制值的映射
 */
export const colorMap: Record<string, string> = {
    '黑色': '#000000',
    '白色': '#FFFFFF',
    '灰色': '#808080',
    '浅灰': '#D3D3D3',
    '驼色': '#C19A6B',
    '军绿': '#4B5320',
    '卡其': '#F0E68C',
    '藏青': '#000080',
    '浅蓝': '#ADD8E6',
    '深蓝': '#00008B',
    '碎花': '#E6E6FA',
    '黄铜': '#B5A642',
    '暖光': '#FFFACD',
    '胡桃色': '#773F1A',
    '白光': '#F0FFFF',
    'RGB': 'linear-gradient(45deg, #ff0000, #0000ff)',
    '银色': '#C0C0C0',
    '蓝色': '#0000FF',
    '枪色': '#708090',
    '金色': '#FFD700',
    '磨砂黑': '#2F2F2F',
    '极光蓝': '#00FFFF',
    '棕色': '#8B4513',
    '粗陶': '#A67B5B',
    '白绿': '#F0FFF0',
    '白红': '#FFF0F0',

    // 常见基础色补齐（用于适配后端不带“色”后缀的返回）
    '红色': '#FF0000',
    '绿色': '#00A651',
    '粉色': '#FFC0CB'
}

/**
 * 根据颜色名称获取十六进制颜色值
 * @param name 颜色名称
 * @returns 十六进制颜色值或默认灰色
 */
export function getColorHex(name: string): string {
    const normalized = normalizeColorName(name)
    return colorMap[normalized] || '#EEEEEE'
}

/**
 * 颜色名归一化：避免后端与前端字典不一致导致颜色展示失真
 * 典型场景：后端返回“白/黑”，而前端字典是“白色/黑色”
 */
export function normalizeColorName(name: string): string {
    const raw = String(name ?? '').trim()
    if (!raw) return raw

    // 常见单字颜色 → “X色”
    const aliasMap: Record<string, string> = {
        '白': '白色',
        '黑': '黑色',
        '灰': '灰色',
        '红': '红色',
        '蓝': '蓝色',
        '绿': '绿色',
        '银': '银色',
        '金': '金色',
        '粉': '粉色',
        '棕': '棕色'
    }

    // 直接命中
    if (aliasMap[raw]) return aliasMap[raw]

    // 处理 “白色”/“黑色” 等尾缀
    if (raw.endsWith('色')) {
        const maybe = raw.slice(0, -1)
        if (aliasMap[maybe]) return aliasMap[maybe]
    }

    return raw
}

/**
 * 判断是否为渐变色
 * @param colorValue 颜色值
 */
export function isGradient(colorValue: string): boolean {
    return colorValue.includes('gradient')
}
