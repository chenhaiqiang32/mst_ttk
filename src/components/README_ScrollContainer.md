# ScrollContainer 滚动容器组件

一个可复用的 Vue 3 滚动容器组件，支持多种滚动方向和样式配置。

## 功能特性

- ✅ 支持垂直、水平、双向滚动
- ✅ 多种滚动条样式（细滚动条、普通滚动条、隐藏滚动条）
- ✅ 灵活的高度配置（固定值、百分比、calc 计算值）
- ✅ 响应式设计
- ✅ 跨浏览器兼容（Firefox、Chrome、Safari、Edge）
- ✅ TypeScript 支持

## 基本用法

```vue
<template>
  <ScrollContainer height="300px">
    <div v-for="i in 20" :key="i">内容项 {{ i }}</div>
  </ScrollContainer>
</template>

<script setup>
import ScrollContainer from "@/components/ScrollContainer.vue";
</script>
```

## Props 配置

| 属性             | 类型               | 默认值       | 说明                                       |
| ---------------- | ------------------ | ------------ | ------------------------------------------ |
| `height`         | `String \| Number` | `'100%'`     | 容器高度，支持 px、%、calc() 等            |
| `maxHeight`      | `String \| Number` | `null`       | 最大高度                                   |
| `minHeight`      | `String \| Number` | `null`       | 最小高度                                   |
| `direction`      | `String`           | `'vertical'` | 滚动方向：`vertical`、`horizontal`、`both` |
| `showScrollbar`  | `Boolean`          | `true`       | 是否显示滚动条                             |
| `scrollbarStyle` | `String`           | `'thin'`     | 滚动条样式：`thin`、`normal`、`none`       |
| `customClass`    | `String`           | `''`         | 自定义 CSS 类名                            |
| `padding`        | `String \| Number` | `'0'`        | 内边距                                     |
| `margin`         | `String \| Number` | `'0'`        | 外边距                                     |

## 使用示例

### 1. 基础垂直滚动

```vue
<ScrollContainer height="300px">
  <div v-for="i in 20" :key="i" class="content-item">
    内容项 {{ i }}
  </div>
</ScrollContainer>
```

### 2. 自定义滚动条样式

```vue
<ScrollContainer height="200px" scrollbarStyle="normal">
  <div v-for="i in 15" :key="i">
    普通滚动条样式 - 内容项 {{ i }}
  </div>
</ScrollContainer>
```

### 3. 隐藏滚动条

```vue
<ScrollContainer height="200px" scrollbarStyle="none">
  <div v-for="i in 15" :key="i">
    隐藏滚动条 - 内容项 {{ i }}
  </div>
</ScrollContainer>
```

### 4. 水平滚动

```vue
<ScrollContainer height="150px" direction="horizontal">
  <div class="horizontal-content">
    <div v-for="i in 20" :key="i" class="horizontal-item">
      水平内容 {{ i }}
    </div>
  </div>
</ScrollContainer>
```

### 5. 双向滚动

```vue
<ScrollContainer height="200px" direction="both">
  <div class="both-content">
    <div v-for="i in 10" :key="i" class="both-item">
      <div v-for="j in 15" :key="j" class="both-sub-item">
        双向内容 {{ i }}-{{ j }}
      </div>
    </div>
  </div>
</ScrollContainer>
```

### 6. 响应式高度

```vue
<ScrollContainer height="calc(100vh - 400px)">
  <div v-for="i in 25" :key="i">
    响应式高度内容 {{ i }}
  </div>
</ScrollContainer>
```

### 7. 带内边距的滚动容器

```vue
<ScrollContainer
  height="300px"
  padding="16px"
  customClass="my-scroll-container"
>
  <div v-for="i in 20" :key="i">
    带内边距的内容 {{ i }}
  </div>
</ScrollContainer>
```

## 在现有项目中使用

### 替换原有的滚动容器

如果你之前有自定义的滚动容器，可以轻松替换：

**之前：**

```vue
<div class="scroll-container">
  <!-- 内容 -->
</div>

<style>
.scroll-container {
  height: 300px;
  overflow-y: scroll;
  /* 其他样式... */
}
</style>
```

**现在：**

```vue
<ScrollContainer height="300px">
  <!-- 内容 -->
</ScrollContainer>
```

### 在表单中使用

```vue
<template>
  <a-form layout="vertical" :model="form">
    <ScrollContainer height="calc(100vh - 240px)" padding="0 16px 24px 0">
      <a-form-item label="项目名称" required>
        <a-input v-model="form.name" />
      </a-form-item>
      <!-- 更多表单项... -->
    </ScrollContainer>
  </a-form>
</template>
```

### 在布局中使用

```vue
<template>
  <a-layout>
    <a-layout-sider>
      <ScrollContainer height="100%" padding="0 16px 0 0">
        <!-- 侧边栏内容 -->
      </ScrollContainer>
    </a-layout-sider>
    <a-layout-content>
      <!-- 主内容 -->
    </a-layout-content>
  </a-layout>
</template>
```

## 样式定制

组件提供了三种预设的滚动条样式：

### 1. 细滚动条 (thin)

- 宽度：4px
- 颜色：浅灰色
- 适合现代界面设计

### 2. 普通滚动条 (normal)

- 宽度：8px
- 颜色：标准灰色
- 传统滚动条样式

### 3. 隐藏滚动条 (none)

- 完全隐藏滚动条
- 仍可滚动，但无视觉指示

## 浏览器兼容性

- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Safari 12+
- ✅ Edge 79+

## 注意事项

1. **高度设置**：确保设置合适的高度，否则滚动功能可能不生效
2. **内容溢出**：只有当内容超出容器尺寸时才会显示滚动条
3. **嵌套使用**：可以嵌套使用，但要注意避免滚动冲突
4. **性能考虑**：对于大量内容，建议使用虚拟滚动优化性能

## 更新日志

### v1.0.0

- 初始版本发布
- 支持基础滚动功能
- 提供多种滚动条样式
- 支持垂直、水平、双向滚动
