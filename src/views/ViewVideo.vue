<template>
  <div class="video-list-container">
    <CommonList
      :columns="columns"
      :data="videoData"
      :title="`视频片段 共 ${pagination.total} 个视频`"
      searchPlaceholder="搜索视频名称"
      :pagination="pagination"
      :onSearch="onSearch"
      :customFetchList="fetchVideoList"
    >
      <template #analyze_status="{ record }">
        <VideoProgressStatus
          :id="record.id"
          :analyze_status="record.analyze_status"
          @on-retry="onRetry(record)"
          @on-status-fail="onStatusFail(record)"
          :onClose="
            () =>
              fetchVideoList({
                page_number: pagination.value.current,
                page_size: pagination.value.pageSize,
              })
          "
        />
      </template>
      <template #operations="{ record }">
        <a-button type="text" size="small" @click="onViewDetail(record)"
          >查看详情</a-button
        >
      </template>
      <template #file="{ record }">
        <div
          style="display: flex; align-items: center; justify-content: center"
        >
          <img
            :src="record.cover_file_url"
            alt="cover"
            style="
              width: 56px;
              height: 32px;
              object-fit: cover;
              border-radius: 4px;
              margin-right: 12px;
            "
          />
          <div style="text-align: center">
            <div style="font-weight: 500; color: #1d2129">
              {{ record.file_name }}
            </div>
            <div style="font-size: 12px; color: #86909c">
              {{ formatDuration(record.duration) }}
            </div>
          </div>
        </div>
      </template>
    </CommonList>
  </div>
</template>

<script setup>
import { h, ref, onMounted, watch, reactive, nextTick } from "vue";
import { useRouter, useRoute } from "vue-router";
import CommonList from "@/components/CommonList.vue";
import { DatePicker, Progress, Button } from "@arco-design/web-vue";
import videoImg from "@/assets/videoImg.png";
import videoStatus from "@/assets/videoStatus.svg";
import { getVideoList, retryVideoParse } from "@/api/auth";
import VideoProgressStatus from "@/components/VideoProgressStatus.vue";

const columns = [
  {
    title: "文件",
    dataIndex: "cover_file_url file_name duration",
    slotName: "file",
    width: 260,
  },
  { title: "上传时间", dataIndex: "upload_datetime", width: 180 },
  {
    title: () =>
      h("span", { style: "display: flex; align-items: center;" }, [
        h(videoStatus, {
          style: "width: 16px; height: 16px; margin-right: 4px;",
        }),
        "AI处理状态",
      ]),
    dataIndex: "analyze_status",
    slotName: "analyze_status",
    width: 180,
  },
  { title: "操作", slotName: "operations", width: 120, fixed: "right" },
];

const pagination = ref({ total: 0, current: 1, pageSize: 10 });
const videoData = ref([]);
const router = useRouter();
const route = useRoute();
const executeRecordId = ref("");

// 监听 executeRecordId 的变化
watch(
  executeRecordId,
  (newId) => {
    if (newId) {
      // 当ID存在时，触发一次数据获取
      fetchVideoList({
        page_number: pagination.value.current,
        page_size: pagination.value.pageSize,
      });
    }
  },
  { immediate: true }
);

// 监听分页变化
watch(
  () => pagination.value.current,
  (newPage) => {
    fetchVideoList({
      page_number: newPage,
      page_size: pagination.value.pageSize,
    });
  }
);

watch(
  () => pagination.value.pageSize,
  (newSize) => {
    fetchVideoList({
      page_number: pagination.value.current,
      page_size: newSize,
    });
  }
);

// 获取视频列表数据
const fetchVideoList = async (params = {}) => {
  if (!executeRecordId.value) {
    console.error("执行记录ID不存在");
    return { data: { list: [], total: 0 } };
  }

  try {
    const response = await getVideoList({
      execute_record_id: executeRecordId.value,
      filter_name: params.filter_name || "",
      page_number: params.page_number || 0,
      page_size: params.page_size || 10,
    });

    // 直接更新数据
    if (response.data) {
      videoData.value = response.data.items || [];
      pagination.value.total = response.data.total_item_amount || 0;
    }

    return response;
  } catch (error) {
    console.error("获取视频列表失败:", error);
    videoData.value = [];
    pagination.value.total = 0;
    return { data: { list: [], total: 0 } };
  }
};

const onSearch = (value) => {
  fetchVideoList({
    page_number: pagination.value.current,
    page_size: pagination.value.pageSize,
    filter_name: value,
  });
};

const onRetry = async (record) => {
  try {
    await retryVideoParse({
      video_id: record.id,
    });
    record.analyze_status = "in_progress";
  } catch (error) {
    console.error("重试视频解析失败:", error);
  }
};

const onStatusFail = (record) => {
  record.analyze_status = "failed";
};

const onViewDetail = (record) => {
  router.push({
    name: "VideoDetail",
    query: {
      video_url: record.video_url,
      id: executeRecordId.value,
    },
  });
};

// 秒转化为 HH:MM:SS 格式
function formatDuration(seconds) {
  if (!seconds && seconds !== 0) return "";
  const sec = parseInt(seconds, 10);
  const h = String(Math.floor(sec / 3600)).padStart(2, "0");
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

onMounted(() => {
  // 从路由参数中获取执行记录ID
  executeRecordId.value = route.query.id;
  if (!executeRecordId.value) {
    console.error("未获取到执行记录ID");
  }
});
</script>

<style scoped>
.video-list-container {
  height: 934px;
}
</style>
