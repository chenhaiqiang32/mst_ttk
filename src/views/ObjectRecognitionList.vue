<template>
  <div class="object-recognition-list-container">
    <CommonList
      :columns="columns"
      v-model:data="modelData"
      v-model:pagination="pagination"
      :title="t('object.title')"
      :subTitle="t('object.subTitle')"
      :searchPlaceholder="t('object.searchPlaceholder')"
      :onSearch="onSearch"
      :onEdit="onEdit"
      :onDelete="onDelete"
      listType="recognition_model"
      :filterStatus="filterType"
    >
      <template #extra>
        <a-button type="primary" @click="onUploadModel">{{
          t("object.uploadModel")
        }}</a-button>
      </template>
    </CommonList>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import CommonList from "@/components/CommonList.vue";
import { useI18n } from "vue-i18n";
const { t } = useI18n();

const columns = computed(() => [
  {
    title: t("object.column.name"),
    dataIndex: "name",
    width: 200,
    render: ({ record }) => record.name || "-",
  },
  {
    title: t("object.column.version"),
    dataIndex: "version_code",
    width: 200,
    render: ({ record }) => record.version_code || "-",
  },
  {
    title: t("object.column.description"),
    dataIndex: "description",
    width: 300,
    render: ({ record }) => record.description || "-",
  },
  {
    title: t("object.column.createTime"),
    dataIndex: "create_time",
    width: 200,
    render: ({ record }) => record.create_time || "-",
  },
  {
    title: t("object.column.operations"),
    slotName: "operations",
    width: 160,
    fixed: "right",
  },
]);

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
