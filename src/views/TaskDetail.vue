<template>
  <div class="object-recognition-upload-container">
    <a-card
      :bordered="false"
      :header-style="{
        padding: '16px 24px',
        borderBottom: '1px solid #E5E6EB',
      }"
    >
      <template #title>
        <div class="card-title-row">
          <span class="card-title">任务详情</span>
          <span class="task-status-enabled">
            {{ taskDetail.status === "enabled" ? "启用中" : "已停用" }}
          </span>
        </div>
      </template>
      <div class="task-detail-content">
        <div class="task-info">
          <div class="task-title-row">
            <span class="label strong">任务名称：</span>
            <span class="value strong">{{ taskDetail.name }}</span>
          </div>
          <div class="task-info-row">
            <ul>
              <li>
                <span class="label">执行人：</span>
                <span class="value" :title="taskDetail.executors?.name">{{
                  taskDetail.executors?.name
                }}</span>
              </li>
              <li>
                <span class="label">执行地点：</span>
                <span class="value" :title="taskDetail.execute_address">{{
                  taskDetail.execute_address
                }}</span>
              </li>
              <li>
                <span class="label">执行模版：</span>
                <span class="value" :title="taskDetail.template_name">{{
                  taskDetail.template_name
                }}</span>
              </li>
              <li>
                <span class="label">模版信息：</span>
                <a-button
                  type="primary"
                  size="small"
                  @click="showModal = true"
                  class="template-btn"
                  >查看详情</a-button
                >
              </li>
              <li>
                <span class="label">创建时间：</span>
                <span class="value" :title="taskDetail.create_time">{{
                  taskDetail.create_time
                }}</span>
              </li>
              <li>
                <span class="label">开始时间：</span>
                <span class="value" :title="taskDetail.execute_date?.start">{{
                  taskDetail.execute_date?.start
                }}</span>
              </li>
              <li v-if="taskDetail.is_recurring_task">
                <span class="label">结束时间：</span>
                <span class="value" :title="taskDetail.execute_date?.end">{{
                  taskDetail.execute_date?.end
                }}</span>
              </li>
            </ul>
          </div>

          <div class="task-divider"></div>
          <div class="task-info-row" v-if="taskDetail.is_recurring_task">
            <span class="label">执行频次：</span>
            <span class="value">
              <template v-if="taskDetail.frequency === 'week'">
                <span v-for="day in taskDetail.weekdays" :key="day" class="tag"
                  >每周{{ weekOptions[day - 1] }}</span
                >
              </template>
              <template v-else-if="taskDetail.frequency === 'month'">
                <span v-for="day in taskDetail.monthdays" :key="day" class="tag"
                  >每月{{ day }}日</span
                >
              </template>
              <template v-else-if="taskDetail.frequency === 'day'">
                <span class="tag">每{{ taskDetail.interval_days }}天</span>
              </template>
            </span>
          </div>
          <div class="task-info-row">
            <span class="label">任务类型：</span>
            <span class="value">
              {{ taskDetail.is_recurring_task ? "周期任务" : "单次任务" }}
            </span>
          </div>
          <div class="task-info-row execute-time-row">
            <span class="label">执行时间段：</span>
            <span class="value">
              <span
                v-for="(time, index) in taskDetail.execute_time"
                :key="index"
                class="tag"
              >
                {{ time.start }} - {{ time.end }}
              </span>
            </span>
          </div>
          <div class="task-info-row">
            <span class="label">任务描述：</span>
            <span class="desc-box">{{ taskDetail.description }}</span>
          </div>
        </div>
      </div>
    </a-card>
    <TaskTemplateModal
      v-model:visible="showModal"
      :template_id="taskDetail.template_id"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import TaskTemplateModal from "@/components/TaskTemplateModal.vue";
import { getItemDetail } from "@/api/auth";
import { Message } from "@arco-design/web-vue";
import dayjs from "dayjs";

const showModal = ref(false);
const router = useRouter();
const route = useRoute();
const taskDetail = ref({});
const weekOptions = ["一", "二", "三", "四", "五", "六", "日"];

