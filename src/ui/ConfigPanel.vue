<script setup lang="ts">
import { ref, computed } from 'vue'
import { Slider, Toggle, SubTabs } from '@bg-effects/shared'
import zhCN from '../locales/zh-CN.json'
import en from '../locales/en.json'
import type { AuroraProps } from '../types'

const props = defineProps<{
  lang?: 'zh-CN' | 'en'
}>()

const config = defineModel<AuroraProps>('config', { required: true })

const activeTab = ref<'basic' | 'interaction'>('basic')

defineExpose({
  activeTab,
})

const i18n: Record<string, any> = {
  'zh-CN': zhCN,
  'en': en,
}

const t = (path: string) => {
  const dict = i18n[props.lang || 'zh-CN']
  return path.split('.').reduce((obj: any, key) => obj?.[key], dict) || path
}

interface SubTabItem {
  id: string
  label: string
}

const subTabs = computed((): SubTabItem[] => [
  { id: 'basic', label: t('tabs.basic') },
  { id: 'interaction', label: t('tabs.interaction') },
])
</script>

<template>
  <div class="flex flex-col gap-6 text-white/90">
    <SubTabs v-model="activeTab" :tabs="subTabs" />

    <div class="flex flex-col gap-6 p-1 pointer-events-auto overflow-y-auto max-h-[400px] custom-scrollbar pr-2">
      <div v-if="activeTab === 'basic'" class="flex flex-col gap-6">
        <Slider
          v-model="config.speed"
          :label="t('labels.speed')"
          :min="0"
          :max="3"
          :step="0.1"
        />
        <Slider
          v-model="config.brightness"
          :label="t('labels.brightness')"
          :min="0.5"
          :max="3"
          :step="0.1"
        />
      </div>

      <div v-if="activeTab === 'interaction'" class="flex flex-col gap-6">
        <Toggle
          v-model="config.interactive"
          :label="t('labels.interactive')"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.2);
}
</style>
