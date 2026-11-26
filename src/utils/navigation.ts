import Taro from '@tarojs/taro'
import { casePackageById } from '../data/generated-case-pack'
export const routeToCase = (caseId: string): Promise<unknown> => {
  const pack = casePackageById[caseId]
  if (!pack) return Promise.reject(new Error(`Unknown case: ${caseId}`))
  return Taro.navigateTo({ url: `/case-packs/${pack}/index?id=${encodeURIComponent(caseId)}` })
}
