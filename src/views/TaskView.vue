<template>
  <div class="task-view-container">
    <div class="project-info-card">
      <div class="project-header">
        <div
          style="
            display: flex;
            flex: 1;
            min-width: 0;
            flex-direction: column;
            justify-content: flex-start;
          "
        >
          <div class="project-title">{{ projectDetail.name }}</div>
          <div class="project-meta">
            <span>项目负责人：</span
            ><span style="color: #1d2129">{{
              projectDetail.project_manager?.name || "-"
            }}</span
            >｜<span>项目地址：</span
            ><span style="color: #1d2129">{{ projectDetail.location }}</span
            >｜
            <span
              >总任务数：<span class="link">{{
                projectDetail.task_amount || 0
              }}</span></span
            >｜
            <span
              >已完成：<span class="link">{{
                projectDetail.task_completed_amount || 0
              }}</span></span
            >
          </div>
        </div>
        <div
          :class="[
            'project-status',
            projectDetail.status === 'enabled'
              ? 'project-status-enabled'
              : 'project-status-disabled',
          ]"
        >
          {{ projectDetail.status === "enabled" ? "启用中" : "已禁用" }}
        </div>
      </div>
      <div class="project-contacts">
        <div>
          <div>甲方联系人：</div>
          <div style="font-size: 14px; color: #1d2129">
            {{ projectDetail.client_name || "-" }}
          </div>
        </div>
        <div>
          <div>联系方式：</div>
          <div style="font-size: 14px; color: #1d2129">
            {{ projectDetail.client_contact || "-" }}
          </div>
        </div>
      </div>
    </div>
    <div class="task-plan-section">
      <CommonList
        ref="commonListRef"
        :columns="columns"
        v-model:data="taskData"
        v-model:pagination="pagination"
        title="任务规划"
        searchPlaceholder="搜索任务名称"
        :onSearch="onSearch"
        :onEdit="onEdit"
        :onDelete="onDelete"
        listType="inspection_task_plan"
        :filterStatus="filterType"
        :filterProjectName="projectId"
      >
        <template #extra>
          <a-button
            type="primary"
            @click="onCreateTask"
            :disabled="projectDetail.status === 'disabled'"
            :class="{ 'disabled-button': projectDetail.status === 'disabled' }"
          >
            新增任务计划
          </a-button>
        </template>
        <template #filters>
          <a-select
            v-model="filterType"
            style="width: 120px"
            placeholder="选择类型"
            @change="onFilterChange"
          >
            <a-option value="">全部</a-option>
            <a-option value="enabled">启用中</a-option>
            <a-option value="disabled">已禁用</a-option>
          </a-select>
        </template>
        <template #operations="{ record }">
          <a-dropdown>
            <a-button type="text" size="small">...</a-button>
            <template #content>
              <a-doption @click="onDelete(record)">删除</a-doption>
              <a-doption @click="onPause(record)">{{
                record.status === "enabled" ? "暂停" : "启用"
              }}</a-doption>
              <a-doption @click="onDetail(record)">任务详情</a-doption>
              <a-doption
                @click="onEdit(record)"
                :disabled="projectDetail.status === 'disabled'"
                :class="{
                  'disabled-option': projectDetail.status === 'disabled',
                }"
              >
                编辑
              </a-doption>
            </template>
          </a-dropdown>
        </template>
        <template #status="{ record }">
          <span class="status-cell">
            <span
              class="status-dot"
              :style="{
                background:
                  record.status === 'enabled'
                    ? '#00b42a'
                    : record.status === 'disabled'
                    ? '#f53f3f'
                    : '#d9d9d9',
              }"
            ></span>
            {{
              record.status === "enabled"
                ? "启用中"
                : record.status === "disabled"
                ? "已禁用"
                : record.status
            }}
          </span>
        </template>
        <template #executor="{ record }">
          <span class="executor-bubble">{{
            record.executors ? record.executors.name : "-"
          }}</span>
        </template>
        <template #recurringTaskType="{ record }">
          <span v-if="!record.is_recurring_task">单次任务</span>
          <template v-else>
            <!-- 周期任务 -->
            <template
              v-if="
                record.frequency === 'week' &&
                record.weekdays &&
                record.weekdays.length
              "
            >
              <span v-for="(day, idx) in record.weekdays" :key="day">
                每周{{
                  ["一", "二", "三", "四", "五", "六", "日"][day - 1]
                }}执行<span v-if="idx < record.weekdays.length - 1">，</span>
              </span>
            </template>
            <template
              v-else-if="
                record.frequency === 'month' &&
                record.monthdays &&
                record.monthdays.length
              "
            >
              <span v-for="(day, idx) in record.monthdays" :key="day">
                每月{{ day }}号执行<span
                  v-if="idx < record.monthdays.length - 1"
                  >，</span
                >
              </span>
            </template>
            <template
              v-else-if="
                record.frequency === 'day' &&
                record.interval_days &&
                record.interval_days > 1
              "
            >
              每隔{{ record.interval_days }}天执行
            </template>
            <template
              v-else-if="
                record.frequency === 'day' &&
                record.execute_time &&
                record.execute_time.length
              "
            >
              <span v-for="(t, idx) in record.execute_time" :key="idx">
                每日{{ t.start }}到{{ t.end }}执行<span
                  v-if="idx < record.execute_time.length - 1"
                  >，</span
                >
              </span>
            </template>
            <template v-else> 周期任务 </template>
          </template>
        </template>
      </CommonList>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import CommonList from "@/components/CommonList.vue";
