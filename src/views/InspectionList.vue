<template>
  <div class="inspection-list-container" style="height: 100%">
    <CommonList
      ref="commonListRef"
      :columns="columns"
      v-model:data="inspectionData"
      v-model:pagination="pagination"
      :title="t('inspection.title')"
      :searchPlaceholder="t('inspection.searchPlaceholder')"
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
          :placeholder="t('inspection.selectStatus')"
          @change="onFilterChange"
        >
          <a-option value="">{{ t("inspection.all") }}</a-option>
          <a-option value="draft">{{ t("inspection.draft") }}</a-option>
          <a-option value="enabled">{{ t("inspection.enabled") }}</a-option>
        </a-select>
      </template>
      <template #extra>
        <a-button type="primary" @click="onCreateInspection">{{
          t("inspection.create")
        }}</a-button>
      </template>
      <template #operations="{ record }">
        <a-dropdown trigger="hover">
          <a-button type="text" size="small">...</a-button>
          <template #content>
            <a-doption @click="onCopy(record)">{{
              t("inspection.copy")
            }}</a-doption>
            <a-doption @click="onEdit(record)">{{
              t("common.edit")
            }}</a-doption>
            <a-doption @click="onDelete(record)">{{
              t("common.delete")
            }}</a-doption>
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
          {{
            record.status === "enabled"
              ? t("inspection.enabled")
              : t("inspection.draft")
          }}
        </span>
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
import {
  Button as AButton,
  Select as ASelect,
  Option as AOption,
  Dropdown as ADropdown,
  Doption as ADoption,
  Message,
} from "@arco-design/web-vue";

const commonListRef = ref(null);

const columns = computed(() => [
  {
    title: t("inspection.column.name"),
    dataIndex: "name",
    width: 160,
    render: ({ record }) => record.name || "-",
  },
  {
    title: t("inspection.column.description"),
    dataIndex: "description",
    width: 280,
    render: ({ record }) => record.description || "-",
  },
  {
    title: t("inspection.column.status"),
    dataIndex: "status",
    width: 160,
    slotName: "status",
  },
  {
    title: t("inspection.column.createTime"),
    dataIndex: "create_time",
    width: 160,
    render: ({ record }) => record.create_time || "-",
  },
  {
    title: t("inspection.column.operations"),
    slotName: "operations",
    width: 150,
    fixed: "right",
  },
]);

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
