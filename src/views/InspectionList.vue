<template>
  <div class="inspection-list-container" style="height: 100%">
    <CommonList
      ref="commonListRef"
      :columns="columns"
      v-model:data="inspectionData"
      v-model:pagination="pagination"
      title="我的模板"
      searchPlaceholder="搜索巡检名称"
      :onSearch="onSearch"
      :onEdit="onEdit"
      :onDelete="onDelete"
      listType="inspection_template"
      :filterStatus="filterType"
    >
      <template #filters>
        <a-select
          v-model="filterType"
          style="width: 120px"
          placeholder="选择状态"
          @change="onFilterChange"
        >
          <a-option value="">全部</a-option>
          <a-option value="draft">草稿</a-option>
          <a-option value="enabled">正式模版</a-option>
        </a-select>
      </template>
      <template #extra>
        <a-button type="primary" @click="onCreateInspection">创建巡检</a-button>
      </template>
      <template #operations="{ record }">
        <a-dropdown trigger="click">
          <a-button type="text" size="small">...</a-button>
          <template #content>
            <a-doption @click="onCopy(record)">创建副本</a-doption>
            <a-doption @click="onEdit(record)">编辑</a-doption>
            <a-doption @click="onDelete(record)">删除</a-doption>
          </template>
        </a-dropdown>
      </template>
      <template #status="{ record }">
        <span
          :style="{
            color: record.status === 'enabled' ? '#42e2b8' : '#bfbfbf',
            fontWeight: record.status === 'enabled' ? 500 : 400,
          }"
        >
          {{ record.status === "enabled" ? "正式模版" : "草稿" }}
        </span>
      </template>
    </CommonList>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import CommonList from "@/components/CommonList.vue";
import {
  Button as AButton,
  Select as ASelect,
  Option as AOption,
  Dropdown as ADropdown,
  Doption as ADoption,
  Message,
} from "@arco-design/web-vue";

const commonListRef = ref(null);

const columns = [
  {
    title: "模型名称",
    dataIndex: "name",
    width: 160,
    render: ({ record }) => record.name || "-",
  },
  {
    title: "模版描述",
    dataIndex: "description",
    width: 280,
    render: ({ record }) => record.description || "-",
  },
  {
    title: "类型",
    dataIndex: "status",
    width: 160,
    slotName: "status",
  },
  {
    title: "创建时间",
    dataIndex: "create_time",
    width: 160,
    render: ({ record }) => record.create_time || "-",
  },
  {
    title: "操作",
    slotName: "operations",
    width: 150,
    fixed: "right",
  },
];

const pagination = ref({ current: 1, pageSize: 10, total: 0 });
const inspectionData = ref([]);
const filterType = ref("");

const router = useRouter();

const onSearch = (value) => {
  // 搜索逻辑
  console.log("搜索:", value);
};

const onFilterChange = (value) => {
  // 过滤逻辑
  console.log("过滤类型:", value);
};

const onEdit = (record) => {
  router.push({
    path: "/inspection-list/create",
    query: { id: record.id },
  });
};

const onDelete = (record) => {
  commonListRef.value?.handleDelete(record);
};

const onCreateInspection = () => {
  router.push("/inspection-list/create");
};

const onCopy = (record) => {
  commonListRef.value?.handleCopy(record);
};
</script>

<style scoped>
.object-recognition-list-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background: transparent;
}
.object-recognition-list-container .arco-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}
.object-recognition-list-container .arco-card-body {
  display: flex;
  flex-direction: column;
  flex: 1 1 0;
  min-height: 0;
  padding: 0;
}
.object-recognition-list-container :deep(.arco-table-body) {
  max-height: calc(100vh - 320px);
  overflow-y: auto !important;
}
</style>