import { getItemDetail, taskPause, taskStart } from "@/api/auth";
import { Message } from "@arco-design/web-vue";

const commonListRef = ref(null);

const columns = [
  {
    title: "任务名称",
    dataIndex: "name",
    width: 160,
    render: ({ record }) => record.name || "-",
  },
  {
    title: "任务描述",
    dataIndex: "description",
    width: 200,
    render: ({ record }) => record.description || "-",
  },
  {
    title: "执行人",
    dataIndex: "executors",
    width: 200,
    slotName: "executor",
  },
  {
    title: "执行频次",
    dataIndex: "is_recurring_task",
    slotName: "recurringTaskType",
    width: 200,
  },
  {
    title: "开始时间",
    dataIndex: "execute_date.start",
    width: 150,
    render: ({ record }) => record.execute_date?.start || "-",
  },
  {
    title: "结束时间",
    dataIndex: "execute_date.end",
    width: 150,
    render: ({ record }) =>
      record.execute_date?.end || record.execute_date?.start || "-",
  },
  {
    title: "任务状态",
    dataIndex: "status",
    slotName: "status",
    width: 120,
  },
  {
    title: "创建时间",
    dataIndex: "create_time",
    width: 120,
    render: ({ record }) => record.create_time || "-",
  },
  {
    title: "操作",
    slotName: "operations",
    width: 150,
    fixed: "right",
  },
];

const pagination = ref({ total: 0, current: 1, pageSize: 10 });
const taskData = ref([]);
const filterType = ref("");

const router = useRouter();
const route = useRoute();

// 获取路由参数
const projectId = ref("");
const projectName = ref("");

const projectDetail = ref({
  name: "",
  project_manager: {},
  location: "",
  total_tasks: 0,
  completed_tasks: 0,
  status: "",
  client_contact: {},
});

const fetchProjectDetail = async (id) => {
  try {
    const detailRes = await getItemDetail({
      list: "inspection_project",
      item_id: id,
    });
    if (detailRes?.data?.item_detail) {
      projectDetail.value = detailRes.data.item_detail;
    }
  } catch (error) {
    console.error("获取项目详情失败:", error);
    Message.error("获取项目详情失败");
  }
};

onMounted(() => {
  projectId.value = localStorage.getItem("current_project_id") || "";
  projectName.value = localStorage.getItem("current_project_name") || "";
  if (projectId.value) {
    fetchProjectDetail(projectId.value);
  }
});

const onSearch = (value) => {
  // 搜索逻辑
  console.log("搜索:", value);
};

const onEdit = (record) => {
  if (projectDetail.value.status === "disabled") {
    Message.warning("项目已禁用，无法编辑任务");
    return;
  }
  router.push({
    path: "/task-create",
    query: {
      id: record.id,
    },
  });
};

const onDelete = (record) => {
  commonListRef.value?.handleDelete(record);
};

const onCreateTask = () => {
  if (projectDetail.value.status === "disabled") {
    Message.warning("项目已禁用，无法新增任务计划");
    return;
  }
  router.push({
    path: "/task-create",
  });
};

const onFilterChange = (value) => {
  // 过滤逻辑
};

const onPause = async (record) => {
  try {
    const data = { item_id: record.id };
    if (record.status === "enabled") {
      await taskPause(data);
    } else {
      await taskStart(data);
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

const onEnable = (record) => {
  // 启用任务逻辑
};

const onDetail = (record) => {
  // 详情逻辑
  router.push({
    path: "/task-detail",
    query: {
      id: record.id,
    },
  });
};
</script>

<style scoped>
.task-view-container {
  width: 100%;
}
.project-info-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px 32px 8px 32px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
  border: none;
}
.project-header {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  position: relative;
  padding-bottom: 12px;
  border-bottom: 1px solid #f2f3f5;
  margin-bottom: 0;
}
.project-title {
  font-size: 20px;
  font-weight: 500;
  color: #1d2129;
  margin-right: 18px;
  line-height: 32px;
  white-space: nowrap;
}
.project-meta {
  display: flex;
  gap: 10px;
  font-size: 14px;
  color: #86909c;
  align-items: center;
  min-width: 0;
  flex-wrap: wrap;
}
.project-meta .link {
  color: #165dff;
  cursor: pointer;
  font-weight: 500;
}
.project-status {
  position: absolute;
  right: 0;
  top: 0;
  font-family: PingFang SC, PingFang SC;
  font-weight: 400;
  font-size: 14px;
  line-height: 32px;
  text-align: center;
  font-style: normal;
  text-transform: none;
  width: 74px;
  height: 32px;
  border-radius: 2px 2px 2px 2px;
}

.project-status-enabled {
  color: #28c445;
  background: #f8fff4;
}

.project-status-disabled {
  color: #f53f3f;
  background: #fff4f4;
}
.project-contacts {
  display: flex;
  gap: 32px;
  margin-top: 12px;
  padding-left: 2px;
  font-weight: 400;

  font-family: PingFang SC, PingFang SC;
  font-weight: 400;
  font-size: 12px;
  color: #4e5969;
  text-align: left;
  font-style: normal;
  text-transform: none;
}
.project-contacts > div {
  min-width: 180px;
}
.task-plan-section {
  margin-top: 0;
  height: 780px;
}
.status-cell {
  display: flex;
  align-items: center;
}
.status-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  background: #00b42a;
  border-radius: 50%;
  margin-right: 6px;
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

.disabled-button {
  opacity: 0.5;
  cursor: not-allowed;
}

.disabled-option {
  opacity: 0.5;
  cursor: not-allowed;
  color: #c9cdd4 !important;
}
</style>
