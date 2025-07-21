<template>
  <div
    class="scroll-container-wrapper"
    :class="[customClass]"
    :style="containerStyle"
  >
    <div class="scroll-container" :class="scrollbarClass" :style="scrollStyle">
      <slot></slot>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";

// 定义组件属性
const props = defineProps({
  // 容器高度，可以是具体数值或CSS值
  height: {
    type: [String, Number],
    default: "100%",
  },
  // 最大高度
  maxHeight: {
    type: [String, Number],
    default: null,
  },
  // 最小高度
  minHeight: {
    type: [String, Number],
    default: null,
  },
  // 滚动方向
  direction: {
    type: String,
    default: "vertical", // 'vertical', 'horizontal', 'both'
    validator: (value) => ["vertical", "horizontal", "both"].includes(value),
  },
  // 是否显示滚动条
  showScrollbar: {
    type: Boolean,
    default: true,
  },
  // 滚动条样式
  scrollbarStyle: {
    type: String,
    default: "thin", // 'thin', 'normal', 'none'
    validator: (value) => ["thin", "normal", "none"].includes(value),
  },
  // 自定义类名
  customClass: {
    type: String,
    default: "",
  },
  // 内边距
  padding: {
    type: [String, Number],
    default: "0",
  },
  // 外边距
  margin: {
    type: [String, Number],
    default: "0",
  },
});

// 计算容器样式
const containerStyle = computed(() => {
  const style = {
    height:
      typeof props.height === "number" ? `${props.height}px` : props.height,
    padding:
      typeof props.padding === "number" ? `${props.padding}px` : props.padding,
    margin:
      typeof props.margin === "number" ? `${props.margin}px` : props.margin,
  };

  if (props.maxHeight) {
    style.maxHeight =
      typeof props.maxHeight === "number"
        ? `${props.maxHeight}px`
        : props.maxHeight;
  }

  if (props.minHeight) {
    style.minHeight =
      typeof props.minHeight === "number"
        ? `${props.minHeight}px`
        : props.minHeight;
  }

  return style;
});

// 计算滚动样式
const scrollStyle = computed(() => {
  const style = {
    height: "100%",
    width: "100%",
  };

  // 根据滚动方向设置overflow
  switch (props.direction) {
    case "vertical":
      style.overflowY = "auto";
      style.overflowX = "hidden";
      break;
    case "horizontal":
      style.overflowX = "auto";
      style.overflowY = "hidden";
      break;
    case "both":
      style.overflow = "auto";
      break;
  }

  // 根据滚动条样式设置
  if (!props.showScrollbar) {
    style.overflow = "hidden";
  }

  return style;
});

// 计算滚动条样式类
const scrollbarClass = computed(() => {
  if (!props.showScrollbar) return "";

  switch (props.scrollbarStyle) {
    case "thin":
      return "scrollbar-thin";
    case "normal":
      return "scrollbar-normal";
    case "none":
      return "scrollbar-none";
    default:
      return "scrollbar-thin";
  }
});
</script>

<style scoped>
.scroll-container-wrapper {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.scroll-container {
  flex: 1;
  min-height: 0;
}

/* 细滚动条样式 */
.scrollbar-thin {
  /* Firefox 滚动条样式 */
  scrollbar-width: thin;
  scrollbar-color: #e5e6eb #f7f8fa;
}

.scrollbar-thin::-webkit-scrollbar {
  width: 4px;
  height: 4px;
  display: block;
}

.scrollbar-thin::-webkit-scrollbar-track {
  background: #f7f8fa;
  border-radius: 2px;
}

.scrollbar-thin::-webkit-scrollbar-thumb {
  background: #e5e6eb;
  border-radius: 2px;
}

.scrollbar-thin::-webkit-scrollbar-thumb:hover {
  background: #c9cdd4;
}

/* 普通滚动条样式 */
.scrollbar-normal {
  /* Firefox 滚动条样式 */
  scrollbar-width: auto;
  scrollbar-color: #c1c1c1 #f1f1f1;
}

.scrollbar-normal::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.scrollbar-normal::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.scrollbar-normal::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

.scrollbar-normal::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* 隐藏滚动条样式 */
.scrollbar-none {
  /* Firefox 隐藏滚动条 */
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.scrollbar-none::-webkit-scrollbar {
  display: none;
}

/* 水平滚动条样式 */
.scrollbar-thin::-webkit-scrollbar:horizontal {
  height: 4px;
}

.scrollbar-normal::-webkit-scrollbar:horizontal {
  height: 8px;
}
</style>
