<template>
  <div class="object-recognition-list-container">
    <CommonList
      :columns="columns"
      v-model:data="modelData"
      v-model:pagination="pagination"
      title="模型管理"
      subTitle="管理和配置您的所有模型资源"
      searchPlaceholder="搜索模型名称"
      :onSearch="onSearch"
      :onEdit="onEdit"
      :onDelete="onDelete"
      listType="recognition_model"
      :filterStatus="filterType"
    >
      <template #extra>
        <a-button type="primary" @click="onUploadModel">上传模型</a-button>
      </template>
    </CommonList>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import CommonList from "@/components/CommonList.vue";

const columns = [
  {
    title: "模型名称",
    dataIndex: "name",
    width: 200,
    render: ({ record }) => record.name || "-",
  },
  {
    title: "版本号",
    dataIndex: "version_code",
    width: 200,
    render: ({ record }) => record.version_code || "-",
  },
  {
    title: "描述信息",
    dataIndex: "description",
    width: 300,
    render: ({ record }) => record.description || "-",
  },
  {
    title: "创建时间",
    dataIndex: "create_time",
    width: 200,
    render: ({ record }) => record.create_time || "-",
  },
  {
    title: "操作",
    slotName: "operations",
    width: 160,
    fixed: "right",
  },
];

const pagination = ref({ total: 0, current: 1, pageSize: 10 });
const modelData = ref([]);
const filterType = ref("");

const router = useRouter();

const onSearch = (value) => {
  // 搜索逻辑
  console.log("搜索:", value);
};

const onEdit = (record) => {
  router.push({
    path: "/object-recognition/upload",
    query: { id: record.id },
  });
};

const onDelete = (record) => {
  // 删除逻辑
  console.log("删除:", record);
};

const onUploadModel = () => {
  router.push("/object-recognition/upload");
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
