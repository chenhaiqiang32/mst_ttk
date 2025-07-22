<template>
  <div class="common-list-container">
    <a-card>
      <template #title>
        <slot name="title">
          <div
            style="
              display: flex;
              align-items: flex-start;
              flex-direction: column;
            "
          >
            <div class="title">{{ title }}</div>
            <div class="sub-title">{{ subTitle }}</div>
          </div>
        </slot>
      </template>
      <template #extra>
        <slot name="extra"></slot>
      </template>
      <div class="filter-bar">
        <div class="stats">
          <slot name="stats"></slot>
        </div>
        <div class="filters">
          <a-input-search
            v-if="searchPlaceholder"
            v-model="searchValue"
            :placeholder="searchPlaceholder"
            style="width: 180px; margin-right: 16px"
            @search="handleSearch"
            @input="() => {}"
          />
          <slot name="filters"></slot>
        </div>
      </div>
      <div class="common-list-table-scroll">
        <a-table
          :columns="tableColumns"
          :data="data"
          :loading="loading"
          :pagination="false"
          @page-change="handlePageChange"
          @page-size-change="handlePageSizeChange"
          row-key="index"
          :scroll="{ y: tableHeight }"
        >
          <template
            v-for="col in filteredSlotColumns"
            :key="col.dataIndex"
            #[col.slotName]="{ record }"
          >
            <slot :name="col.slotName" :record="record"></slot>
          </template>
          <template #operations="{ record }">
            <slot name="operations" :record="record">
              <a-space>
                <a-button
                  type="text"
                  size="small"
                  @click="() => onEdit && onEdit(record)"
                >
                  {{ t("common.edit") }}
                </a-button>
                <a-button
                  type="text"
                  size="small"
                  status="danger"
                  @click="() => handleDelete(record)"
                >
                  {{ t("common.delete") }}
                </a-button>
              </a-space>
            </slot>
          </template>
        </a-table>
      </div>
    </a-card>
  </div>
  <a-pagination
    class="fixed-pagination"
    :current="pagination.current"
    :page-size="pagination.pageSize"
    :total="pagination.total"
    :show-total="true"
    :show-jumper="false"
    :show-page-size="true"
    :page-size-options="[10, 20, 50, 100]"
    :page-size-position="'right'"
    :total-text="t('commonList.totalText', { total: pagination.total })"
    :page-size-text="
      t('commonList.pageSizeText', { pageSize: pagination.pageSize })
    "
    @change="handlePageChange"
    @page-size-change="handlePageSizeChange"
  />
  <ConfirmDeleteModal ref="confirmDeleteModalRef" />
</template>

<script setup>
import {
  defineProps,
  computed,
  ref,
  watch,
  onMounted,
  defineExpose,
  onUnmounted,
  nextTick,
} from "vue";
import {
  Card,
  Table,
  Input,
  Button,
  Space,
  Scrollbar,
  Pagination,
  Modal,
  Message,
} from "@arco-design/web-vue";
import { getList, deleteItem, duplicateTemplate } from "@/api/auth";
import ConfirmDeleteModal from "./ConfirmDeleteModal.vue";
import { useI18n } from "vue-i18n";
const { t } = useI18n();

