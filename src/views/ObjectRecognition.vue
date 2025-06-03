<template>
  <div class="object-recognition-container">
    <a-page-header title="物体识别模型" sub-title="资源管理">
      <template #extra>
        <a-button type="primary">上传模型</a-button>
      </template>
    </a-page-header>

    <a-card class="model-list">
      <a-table :columns="columns" :data="modelData" />
    </a-card>
  </div>
</template>

<script setup>
import { ref } from "vue";

const columns = [
  {
    title: "模型名称",
    dataIndex: "name",
  },
  {
    title: "版本",
    dataIndex: "version",
  },
  {
    title: "创建时间",
    dataIndex: "createTime",
  },
  {
    title: "操作",
    dataIndex: "actions",
  },
];

const modelData = ref([
  {
    name: "物体检测模型",
    version: "v1.0.0",
    createTime: "2023-05-10",
    actions: "查看|下载|删除",
  },
]);
</script>

<style scoped>
.object-recognition-container {
  padding: 20px;
}

.model-list {
  margin-top: 20px;
}
</style>