// 获取详情数据
const fetchItemDetail = async (id) => {
  try {
    const detailRes = await getItemDetail({
      list: "inspection_task_plan",
      item_id: id,
    });
    if (detailRes?.data?.item_detail) {
      const detail = detailRes.data.item_detail;

      // 处理执行时间
      if (detail.execute_time) {
        detail.execute_time = detail.execute_time.map((time) => ({
          start: time.start
            ? dayjs(time.start, "HH:mm:ss").format("HH:mm:ss")
            : null,
          end: time.end ? dayjs(time.end, "HH:mm:ss").format("HH:mm:ss") : null,
        }));
      }

      // 处理执行日期
      if (detail.execute_date) {
        detail.execute_date = {
          start: detail.execute_date.start
            ? dayjs(detail.execute_date.start).format("YYYY-MM-DD")
            : null,
          end: detail.execute_date.end
            ? dayjs(detail.execute_date.end).format("YYYY-MM-DD")
            : null,
        };
      }

      taskDetail.value = detail;
    }
  } catch (error) {
    console.error("Failed to fetch detail:", error);
    Message.error("获取数据失败");
  }
};

onMounted(async () => {
  if (route.query.id) {
    await fetchItemDetail(route.query.id);
  } else {
    Message.error("未找到任务ID");
    router.push("/task-view");
  }
});
</script>

<style scoped>
.object-recognition-upload-container {
  margin: 0 auto;
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
  height: calc(100vh - 132px);
}

.card-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}
.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #1d2129;
}

.task-detail-content {
  max-width: 100%;
}

.task-header {
  display: none;
}

.task-status-enabled {
  font-size: 12px;
  color: #28c445;
  background: #f8fff4;
  border: 1px solid #d2f4d6;
  border-radius: 16px;
  padding: 0 14px;
  height: 28px;
  line-height: 28px;
  display: flex;
  align-items: center;
  font-weight: 500;
}

.task-info {
  font-size: 13px;
  color: #1d2129;
  width: 100%;
}

.task-title-row,
.task-info-row {
  display: flex;
  align-items: flex-start;
  margin-bottom: 14px;
  flex-wrap: wrap;
  width: 100%;
  word-break: break-all;
  margin-bottom: 20px;
}

.task-info-row li {
  float: left;
  list-style: none;
  display: flex;
  align-items: center;
  width: 200px;
  margin-bottom: 24px;
  gap: 8px;
}
.task-info-row ul {
  padding: 0;
  margin: 0;
}

.label {
  color: #86909c;
  margin-right: 8px;
  font-weight: 400;
  font-size: 12px;
  white-space: nowrap;
}

.value {
  color: #1d2129;
  margin-right: 32px;
  font-weight: 600;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  word-break: break-all;
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}

.tag {
  background: #f4f5f7;
  color: #4e5969;
  border-radius: 16px;
  padding: 1px 12px;
  margin-right: 6px;
  font-size: 12px;
  font-weight: 400;
  display: inline-block;
  margin-bottom: 2px;
}

.desc-box {
  background: #f7f8fa;
  border-radius: 6px;
  padding: 10px 14px;
  color: #4e5969;
  font-size: 13px;
  font-weight: 400;
  margin-left: 0;
  margin-top: 2px;
  line-height: 1.7;
  margin-top: 12px;
  min-width: 320px;
  display: inline-block;
  width: 100%;
  box-sizing: border-box;
}

.task-title-row {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.strong {
  font-weight: 600;
  font-size: 16px;
}

.template-btn {
  border-radius: 16px !important;
  text-decoration: none !important;
  box-shadow: none;
  font-size: 12px;
  height: 20px;
  line-height: 20px;
}

.task-divider {
  border-top: 1px solid #f2f3f5;
  margin: 12px 0 12px 0;
  width: 100%;
}

.task-info-row.execute-time-row .value {
  max-width: none;
  overflow: visible;
  text-overflow: initial;
  white-space: normal;
}
</style>
