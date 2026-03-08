<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, computed } from 'vue'
import { DebugShell } from '@bg-effects/debug-ui'
import { defu } from 'defu'
import { meta } from './meta'
import type { AuroraProps, AuroraEngineConfig } from './types'
import { AuroraEngine } from './engine/AuroraEngine'
import ConfigPanel from './ui/ConfigPanel.vue'

const props = defineProps<AuroraProps>()

const config = ref<AuroraProps>(defu(props, meta.defaultConfig) as AuroraProps)
const internalLang = ref<'zh-CN' | 'en'>(config.value.lang || 'zh-CN')

watch(() => props, (newProps) => {
  if (!props.debug) {
    config.value = defu(newProps, meta.defaultConfig) as AuroraProps
  }
}, { deep: true })

const configPanelRef = ref<any>(null)
const containerRef = ref<HTMLElement | null>(null)
let engine: AuroraEngine | null = null

const engineInterface = computed(() => ({
  pause: () => engine?.pause(),
  resume: () => engine?.resume(),
  restart: () => engine?.restart(),
}))

const handleRandomize = () => {
  if (meta.randomize) {
    const currentTab = configPanelRef.value?.activeTab
    const tabValue = typeof currentTab === 'object' && currentTab?.value ? currentTab.value : currentTab
    const randomized = meta.randomize(config.value, tabValue)
    config.value = {
      ...randomized,
      debug: config.value.debug,
      lang: config.value.lang,
    }
  }
}

const effectiveConfig = computed(() => (props.debug ? config.value : props))

const resolveEngineConfig = (source: AuroraProps): AuroraEngineConfig => ({
  speed: source.speed ?? meta.defaultConfig.speed,
  brightness: source.brightness ?? meta.defaultConfig.brightness,
  interactive: source.interactive ?? meta.defaultConfig.interactive,
  color1: source.color1 ?? meta.defaultConfig.color1,
  color2: source.color2 ?? meta.defaultConfig.color2,
})

watch(effectiveConfig, (newConfig) => {
  if (!engine) return
  engine.updateConfig(resolveEngineConfig(defu(newConfig, meta.defaultConfig) as AuroraProps))
}, { deep: true })

onMounted(() => {
  if (!containerRef.value) return
  const resolved = defu(effectiveConfig.value, meta.defaultConfig) as AuroraProps
  engine = new AuroraEngine(containerRef.value, resolveEngineConfig(resolved))
})

onUnmounted(() => {
  engine?.destroy()
  engine = null
})
</script>

<template>
  <div ref="containerRef" :class="['relative w-full h-full overflow-hidden', className]">
    <DebugShell
      v-if="debug"
      v-model:config="config"
      v-model:lang="internalLang"
      :meta="meta"
      :engine="engineInterface"
      @randomize="handleRandomize"
    >
      <template #settings>
        <ConfigPanel
          ref="configPanelRef"
          v-model:config="config"
          :lang="internalLang"
        />
      </template>
    </DebugShell>
  </div>
</template>
