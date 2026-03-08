# @bg-effects/aurora

[English](./README.md) | [简体中文](./README_CN.md)

带有交互式发光和着色器驱动动画的极光背景特效 V2。

[在线演示](https://huangzida.github.io/aurora/)

---

### 特性

- 🌌 **流畅流动**: 带有星空背景的极光流动效果。
- ⚡ **高性能**: 基于 WebGL 的渲染，自动处理窗口大小调整。
- 🎨 **可配置**: 可调节速度、亮度和颜色。
- 🖱️ **交互式**: 可选的鼠标交互效果。
- 🛠️ **调试模式**: 内置可视化调试面板，方便实时调整。

### 安装

```bash
pnpm add @bg-effects/aurora ogl
```

> **注意**: `ogl` 是一个对等依赖（peer dependency），需要手动安装。

### 使用方法

```vue
<script setup lang="ts">
import { Aurora } from '@bg-effects/aurora'
// 样式由 vite-plugin-css-injected-by-js 自动注入
</script>

<template>
  <div style="width: 100vw; height: 100vh; background: #000;">
    <Aurora
      :speed="1.2"
      :brightness="2.0"
      :interactive="true"
    />
  </div>
</template>
```

### 属性 (Props)

| 属性名 | 类型 | 默认值 | 描述 |
| :--- | :--- | :--- | :--- |
| `speed` | `number` | `1.0` | 动画速度 |
| `brightness` | `number` | `1.8` | 亮度强度 |
| `interactive` | `boolean` | `true` | 启用鼠标交互 |
| `color1` | `string` | `'#7aa2f7'` | 主极光颜色 |
| `color2` | `string` | `'#bb9af7'` | 次极光颜色 |
| `debug` | `boolean` | `false` | 启用调试面板 |
| `lang` | `'zh-CN' \| 'en'` | `'zh-CN'` | UI 语言 |

### 本地开发

```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev

# 构建库
pnpm build
```

### 许可证

MIT