// 防抖函数
const debounce = (fn, delay) => {
  let timer = null;
  return function (...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
};

const props = defineProps({
  columns: Array,
  data: Array,
  title: String,
  subTitle: String,
  searchPlaceholder: String,
  pagination: {
    type: Object,
    default: () => ({
      total: 0,
      current: 1,
      pageSize: 10,
    }),
  },
  listType: {
    type: String,
    required: true,
  },
  onSearch: Function,
  onEdit: Function,
  onDelete: Function,
  onCopy: Function,
  filterStatus: {
    type: String,
    default: "",
  },
  filterProjectName: {
    type: String,
    default: "",
  },
  filterDateKeyword: {
    type: String,
    default: "",
  },
  filterTaskExecutor: {
    type: String,
    default: "",
  },
  filterResult: {
    type: String,
    default: "",
  },
  customFetchList: {
    type: Function,
    default: null,
  },
});

const emit = defineEmits(["update:data", "update:pagination"]);

const searchValue = ref("");
const loading = ref(false);

const tableHeight = ref(window.innerHeight - 480);

const updateTableHeight = () => {
  tableHeight.value = window.innerHeight - 480;
};

const confirmDeleteModalRef = ref(null);

// 先定义 fetchList 函数
const fetchList = async () => {
  loading.value = true;
  try {
    let response;
    if (props.customFetchList) {
      response = await props.customFetchList({
        page_number: props.pagination.current,
        page_size: props.pagination.pageSize,
        filter_name: searchValue.value,
        filter_status: props.filterStatus,
        filter_project_name: props.filterProjectName,
        filter_date_keyword: props.filterDateKeyword,
        filter_task_executor: props.filterTaskExecutor,
        filter_result: props.filterResult,
      });
    } else {
      response = await getList({
        list: props.listType,
        page_number: props.pagination.current,
        item_amount_per_page: props.pagination.pageSize,
        filter_name: searchValue.value,
        filter_status: props.filterStatus,
        filter_project_name: props.filterProjectName,
        filter_date_keyword: props.filterDateKeyword,
        filter_task_executor: props.filterTaskExecutor,
        filter_result: props.filterResult,
      });
    }

    if (response && response.data) {
      // 更新父组件的数据
      emit("update:data", response.data.items || response.data.list || []);
      emit("update:pagination", {
        ...props.pagination,
        total: response.data.total_item_amount || 0,
      });
    } else {
      emit("update:data", []);
      emit("update:pagination", {
        ...props.pagination,
        total: 0,
      });
    }
  } catch (error) {
    console.error("获取列表数据失败:", error);
    emit("update:data", []);
    emit("update:pagination", {
      ...props.pagination,
      total: 0,
    });
  } finally {
    loading.value = false;
  }
};

// 然后使用防抖包装 fetchList
const debouncedFetchList = debounce(fetchList, 300);

// 监听所有筛选条件的变化
watch(
  [
    () => props.filterStatus,
    () => props.filterProjectName,
    () => props.filterDateKeyword,
    () => props.filterTaskExecutor,
    () => props.filterResult,
  ],
  () => {
    debouncedFetchList();
  }
);

// 监听搜索框内容变化
watch(searchValue, (newValue) => {
  debouncedFetchList();
});

const handleDelete = (record) => {
  confirmDeleteModalRef.value.show(async () => {
    try {
      await deleteItem({
        list: props.listType,
        method: "delete",
        detail: {
          [props.listType]: {
            id: record.id,
          },
        },
      });
      await fetchList();
    } catch (error) {
      console.error("删除失败:", error);
    }
  });
};

const handleSearch = (value) => {
  searchValue.value = value;
  fetchList();
};

const handlePageChange = async (page) => {
  const newPagination = {
    ...props.pagination,
    current: page,
  };
  emit("update:pagination", newPagination);
  // 等待下一个 tick，确保分页参数已更新
  await nextTick();
  fetchList();
};

const handlePageSizeChange = async (pageSize) => {
  const newPagination = {
    ...props.pagination,
    pageSize,
    current: 1,
  };
  emit("update:pagination", newPagination);
  // 等待下一个 tick，确保分页参数已更新
  await nextTick();
  fetchList();
};

const filteredSlotColumns = computed(() =>
  (props.columns || []).filter(
    (col) => col.slotName && col.slotName !== "operations"
  )
);

const handleCopy = async (record) => {
  try {
    await duplicateTemplate({
      item_id: record.id,
    });
    Message.success("创建副本成功");
    fetchList();
  } catch (error) {
    console.error("创建副本失败:", error);
    Message.error("创建副本失败");
  }
};

const serialNumberColumn = computed(() => ({
  title: t("commonList.serialNumber"),
  width: 80,
  align: "center",
  render: ({ rowIndex }) => {
    const index = rowIndex + 1;
    return String(index).padStart(2, "0");
  },
}));

const tableColumns = computed(() => [
  serialNumberColumn.value,
  ...props.columns.map((col) => ({
    ...col,
    ellipsis: true,
    tooltip: true,
    align: "center",
  })),
]);

// 在组件挂载时获取列表数据
onMounted(() => {
  fetchList();
  window.addEventListener("resize", updateTableHeight);
});

onUnmounted(() => {
  window.removeEventListener("resize", updateTableHeight);
});

// 暴露方法给父组件
defineExpose({
  handleDelete,
  handleCopy,
  fetchList,
});
</script>

<style scoped>
.common-list-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background: transparent;
}

.filter-bar {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  padding: 16px 16px 16px 16px;
}

.stats {
  display: flex;
  align-items: center;
}

.filters {
  display: flex;
  align-items: center;
}

.title {
  font-family: PingFang SC, PingFang SC;
  font-weight: 500;
  font-size: 16px;
  color: #1d2129;
  line-height: 28px;
  text-align: left;
  font-style: normal;
  text-transform: none;
}

.sub-title {
  font-family: PingFang SC, PingFang SC;
  font-weight: 400;
  font-size: 12px;
  color: #86909c;
  text-align: left;
  font-style: normal;
  text-transform: none;
}

.common-list-table-scroll {
  flex: 1 1 0;
  min-height: 0;
  height: 100%;
  position: relative;

  /* Firefox 滚动条样式 */
  scrollbar-width: thin;
  scrollbar-color: #e5e6eb #f7f8fa;
}

/* Webkit 浏览器滚动条样式 */
.common-list-table-scroll::-webkit-scrollbar {
  width: 4px;
  height: 4px;
}

.common-list-table-scroll::-webkit-scrollbar-track {
  background: #f7f8fa;
  border-radius: 2px;
}

.common-list-table-scroll::-webkit-scrollbar-thumb {
  background: #e5e6eb;
  border-radius: 2px;
}

.common-list-table-scroll::-webkit-scrollbar-thumb:hover {
  background: #c9cdd4;
}

:deep(.arco-card) {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

:deep(.arco-card-body) {
  display: flex;
  flex-direction: column;
  flex: 1 1 0;
  min-height: 0;
  padding: 0;
}

:deep(.arco-table-body-wrapper) {
  max-height: 400px;
  overflow-y: auto;
}

:deep(.arco-card-header) {
  border-bottom: 1px solid #e5e6eb;
  height: auto;
  padding: 10px 16px 10px 16px;
}

:deep(.arco-card-header-title) {
  width: 100%;
}

:deep(.arco-pagination) {
  margin: 16px 20px;
  padding: 0;
}

:deep(.arco-pagination-total) {
  color: #1d2129;
}

:deep(.arco-pagination-size-changer) {
  margin-left: 8px;
}

:deep(.arco-table) {
  padding: 0 20px;
}

:deep(.arco-scrollbar) {
  height: 100%;
  max-height: 100%;
}

:deep(.arco-scrollbar-track-vertical) {
  display: block;
  width: 6px;
  background-color: #f2f3f5;
}

:deep(.arco-scrollbar-thumb-vertical) {
  display: block;
  width: 6px;
  background-color: #c9cdd4;
  border-radius: 3px;
}

.fixed-pagination {
  position: fixed;
  right: 48px;
  bottom: 32px;
  z-index: 1000;
  background: #fff;
  padding: 8px 16px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}
</style>
