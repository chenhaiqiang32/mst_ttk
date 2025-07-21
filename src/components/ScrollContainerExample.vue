<template>
  <div class="example-container">
    <h2>ScrollContainer 组件使用示例</h2>

    <!-- 基础垂直滚动 -->
    <div class="example-section">
      <h3>基础垂直滚动</h3>
      <ScrollContainer height="300px" class="example-box">
        <div v-for="i in 20" :key="i" class="content-item">内容项 {{ i }}</div>
      </ScrollContainer>
    </div>

    <!-- 自定义高度和滚动条样式 -->
    <div class="example-section">
      <h3>自定义滚动条样式</h3>
      <ScrollContainer
        height="200px"
        scrollbarStyle="normal"
        class="example-box"
      >
        <div v-for="i in 15" :key="i" class="content-item">
          普通滚动条样式 - 内容项 {{ i }}
        </div>
      </ScrollContainer>
    </div>

    <!-- 隐藏滚动条 -->
    <div class="example-section">
      <h3>隐藏滚动条</h3>
      <ScrollContainer height="200px" scrollbarStyle="none" class="example-box">
        <div v-for="i in 15" :key="i" class="content-item">
          隐藏滚动条 - 内容项 {{ i }}
        </div>
      </ScrollContainer>
    </div>

    <!-- 水平滚动 -->
    <div class="example-section">
      <h3>水平滚动</h3>
      <ScrollContainer
        height="150px"
        direction="horizontal"
        class="example-box"
      >
        <div class="horizontal-content">
          <div v-for="i in 20" :key="i" class="horizontal-item">
            水平内容 {{ i }}
          </div>
        </div>
      </ScrollContainer>
    </div>

    <!-- 双向滚动 -->
    <div class="example-section">
      <h3>双向滚动</h3>
      <ScrollContainer height="200px" direction="both" class="example-box">
        <div class="both-content">
          <div v-for="i in 10" :key="i" class="both-item">
            <div v-for="j in 15" :key="j" class="both-sub-item">
              双向内容 {{ i }}-{{ j }}
            </div>
          </div>
        </div>
      </ScrollContainer>
    </div>

    <!-- 响应式高度 -->
    <div class="example-section">
      <h3>响应式高度 (calc)</h3>
      <ScrollContainer height="calc(100vh - 400px)" class="example-box">
        <div v-for="i in 25" :key="i" class="content-item">
          响应式高度内容 {{ i }}
        </div>
      </ScrollContainer>
    </div>
  </div>
</template>

<script setup>
import ScrollContainer from "./ScrollContainer.vue";
</script>

<style scoped>
.example-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.example-section {
  margin-bottom: 40px;
}

.example-section h3 {
  margin-bottom: 16px;
  color: #333;
  font-size: 18px;
}

.example-box {
  border: 1px solid #e5e6eb;
  border-radius: 8px;
  background: #fff;
}

.content-item {
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
  background: #fafafa;
  margin: 8px;
  border-radius: 4px;
}

.content-item:last-child {
  border-bottom: none;
}

.horizontal-content {
  display: flex;
  min-width: 2000px;
  padding: 16px;
}

.horizontal-item {
  flex-shrink: 0;
  width: 200px;
  height: 100px;
  margin-right: 16px;
  background: #e6f7ff;
  border: 1px solid #91d5ff;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
}

.both-content {
  display: flex;
  min-width: 1500px;
  padding: 16px;
}

.both-item {
  flex-shrink: 0;
  width: 200px;
  margin-right: 16px;
}

.both-sub-item {
  padding: 8px 12px;
  margin-bottom: 8px;
  background: #f6ffed;
  border: 1px solid #b7eb8f;
  border-radius: 4px;
  font-size: 12px;
}
</style>
