export interface AuroraProps {
  debug?: boolean
  lang?: 'zh-CN' | 'en'
  className?: string
  speed?: number
  brightness?: number
  interactive?: boolean
  color1?: string
  color2?: string
}

export interface AuroraEngineConfig {
  speed: number
  brightness: number
  interactive: boolean
  color1?: string
  color2?: string
}
