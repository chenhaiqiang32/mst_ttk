<template>
  <div class="home-container">
    <a-row :gutter="16">
      <a-col :span="6">
        <a-card class="stat-card">
          <template #title>{{ t("home.totalTasks") }}</template>
          <div class="stat-value">128</div>
          <div class="stat-desc">较昨日 +12</div>
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card class="stat-card">
          <template #title>{{ t("home.inProgressTasks") }}</template>
          <div class="stat-value">45</div>
          <div class="stat-desc">较昨日 +5</div>
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card class="stat-card">
          <template #title>{{ t("home.completedTasks") }}</template>
          <div class="stat-value">83</div>
          <div class="stat-desc">较昨日 +7</div>
        </a-card>
      </a-col>
      <a-col :span="6">
        <a-card class="stat-card">
          <template #title>{{ t("home.exceptionTasks") }}</template>
          <div class="stat-value">3</div>
          <div class="stat-desc">较昨日 -2</div>
        </a-card>
      </a-col>
    </a-row>

    <a-card class="chart-card" style="margin-top: 16px">
      <template #title>{{ t("home.taskTrend") }}</template>
      <div class="chart-placeholder">
        <!-- 这里可以集成图表组件 -->
        {{ t("home.chartArea") }}
      </div>
    </a-card>

    <a-row :gutter="16" style="margin-top: 16px">
      <a-col :span="12">
        <a-card class="list-card">
          <template #title>{{ t("home.recentTasks") }}</template>
          <a-list :bordered="false">
            <a-list-item v-for="i in 5" :key="i">
              <a-list-item-meta
                :title="t('home.task') + ' #' + i"
                :description="
                  t('home.createdAt') + ' ' + new Date().toLocaleDateString()
                "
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
          <template #title>{{ t('home.systemNotifications') }}</template>
          <a-list :bordered="false">
            <a-list-item v-for="i in 5" :key="i">
              <a-list-item-meta
                :title="t('home.notification') + ' #' + i"
                :description="t('home.publishedAt') + ' ' + new Date().toLocaleDateString()"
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
import { useI18n } from "vue-i18n";

const { t } = useI18n();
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
