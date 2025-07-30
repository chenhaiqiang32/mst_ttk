<template>
  <div class="project-list-container">
    <CommonList
      ref="commonListRef"
      :columns="columns"
      v-model:data="projectData"
      v-model:pagination="pagination"
      :title="t('project.myProjects')"
      :searchPlaceholder="t('project.searchPlaceholder')"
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
          :placeholder="t('project.selectStatus')"
          @change="onFilterChange"
        >
          <a-option value="">{{ t("project.all") }}</a-option>
          <a-option value="draft">{{ t("project.paused") }}</a-option>
          <a-option value="enabled">{{ t("project.enabled") }}</a-option>
        </a-select>
      </template>
      <template #extra>
        <a-button type="primary" @click="onCreateProject">{{
          t("project.newProject")
        }}</a-button>
      </template>
      <template #operations="{ record }">
        <a-dropdown trigger="hover">
          <a-button type="text" size="small">...</a-button>
          <template #content>
            <a-doption @click="onPause(record)">{{
              record.status === "enabled"
                ? t("project.pause")
                : t("project.enable")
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
      <template #info="{ record }">
        <div class="info-cell">
          <div class="main-title" :title="record.info.title">
            {{ record.info.title }}
          </div>
          <div class="sub-title" :title="record.info.subTitle">
            {{ record.info.subTitle }}
          </div>
        </div>
      </template>
      <template #desc="{ record }">
        <span class="ellipsis" :title="record.desc">{{ record.desc }}</span>
      </template>
      <template #clientContact="{ record }">
        <div class="contact-cell">
          <div class="main-title">{{ record.client_name }}</div>
          <div class="sub-title">{{ record.client_contact }}</div>
        </div>
      </template>
      <template #projectManager="{ record }">
        <span class="manager-bubble">{{
          record.project_manager ? record.project_manager.name : ""
        }}</span>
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
          <span class="status-text">{{
            record.status === "enabled"
              ? t("project.enabled")
              : t("project.paused")
          }}</span>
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
import { projectPause, projectStart } from "@/api/auth";

const commonListRef = ref(null);

const columns = computed(() => [
  {
    title: t("project.column.info"),
    dataIndex: "name",
    width: 120,
    render: ({ record }) => record.name || "-",
  },
  {
    title: t("project.column.description"),
    dataIndex: "description",
    width: 240,
    render: ({ record }) => record.description || "-",
  },
  {
    title: t("project.column.location"),
    dataIndex: "location",
    width: 120,
    render: ({ record }) => record.location || "-",
  },
  {
    title: t("project.column.clientContact"),
    dataIndex: "clientContact",
    slotName: "clientContact",
    width: 160,
  },
  {
    title: t("project.column.projectManager"),
    dataIndex: "project_manager",
    slotName: "projectManager",
    width: 160,
  },
  {
    title: t("project.column.status"),
    dataIndex: "status",
    slotName: "status",
    width: 100,
  },
  {
    title: t("project.column.createTime"),
    dataIndex: "create_time",
    width: 160,
    render: ({ record }) => record.create_time || "-",
  },
  {
    title: t("project.column.operations"),
    slotName: "operations",
    width: 150,
    fixed: "right",
  },
]);

const pagination = ref({ total: 0, current: 1, pageSize: 10 });
const projectData = ref([]);
const filterType = ref("");

const router = useRouter();

const onSearch = (value) => {
  // 搜索逻辑
  console.log("搜索:", value);
};

const onEdit = (record) => {
  router.push({
    path: "/project-list/create",
    query: { id: record.id },
  });
};

const onDelete = (record) => {
  commonListRef.value?.handleDelete(record);
};

const onCreateProject = () => {
  router.push("/project-list/create");
};

const onView = (record) => {
  // 查看详情逻辑
  console.log("项目详情:", record);
};

const onPause = async (record) => {
  try {
    const data = { item_id: record.id };
    if (record.status === "enabled") {
      await projectPause(data);
    } else {
      await projectStart(data);
    }
    // 重新获取列表数据
    if (commonListRef.value) {
      commonListRef.value.fetchList();
    }
  } catch (error) {
    console.error("操作失败:", error);
  }
};

const onFilterChange = (value) => {
  // 过滤逻辑
  console.log("过滤:", value);
};
</script>

<style scoped>
.project-list-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background: transparent;
}
.project-list-container .arco-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}
.project-list-container .arco-card-body {
  display: flex;
  flex-direction: column;
  flex: 1 1 0;
  min-height: 0;
  padding: 0;
}
.project-list-container :deep(.arco-table-body) {
  max-height: calc(100vh - 320px);
  overflow-y: auto !important;
}
.info-cell .main-title,
.contact-cell .main-title {
  font-weight: 500;
  font-size: 14px;
  color: #1d2129;
  line-height: 20px;
}
.info-cell .sub-title,
.contact-cell .sub-title {
  font-size: 12px;
  color: #86909c;
  line-height: 18px;
}
.ellipsis {
  display: inline-block;
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: bottom;
  cursor: pointer;
}
.manager-bubble {
  display: inline-block;
  padding: 2px 16px;
  background: #f5f8ff;
  color: #165dff;
  border-radius: 16px;
  font-size: 14px;
  font-weight: 500;
  text-align: center;
  margin: 4px 0;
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
  margin-right: 8px;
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
