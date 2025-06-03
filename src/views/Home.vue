<template>
  <div class="home-container">
    <a-row :gutter="16">
      <a-col :span="6">
        <a-card class="stat-card">
          <template #title>总任务数</template>
          <div class="stat-value">128</div>
          <div class="stat-desc">较昨日 +12</div>
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card class="stat-card">
          <template #title>进行中任务</template>
          <div class="stat-value">45</div>
          <div class="stat-desc">较昨日 +5</div>
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card class="stat-card">
          <template #title>已完成任务</template>
          <div class="stat-value">83</div>
          <div class="stat-desc">较昨日 +7</div>
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card class="stat-card">
          <template #title>异常任务</template>
          <div class="stat-value">3</div>
          <div class="stat-desc">较昨日 -2</div>
        </a-card>
      </a-col>
    </a-row>

    <a-card class="chart-card" style="margin-top: 16px">
      <template #title>任务趋势</template>
      <div class="chart-placeholder">
        <!-- 这里可以集成图表组件 -->
        图表区域
      </div>
    </a-card>

    <a-row :gutter="16" style="margin-top: 16px">
      <a-col :span="12">
        <a-card class="list-card">
          <template #title>最近任务</template>
          <a-list :bordered="false">
            <a-list-item v-for="i in 5" :key="i">
              <a-list-item-meta
                :title="'任务 #' + i"
                :description="'创建于 ' + new Date().toLocaleDateString()"
              >
                <template #avatar>
                  <a-avatar :style="{ backgroundColor: '#165DFF' }">
                    <icon-file />
                  </a-avatar>
                </template>
              </a-list-item-meta>
            </a-list-item>
          </a-list>
        </a-card>
      </a-col>
      <a-col :span="12">
        <a-card class="list-card">
          <template #title>系统通知</template>
          <a-list :bordered="false">
            <a-list-item v-for="i in 5" :key="i">
              <a-list-item-meta
                :title="'通知 #' + i"
                :description="'发布于 ' + new Date().toLocaleDateString()"
              >
                <template #avatar>
                  <a-avatar :style="{ backgroundColor: '#0FC6C2' }">
                    <icon-notification />
                  </a-avatar>
                </template>
              </a-list-item-meta>
            </a-list-item>
          </a-list>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<script setup>
import { IconFile, IconNotification } from "@arco-design/web-vue/es/icon";
</script>

<style scoped>
.home-container {
  padding: 20px;
}

.stat-card {
  height: 100%;
}

.stat-value {
  font-size: 24px;
  font-weight: 500;
  color: var(--color-text-1);
  margin: 8px 0;
}

.stat-desc {
  font-size: 14px;
  color: var(--color-text-3);
}

.chart-card {
  height: 400px;
}

.chart-placeholder {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--color-fill-2);
  border-radius: 4px;
}

.list-card {
  height: 100%;
}
</style>
