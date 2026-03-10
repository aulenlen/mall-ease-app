/**
 * 省市区数据工具
 * 基于 china-area-data 提供三级联动数据
 */
import areaData from 'china-area-data'

interface RegionItem {
  code: string
  name: string
}

const data = areaData as Record<string, Record<string, string>>

/** 获取所有省份 */
export function getProvinces(): RegionItem[] {
  const provinces = data['86'] || {}
  return Object.entries(provinces).map(([code, name]) => ({ code, name }))
}

/** 获取省下面的城市 */
export function getCities(provinceCode: string): RegionItem[] {
  const cities = data[provinceCode] || {}
  return Object.entries(cities).map(([code, name]) => ({ code, name }))
}

/** 获取市下面的区县 */
export function getDistricts(cityCode: string): RegionItem[] {
  const districts = data[cityCode] || {}
  return Object.entries(districts).map(([code, name]) => ({ code, name }))
}

/** 根据名称查找省的 code */
export function findProvinceCode(name: string): string {
  const provinces = data['86'] || {}
  for (const [code, n] of Object.entries(provinces)) {
    if (n === name) return code
  }
  return ''
}

/** 根据名称查找市的 code（在指定省下） */
export function findCityCode(provinceCode: string, name: string): string {
  const cities = data[provinceCode] || {}
  for (const [code, n] of Object.entries(cities)) {
    if (n === name) return code
  }
  return ''
}

/**
 * 获取 multiSelector picker 需要的三列数据
 * 返回 [省名数组, 市名数组, 区名数组]
 */
export function getPickerColumns(
  provinceIndex: number,
  cityIndex: number
): [string[], string[], string[]] {
  const provinces = getProvinces()
  const provinceNames = provinces.map((p) => p.name)

  const safePI = Math.min(Math.max(provinceIndex, 0), provinces.length - 1)
  const cities = provinces[safePI] ? getCities(provinces[safePI].code) : []
  const cityNames = cities.length ? cities.map((c) => c.name) : ['']

  const safeCI = Math.min(Math.max(cityIndex, 0), cities.length - 1)
  const districts = cities[safeCI] ? getDistricts(cities[safeCI].code) : []
  const districtNames = districts.length ? districts.map((d) => d.name) : ['']

  return [provinceNames, cityNames, districtNames]
}

/**
 * 根据省市区名称反查索引 [provinceIdx, cityIdx, districtIdx]
 */
export function findRegionIndexes(
  province: string,
  city: string,
  district: string
): [number, number, number] {
  const provinces = getProvinces()
  const pi = provinces.findIndex((p) => p.name === province)
  if (pi < 0) return [0, 0, 0]

  const cities = getCities(provinces[pi].code)
  const ci = cities.findIndex((c) => c.name === city)
  if (ci < 0) return [pi, 0, 0]

  const districts = getDistricts(cities[ci].code)
  const di = districts.findIndex((d) => d.name === district)

  return [pi, Math.max(ci, 0), Math.max(di, 0)]
}
