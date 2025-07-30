<template>
  <div class="execution-record-container">
    <common-list
      :columns="columns"
      v-model:data="allTasks"
      v-model:pagination="pagination"
      :title="t('execution.title')"
      :subTitle="t('execution.subTitle')"
      :search-placeholder="t('execution.searchPlaceholder')"
      :onSearch="onSearch"
      listType="task_execute_result"
      :filterDateKeyword="filterDateKeyword"
      :filterProjectName="selectedProject"
      :filterStatus="selectedResult"
      ref="commonListRef"
    >
      <template #title>
        <div class="header-bar">
          <a-tabs v-model="activeTab" @change="onTabChange" class="custom-tabs">
            <template #extra>
              <div class="date-display">
                <icon-calendar
                  style="margin-right: 6px; font-size: 18px; color: #86909c"
                />
                <span class="date-text">{{ formattedDate }}</span>
              </div>
            </template>
            <a-tab-pane key="today" :title="t('execution.tab.today')" />
            <a-tab-pane key="history" :title="t('execution.tab.history')" />
          </a-tabs>
        </div>
      </template>
      <template #filters>
        <a-select
          v-model="selectedProject"
          :placeholder="t('execution.selectProject')"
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
          v-model="selectedResult"
          :placeholder="t('execution.selectResult')"
          style="width: 120px; margin-right: 16px"
          allow-clear
        >
          <a-option
            v-for="item in resultOptions"
            :key="item.value"
            :value="item.value"
          >
            {{ t("execution." + item.label) }}
          </a-option>
        </a-select>
      </template>
      <template #executor="{ record }">
        <span class="executor-bubble">{{
          record.executors ? record.executors.name : "-"
        }}</span>
      </template>
      <template #result="{ record }">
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
              ? t("execution.done")
              : record.execute_result === "in_progress"
              ? t("execution.doing")
              : record.execute_result === "to_do"
              ? t("execution.todo")
              : record.execute_result === "incomplete"
              ? t("execution.incomplete")
              : record.execute_result === "paused"
              ? t("execution.paused")
              : ""
          }}
        </span>
      </template>
      <template #operations="{ record }">
        <a-dropdown trigger="click">
          <a-button type="text" size="small">...</a-button>
          <template #content>
            <a-dropdown-menu>
              <a-doption @click="onViewVideo(record)">{{
                t("execution.viewVideo")
              }}</a-doption>
            </a-dropdown-menu>
          </template>
        </a-dropdown>
      </template>
    </common-list>
    <ReportDialog
      v-model:visible="reportDialogVisible"
      :pdfUrl="reportDialogData.pdfUrl"
      :wordUrl="reportDialogData.wordUrl"
      :date="reportDialogData.date"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { IconCalendar } from "@arco-design/web-vue/es/icon";
import { useRouter } from "vue-router";
import CommonList from "../components/CommonList.vue";
import { useI18n } from "vue-i18n";
const { t, locale } = useI18n();
import { getProjectList, retryGenerateReport } from "@/api/auth";
import ReportDialog from "@/components/ReportDialog.vue";
import { h } from "vue";
import VideoProgressStatus from "@/components/VideoProgressStatus.vue";

const activeTab = ref("today");
const selectedDate = ref(new Date());
const pagination = ref({ total: 10, current: 1, pageSize: 10 });
const formattedDate = ref("");
const totalTasks = ref(0);
const completedTasks = ref(0);
const filterDateKeyword = ref("today");
const commonListRef = ref(null);

