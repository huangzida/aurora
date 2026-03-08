import Aurora from './Aurora.vue'
import { meta } from './meta'
import en from './locales/en.json'
import zhCN from './locales/zh-CN.json'

export { Aurora, meta }
export type { AuroraProps, AuroraEngineConfig } from './types'

export const locales = {
  en,
  'zh-CN': zhCN,
}
