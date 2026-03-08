import { generateRandomPalette, rand } from '@bg-effects/shared'
import type { EffectMeta } from '@bg-effects/core'
import type { AuroraProps } from './types'

export const meta: EffectMeta<AuroraProps> = {
  id: 'aurora',
  name: {
    en: 'Aurora',
    'zh-CN': '极光',
  },
  category: 'nature',
  version: '1.0.0',
  defaultConfig: {
    debug: false,
    lang: 'zh-CN',
    speed: 1.0,
    brightness: 1.8,
    interactive: true,
    color1: '#7aa2f7',
    color2: '#bb9af7',
  },
  randomize: (current, tab?) => {
    const result = { ...current }
    const colors = generateRandomPalette(2)
    if (!tab || tab === 'basic') {
      result.speed = rand(0.2, 2.5)
      result.brightness = rand(0.8, 2.6)
      result.color1 = colors[0]
      result.color2 = colors[1]
    }
    if (!tab || tab === 'interaction') {
      result.interactive = Math.random() > 0.3
    }
    return result
  },
}
