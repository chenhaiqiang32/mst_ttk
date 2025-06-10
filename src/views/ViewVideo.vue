<template>
  <div>
    <!-- 顶部详情卡片 -->
    <div class="project-info-card" v-if="detailData">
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
          <div class="project-title">{{ detailData.project_name }}</div>
          <div class="project-meta">
            <span>任务名称：</span>
            <span style="color: #1d2129">{{
              detailData.task_name || "-"
            }}</span>
            ｜<span>任务执行人：</span>
            <span style="color: #1d2129">{{
              (detailData.executor && detailData.executor.name) || "-"
            }}</span>
            ｜<span>任务地址：</span>
            <span style="color: #1d2129">{{
              detailData.execute_address || "-"
            }}</span>
          </div>
          <div class="project-meta">
            <span>任务时长：</span>
            <span style="color: #1d2129">{{ detailData.duration || "-" }}</span>
            ｜<span>实际开始时间：</span>
            <span style="color: #1d2129">{{
              detailData.actual_start_datetime || "-"
            }}</span>
          </div>
        </div>
        <div
          :class="[
            'project-status',
            detailData.task_status === 'enabled'
              ? 'project-status-enabled'
              : 'project-status-disabled',
          ]"
        >
          {{ detailData.task_status === "enabled" ? "启用中" : "已禁用" }}
        </div>
      </div>
      <!-- <div class="project-contacts">
        <div>
          <div>甲方联系人：</div>
          <div style="font-size: 14px; color: #1d2129">
            {{ detailData.client_name || "-" }}
          </div>
        </div>
        <div>
          <div>联系方式：</div>
          <div style="font-size: 14px; color: #1d2129">
            {{ detailData.client_contact || "-" }}
          </div>
        </div>
      </div> -->
    </div>
    <!-- 视频列表 -->
    <div class="video-list-container">
      <CommonList
        :columns="columns"
        :data="videoData"
        :title="`视频片段 共 ${pagination.total} 个视频 （注：巡检过程中暂停会产生多个视频）`"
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
  </div>
</template>

<script setup>
import { h, ref, onMounted, watch, reactive, nextTick } from "vue";
import { useRouter, useRoute } from "vue-router";
import CommonList from "@/components/CommonList.vue";
import { DatePicker, Progress, Button } from "@arco-design/web-vue";
import videoImg from "@/assets/videoImg.png";
import videoStatus from "@/assets/videoStatus.svg";
import {
  getVideoList,
  retryVideoParse,
  getExecuteTaskDetails,
} from "@/api/auth";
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
const detailData = ref(null);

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

onMounted(async () => {
  // 从路由参数中获取执行记录ID
  executeRecordId.value = route.query.id;
  if (!executeRecordId.value) {
    console.error("未获取到执行记录ID");
  } else {
    // 获取顶部详情
    try {
      const res = await getExecuteTaskDetails({
        task_execute_id: executeRecordId.value,
      });
      if (res && res.data) {
        detailData.value = res.data.items[0];
      }
    } catch (e) {
      console.error("获取执行任务详情失败", e);
    }
  }
});
</script>

<style scoped>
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
  margin-bottom: 12px;
}
.project-meta {
  display: flex;
  gap: 10px;
  font-size: 14px;
  color: #86909c;
  align-items: center;
  min-width: 0;
  flex-wrap: wrap;
  line-height: 32px;
  height: 32px;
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
.video-list-container {
  height: 934px;
}
</style>
