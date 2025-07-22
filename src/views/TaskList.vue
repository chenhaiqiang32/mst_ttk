<template>
  <div class="task-list-container">
    <common-list
      :columns="columns"
      v-model:data="data"
      v-model:pagination="pagination"
      :title="t('taskList.title')"
      :subTitle="t('taskList.subTitle')"
      :search-placeholder="t('taskList.searchPlaceholder')"
      :onSearch="onSearch"
      listType="inspection_task_item"
      :filterStatus="selectedStatus"
      :filterProjectName="selectedProject"
      :filterTaskExecutor="selectedExecutor"
      :filterDateKeyword="filterDateKeyword"
      ref="commonListRef"
    >
      <template #title>
        <div class="header-bar">
          <a-tabs v-model="activeTab" @change="onTabChange" class="custom-tabs">
            <template #extra>
              <div class="tasklist-date">
                <icon-calendar
                  style="margin-right: 6px; font-size: 18px; color: #86909c"
                />
                <span class="date-text">{{ formattedDate }}</span>
              </div>
            </template>
            <a-tab-pane key="today" :title="t('taskList.tab.today')" />
            <a-tab-pane key="month" :title="t('taskList.tab.month')" />
            <a-tab-pane key="history" :title="t('taskList.tab.history')" />
          </a-tabs>
        </div>
      </template>
      <template #stats>
        <span class="tasklist-stats" style="margin-right: 40px">
          {{ t("taskList.totalTasks") }}：<span class="stat-blue">{{
            taskAmount
          }}</span>
          <span style="margin-left: 16px"
            >{{ t("taskList.completed") }}：<span class="stat-blue">{{
              taskCompletedAmount
            }}</span></span
          >
        </span>
      </template>
      <template #filters>
        <a-select
          v-model="selectedProject"
          :placeholder="t('taskList.selectProject')"
          style="width: 140px; margin-right: 16px"
          allow-clear
        >
          <a-option
            v-for="item in projectOptions"
            :key="item.id"
            :value="item.id"
          >
            {{ item.name }}
          </a-option>
        </a-select>
        <a-select
          v-model="selectedStatus"
          :placeholder="t('taskList.status')"
          style="width: 120px; margin-right: 16px"
          allow-clear
        >
          <a-option
            v-for="item in statusOptions"
            :key="item.value"
            :value="item.value"
          >
            {{ t("taskList." + item.label) }}
          </a-option>
        </a-select>
        <a-select
          v-model="selectedExecutor"
          :placeholder="t('taskList.selectExecutor')"
          style="width: 120px; margin-right: 16px"
          allow-clear
        >
          <a-option
            v-for="item in executorOptions"
            :key="item.openId"
            :value="item.openId"
          >
            {{ item.name }}
          </a-option>
        </a-select>
      </template>
      <template #executor="{ record }">
        <span class="executor-bubble">{{
          record.executors ? record.executors.name : "-"
        }}</span>
      </template>
      <template #task_status="{ record }">
        <span class="status-cell">
          <span
            class="status-dot"
            :style="{
              background:
                record.task_status === 'enabled' ? '#00b42a' : '#ff4d4f',
            }"
          ></span>
          {{
            record.task_status === "enabled"
              ? t("taskList.enabled")
              : t("taskList.paused")
          }}
        </span>
      </template>
      <template #execute_result="{ record }">
        <span
          :class="{
            'result-done': record.execute_result === 'complete',
            'result-doing': record.execute_result === 'in_progress',
            'result-todo': record.execute_result === 'to_do',
            'result-incomplete': record.execute_result === 'incomplete',
            'result-paused': record.execute_result === 'paused',
          }"
        >
          {{
            record.execute_result === "complete"
              ? t("taskList.done")
              : record.execute_result === "in_progress"
              ? t("taskList.doing")
              : record.execute_result === "to_do"
              ? t("taskList.todo")
              : record.execute_result === "incomplete"
              ? t("taskList.incomplete")
              : record.execute_result === "paused"
              ? t("taskList.stopped")
              : ""
          }}
        </span>
      </template>
      <template #planTime="{ record }">
        <span>{{ record.plan_start_time }} - {{ record.plan_end_time }}</span>
      </template>
      <template #operations="{ record }">
        <a-dropdown trigger="click">
          <a-button type="text" size="small">...</a-button>
          <template #content>
            <a-dropdown-menu>
              <a-doption @click="onPause(record)">{{
                record.task_status === "enabled"
                  ? t("taskList.pause")
                  : t("taskList.enable")
              }}</a-doption>
              <a-doption @click="onDelete(record)">{{
                t("taskList.delete")
              }}</a-doption>
            </a-dropdown-menu>
          </template>
        </a-dropdown>
      </template>
    </common-list>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { IconCalendar } from "@arco-design/web-vue/es/icon";
import { useRouter } from "vue-router";
import CommonList from "@/components/CommonList.vue";
import { useI18n } from "vue-i18n";
const { t, locale } = useI18n();
import {
  getProjectList,
  getExecutorList,
  taskExecutePause,
  taskExecuteStart,
} from "@/api/auth";
import { Message } from "@arco-design/web-vue";

const commonListRef = ref(null);
const activeTab = ref("today");
const formattedDate = ref("");
const data = ref([]);
const pagination = ref({ total: 0, current: 1, pageSize: 10 });
const filterDateKeyword = ref("today");