const columns = computed(() => [
  {
    title: t("execution.column.projectName"),
    dataIndex: "project_name",
    width: 100,
    render: ({ record }) => record.project_name || "-",
  },
  {
    title: t("execution.column.taskName"),
    dataIndex: "task_name",
    width: 120,
    render: ({ record }) => record.task_name || "-",
  },
  {
    title: t("execution.column.taskDescription"),
    dataIndex: "task_description",
    width: 120,
    render: ({ record }) => record.task_description || "-",
  },
  {
    title: t("execution.column.executors"),
    dataIndex: "executors",
    width: 100,
    slotName: "executor",
  },
  {
    title: t("execution.column.planTime"),
    dataIndex: "planTime",
    width: 140,
    render: ({ record }) =>
      record.plan_start_time && record.plan_end_time
        ? `${record.plan_execute_date || ""} ${record.plan_start_time}~${
            record.plan_end_time
          }`
        : "-",
  },
  {
    title: t("execution.column.actualTime"),
    dataIndex: "actualTime",
    width: 140,
    render: ({ record }) =>
      record.actual_start_datetime && record.actual_end_datetime
        ? `${record.actual_start_datetime}~${record.actual_end_datetime}`
        : "-",
  },
  {
    title: t("execution.column.duration"),
    dataIndex: "duration",
    width: 80,
    render: ({ record }) => record.duration || "-",
  },
  {
    title: t("execution.column.result"),
    dataIndex: "execute_result",
    slotName: "result",
    width: 100,
  },
  {
    title: t("execution.column.report"),
    dataIndex: "report_status",
    width: 220,
    render: ({ record }) => {
      if (record.report_generate_status === "complete") {
        return h(
          "span",
          {
            class: "report-generated",
            style: { color: "#165dff", cursor: "pointer" },
            onClick: () => onShowReportDialog(record),
          },
          t("execution.viewReport")
        );
      }
      return h(VideoProgressStatus, {
        id: record.id,
        analyze_status: record.report_generate_status || "pending",
        type: "report",
        "onOn-retry": () => onRetryReport(record),
        "onOn-status-fail": () => onReportStatusFail(record),
        onClose: () => {
          if (commonListRef.value) {
            commonListRef.value.fetchList();
          }
        },
      });
    },
  },
  {
    title: t("execution.column.operations"),
    slotName: "operations",
    width: 100,
    fixed: "right",
  },
]);

const allTasks = ref([
  {
    index: "01",
    project: "南京全季酒店",
    task: "关键区域设备状态",
    desc: "对生产车间、机房等关键区域设备状态进行巡检",
    executor: "李瑞堂",
    planTime: "09:30~10:30",
    actualTime: "09:30~10:30",
    duration: "8h",
    result: "已完成",
    createdAt: "2025-4-15",
  },
  {
    index: "02",
    project: "南京全季酒店",
    task: "生产工艺参数巡检",
    desc: "关键区域设备状态巡检",
    executor: "林佳欣",
    planTime: "09:30~10:30",
    actualTime: "09:30~10:30",
    duration: "11h",
    result: "执行中",
    createdAt: "2025-4-15",
  },
  {
    index: "03",
    project: "南京全季酒店",
    task: "厂区环境安全自查",
    desc: "关键区域设备状态巡检",
    executor: "王泽惠",
    planTime: "09:30~10:30",
    actualTime: "09:30~10:30",
    duration: "4h",
    result: "已完成",
    createdAt: "2025-4-14",
  },
  {
    index: "04",
    project: "南京全季酒店",
    task: "仓库物资存储状况",
    desc: "仓库物资存储能耗巡检",
    executor: "张忠朴",
    planTime: "09:30~10:30",
    actualTime: "09:30~10:30",
    duration: "8h",
    result: "已完成",
    createdAt: "2025-4-12",
  },
  {
    index: "05",
    project: "南京全季酒店",
    task: "公共区域设施检查",
    desc: "公共区域设施检查",
    executor: "陈欣怡",
    planTime: "09:30~10:30",
    actualTime: "09:30~10:30",
    duration: "8h",
    result: "待执行",
    createdAt: "2025-4-12",
  },
  {
    index: "06",
    project: "南京全季酒店",
    task: "文档记录完整性",
    desc: "文档记录完整性检查",
    executor: "刘建政",
    planTime: "09:30~10:30",
    actualTime: "09:30~10:30",
    duration: "8h",
    result: "执行中",
    createdAt: "2025-4-10",
  },
]);

const projectOptions = ref([]);
const resultOptions = ref([
  { value: "complete", label: "done" },
  { value: "in_progress", label: "doing" },
  { value: "to_do", label: "todo" },
  { value: "incomplete", label: "incomplete" },
  { value: "paused", label: "paused" },
]);
const executorOptions = ref([
  "李瑞堂",
  "林佳欣",
  "王泽惠",
  "张忠朴",
  "陈欣怡",
  "刘建政",
]);

