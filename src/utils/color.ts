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
    '白红': '#FFF0F0'
}

/**
 * 根据颜色名称获取十六进制颜色值
 * @param name 颜色名称
 * @returns 十六进制颜色值或默认灰色
 */
export function getColorHex(name: string): string {
    return colorMap[name] || '#EEEEEE'
}

/**
 * 判断是否为渐变色
 * @param colorValue 颜色值
 */
export function isGradient(colorValue: string): boolean {
    return colorValue.includes('gradient')
}