const columns = computed(() => [
  {
    title: t("taskList.column.projectName"),
    dataIndex: "project_name",
    width: 160,
    render: ({ record }) => record.project_name || "-",
  },
  {
    title: t("taskList.column.taskName"),
    dataIndex: "task_name",
    width: 180,
    render: ({ record }) => record.task_name || "-",
  },
  {
    title: t("taskList.column.taskDescription"),
    dataIndex: "task_description",
    width: 220,
    render: ({ record }) => record.task_description || "-",
  },
  {
    title: t("taskList.column.executors"),
    dataIndex: "executors",
    width: 100,
    slotName: "executor",
  },
  {
    title: t("taskList.column.planTime"),
    dataIndex: "plan_execute_date",
    slotName: "planTime",
    width: 180,
    render: ({ record }) => {
      const dateStr = record.plan_execute_date
        ? `${record.plan_execute_date}`
        : "-";
      const timeStr =
        record.plan_start_time && record.plan_end_time
          ? `${record.plan_start_time} - ${record.plan_end_time}`
          : "-";
      return `${dateStr} ${timeStr}`;
    },
  },
  {
    title: t("taskList.column.status"),
    dataIndex: "task_status",
    slotName: "task_status",
    width: 100,
  },
  {
    title: t("taskList.column.result"),
    dataIndex: "execute_result",
    slotName: "execute_result",
    width: 100,
  },
  {
    title: t("taskList.column.operations"),
    slotName: "operations",
    width: 100,
    fixed: "right",
  },
]);

const projectOptions = ref([]);
const statusOptions = ref([
  { label: "enabled", value: "enabled" },
  { label: "paused", value: "disabled" },
]);
const executorOptions = ref([]);

const selectedProject = ref("");
const selectedStatus = ref("");
const selectedExecutor = ref("");

const taskAmount = ref(0);
const taskCompletedAmount = ref(0);

watch(data, (val) => {
  if (Array.isArray(val) && val.length > 0) {
    taskAmount.value = val[0].task_amount ?? 0;
    taskCompletedAmount.value = val[0].task_completed_amount ?? 0;
  } else {
    taskAmount.value = 0;
    taskCompletedAmount.value = 0;
  }
});

const router = useRouter();

const onSearch = (value) => {
  // 由 CommonList 自动处理搜索，这里可选实现
};
const onTabChange = (key) => {
  activeTab.value = key;
  // 根据不同的 tab 设置对应的日期关键词
  const dateKeywordMap = {
    today: "today",
    month: "this_month",
    history: "history",
  };
  filterDateKeyword.value = dateKeywordMap[key] || "";
};
const onPause = async (record) => {
  try {
    const data = { item_id: record.id };
    if (record.task_status === "enabled") {
      await taskExecutePause(data);
      Message.success("任务已暂停");
    } else {
      await taskExecuteStart(data);
      Message.success("任务已启用");
    }
    // 重新获取列表数据
    if (commonListRef.value) {
      commonListRef.value.fetchList();
    }
  } catch (error) {
    console.error("操作失败:", error);
    Message.error("操作失败");
  }
};
const onDelete = (record) => {
  commonListRef.value?.handleDelete(record);
};
const onCreateTask = () => {
  router.push("/task/create");
};
const resultClass = (result) => {
  if (result === "已完成") return "result-done";
  if (result === "执行中") return "result-doing";
  if (result === "待执行") return "result-todo";
  return "";
};
const statusColor = (status) => {
  if (status === "启用中") return "#00b42a";
  if (status === "已暂停") return "#ff4d4f";
  return "#d9d9d9";
};
function updateDate() {
  const now = new Date();
  const weekDay = t(`common.weekdays.${now.getDay()}`);
  formattedDate.value = `${now.getFullYear()}-${
    now.getMonth() + 1
  }-${now.getDate()} ${t("common.week")}${weekDay}`;
}
watch(locale, () => {
  updateDate();
});
onMounted(async () => {
  updateDate();
  setInterval(updateDate, 1000 * 60);
  // 初始化时设置为今日任务
  filterDateKeyword.value = "today";

  try {
    const response = await getProjectList();
    if (response && response.data) {
      projectOptions.value = response.data.items;
    }

    // 获取执行人列表
    const executorRes = await getExecutorList();
    if (executorRes && executorRes.data) {
      executorOptions.value = executorRes.data;
    }
  } catch (error) {
    console.error("Failed to fetch data:", error);
  }
});
</script>

<style scoped>
.task-list-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background: transparent;
}
.header-bar {
  width: 100%;
  background: #fff;
}
.tasklist-date {
  display: flex;
  align-items: center;
  font-size: 15px;
  color: #86909c;
  font-family: inherit;
  font-weight: 400;
}
.date-text {
  font-size: 15px;
  color: #1d2129;
  font-weight: 400;
}
.custom-tabs :deep(.arco-tabs-nav-tab) {
  font-size: 16px;
  font-weight: 500;
}
.custom-tabs :deep(.arco-tabs-nav-ink) {
  height: 3px;
  border-radius: 2px;
}
.tasklist-stats {
  font-size: 15px;
  color: #86909c;
}
.stat-blue {
  color: #165dff;
}
.executor-bubble {
  display: inline-block;
  background-color: #e6f7ff;
  border-radius: 4px;
  padding: 2px 8px;
  font-size: 12px;
  color: #165dff;
  cursor: pointer;
}
.status-cell {
  display: flex;
  align-items: center;
}
.status-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  margin-right: 6px;
}
.result-done {
  color: #165dff;
}
.result-doing {
  color: #00b42a;
}
.result-todo {
  color: #ffb400;
}
.result-incomplete {
  color: #86909c;
}
.result-paused {
  color: #ff4d4f;
}
.task-list-container :deep(.arco-card-header) {
  border-bottom: none;
  height: auto;
  padding: 10px 16px 0 16px;
}
.task-list-container :deep(.arco-tabs-content) {
  padding-top: 0px;
}
.filters {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}
.filter-bar {
  display: flex;
  justify-content: space-between !important;
  align-items: center;
  padding: 16px 16px 16px 16px;
}
</style>