const searchValue = ref("");
const selectedProject = ref("");
const selectedResult = ref("");
const selectedExecutor = ref("");

const resultTextMap = {
  to_do: "待执行",
  in_progress: "执行中",
  complete: "已完成",
  incomplete: "未完成",
};

const filteredTasks = computed(() => {
  // 可根据筛选条件过滤数据
  return allTasks.value.filter((task) => {
    return (
      (!searchValue.value || task.project.includes(searchValue.value)) &&
      (!selectedProject.value || task.project === selectedProject.value) &&
      (!selectedResult.value || task.result === selectedResult.value) &&
      (!selectedExecutor.value || task.executor === selectedExecutor.value)
    );
  });
});

const onTabChange = (key) => {
  activeTab.value = key;
  // 根据不同的 tab 设置对应的日期关键词
  const dateKeywordMap = {
    today: "today",
    history: "history",
  };
  filterDateKeyword.value = dateKeywordMap[key] || "";
};
const onSearch = () => {};
const onViewReport = (record) => {
  // 查看报告逻辑
  console.log("查看报告:", record);
};
const router = useRouter();
const onViewVideo = (record) => {
  router.push({
    path: "/view-video",
    query: { id: record.id },
  });
};
const resultClass = (result) => {
  if (result === "complete") return "result-done";
  if (result === "in_progress") return "result-doing";
  if (result === "to_do") return "result-todo";
  if (result === "incomplete") return "result-incomplete";
  return "";
};

function updateDate() {
  const now = new Date();
  const weekDay = t(`common.weekdays.${now.getDay()}`);
  formattedDate.value = `${now.getFullYear()}-${
    now.getMonth() + 1
  }-${now.getDate()} ${t("common.week")}${weekDay}`;
}

const reportDialogVisible = ref(false);
const reportDialogData = ref({});
function onShowReportDialog(record) {
  reportDialogData.value = {
    pdfUrl: record.report_pdf_url,
    wordUrl: record.report_docx_url,
    date: record.report_generate_datetime || record.createdAt || "",
  };
  reportDialogVisible.value = true;
}

const onRetryReport = async (record) => {
  try {
    // 更新状态为 in_progress
    record.report_generate_status = "in_progress";
    // 清除之前的报告 URL
    record.report_pdf_url = null;
    record.report_docx_url = null;

    // 调用重试生成报告接口
    await retryGenerateReport({
      execute_record_id: record.id,
    });
  } catch (error) {
    console.error("重试生成报告失败:", error);
    // 如果接口调用失败，将状态设置为失败
    record.report_generate_status = "failed";
  }
};

const onReportStatusFail = (record) => {
  record.report_generate_status = "failed";
};

watch(locale, () => {
  updateDate();
});

onMounted(async () => {
  updateDate();
  setInterval(updateDate, 1000 * 60);
  filterDateKeyword.value = "today";

  try {
    const response = await getProjectList();
    if (response && response.data) {
      projectOptions.value = response.data.items;
    }
  } catch (error) {
    console.error("Failed to fetch projects:", error);
  }
});
</script>

<style scoped>
.execution-record-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background: transparent;
}
.header-bar,
.filter-bar {
  flex: none;
  background: transparent;
}
.execution-record-container .arco-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}
.execution-record-container .arco-card-body {
  display: flex;
  flex-direction: column;
  flex: 1 1 0;
  min-height: 0;
  padding: 0;
}
.execution-record-container :deep(.arco-table-body) {
  max-height: calc(100vh - 320px);
  overflow-y: auto !important;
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
.header-bar {
  width: 100%;
  background: #fff;
}
.date-display {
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
.execution-record-container :deep(.arco-card-header-title) {
  width: 100%;
}
.execution-record-container :deep(.arco-card-header) {
  border-bottom: none;
  height: auto;
  padding: 10px 16px 0 16px;
}
.execution-record-container :deep(.arco-tabs-content) {
  padding-top: 0px;
}
.filter-bar {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  padding: 0 16px 16px 16px;
}
.stats {
  font-size: 15px;
  color: #86909c;
}
.stat-blue {
  color: #165dff;
}
.filters {
  display: flex;
  align-items: center;
}
.filters a {
  margin-left: 16px;
}
</style>
