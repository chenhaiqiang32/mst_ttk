<template>
  <div class="task-plan-list-container">
    <div class="task-plan-list-header">
      <slot name="filterbar"></slot>
    </div>
    <div class="task-plan-list-table-wrapper">
      <CommonList
        :columns="columns"
        v-model:data="taskPlanData"
        v-model:pagination="pagination"
        title="任务规划"
        searchPlaceholder="搜索项目名称"
        :onSearch="onSearch"
        :onEdit="onEdit"
        :onDelete="onDelete"
        listType="inspection_project"
        :filterStatus="filterType"
      >
        <template #filters>
          <a-select
            v-model="filterType"
            style="width: 120px"
            placeholder="选择类型"
            @change="onFilterChange"
            allow-clear
          >
            <a-option value="">全部</a-option>
            <a-option value="enabled">启用中</a-option>
            <a-option value="disabled">已暂停</a-option>
          </a-select>
        </template>
        <template #operations="{ record }">
          <a-button type="text" size="small" @click="onPlan(record)"
            >查看任务</a-button
          >
        </template>
        <template #projectInfo="{ record }">
          <div
            class="project-info-cell"
            style="
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              text-align: center;
            "
          >
            <div class="main-title ellipsis" :title="record.name">
              {{ record.name }}
            </div>
            <div class="sub-title ellipsis" :title="record.location">
              {{ record.location }}
            </div>
          </div>
        </template>
        <template #status="{ record }">
          <span
            class="status-cell-custom"
            style="display: flex; justify-content: center; align-items: center"
          >
            <span
              class="status-dot-custom"
              :class="
                record.status === 'enabled' ? 'dot-enabled' : 'dot-disabled'
              "
            ></span>
            <span class="status-text">
              {{ record.status === "enabled" ? "启用中" : "已暂停" }}
            </span>
          </span>
        </template>
      </CommonList>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import CommonList from "@/components/CommonList.vue";

const router = useRouter();

const columns = [
  {
    title: "项目信息",
    dataIndex: "name",
    slotName: "projectInfo",
    width: 200,
  },
  {
    title: "项目状态",
    dataIndex: "status",
    slotName: "status",
    width: 220,
  },
  {
    title: "任务总数量",
    dataIndex: "task_amount",
    width: 200,
    render: ({ record }) => record.task_amount || "-",
  },
  {
    title: "任务启用数量",
    dataIndex: "task_enabled_amount",
    width: 240,
    render: ({ record }) => record.task_enabled_amount || "-",
  },
  {
    title: "操作",
    slotName: "operations",
    width: 150,
    fixed: "right",
  },
];

const pagination = ref({ total: 0, current: 1, pageSize: 10 });
const taskPlanData = ref([]);
const filterType = ref("");

const onSearch = (value) => {
  // 搜索逻辑
  console.log("搜索:", value);
};

const onEdit = (record) => {
  // 编辑逻辑
  console.log("编辑:", record);
};

const onDelete = (record) => {
  // 删除逻辑
  console.log("删除:", record);
};

const onCreateTaskPlan = () => {
  router.push("/task-create");
};

const onFilterChange = (value) => {
  // 过滤逻辑
  console.log("过滤:", value);
};

const onPlan = (record) => {
  // 存储项目信息到 localStorage
  localStorage.setItem("current_project_id", record.id);
  localStorage.setItem("current_project_name", record.name);
  router.push("/task-view");
};
</script>

<style scoped>
.task-plan-list-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background: transparent;
}
.task-plan-list-header {
  flex: none;
  padding: 0 0 16px 0;
  background: transparent;
}
.task-plan-list-table-wrapper {
  flex: 1 1 0;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.task-plan-list-table-wrapper :deep(.arco-table-body) {
  max-height: calc(100vh - 260px);
  overflow-y: auto !important;
}
.project-info-cell {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  min-width: 0;
}
.project-info-cell .main-title {
  font-weight: 500;
  font-size: 15px;
  color: #1d2129;
  line-height: 22px;
  max-width: 170px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.project-info-cell .sub-title {
  font-size: 12px;
  color: #86909c;
  line-height: 18px;
  max-width: 170px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ellipsis {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.status-cell-custom {
  display: flex;
  align-items: center;
  font-size: 14px;
  color: #1d2129;
  font-weight: 500;
}
.status-dot-custom {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  margin-right: 6px;
}
.dot-enabled {
  background: #00b42a;
}
.dot-disabled {
  background: #f53f3f;
}
.status-text {
  font-size: 14px;
  font-weight: 500;
  color: #1d2129;
}
</style>
