<script setup>
import { useVideoProgressSocket } from "./useVideoProgressSocket";
import { Progress, Button } from "@arco-design/web-vue";
import { computed, watch } from "vue";
import { IconRefresh } from "@arco-design/web-vue/es/icon";

const props = defineProps({
  id: { type: [String, Number], required: true },
  analyze_status: { type: String, required: true },
  type: { type: String, default: "video" },
  onClose: { type: Function, default: null },
});
const emit = defineEmits(["on-retry", "on-status-fail"]);

const shouldConnect = computed(() => props.analyze_status === "in_progress");
console.log("shouldConnect", shouldConnect.value);
const { progress, status, retry } = useVideoProgressSocket(
  props.id,
  shouldConnect,
  props.type,
  props.onClose
);

const statusText = computed(() => {
  const isVideo = props.type === "video";
  const statusMap = {
    video: {
      pending: "等待中",
      processing: "推理中",
      success: "推理完成",
      fail: "推理失败",
      complete: "推理完成",
      failed: "推理失败",
    },
    report: {
      pending: "等待生成",
      processing: "生成中",
      success: "生成完成",
      fail: "生成失败",
      complete: "生成完成",
      failed: "生成失败",
    },
  };

  if (props.analyze_status === "pending") return statusMap[props.type].pending;
  if (props.analyze_status === "in_progress") {
    if (status.value === "processing") return statusMap[props.type].processing;
    if (status.value === "success") return statusMap[props.type].success;
    if (status.value === "fail") return statusMap[props.type].fail;
  }
  if (props.analyze_status === "complete")
    return statusMap[props.type].complete;
  if (props.analyze_status === "failed") return statusMap[props.type].failed;
  return "-";
});

const statusColor = computed(() => {
  if (props.analyze_status === "pending") return "#86909c";
  if (props.analyze_status === "in_progress") {
    if (status.value === "processing") return "#2468f2";
    if (status.value === "success") return "#00b42a";
    if (status.value === "fail") return "#f53f3f";
  }
  if (props.analyze_status === "complete") return "#00b42a";
  if (props.analyze_status === "failed") return "#f53f3f";
  return "#1d2129";
});

const showProgress = computed(() => {
  return (
    props.analyze_status === "in_progress" && status.value === "processing"
  );
});

watch(
  () => status.value,
  (val) => {
    if (props.analyze_status === "in_progress" && val === "fail") {
      emit("on-status-fail");
    }
  }
);
</script>

<template>
  <span v-if="showProgress" class="processing-status">
    <span class="processing-text">{{ statusText }}</span>
    <span class="processing-progress-wrap">
      <a-progress
        :percent="progress * 0.01"
        size="small"
        :show-text="false"
        class="processing-progress"
        style="width: 80px; margin-left: 0; margin-right: 6px"
      />
      <span class="processing-percent">{{ Math.round(progress) }}%</span>
    </span>
  </span>
  <span
    v-else-if="analyze_status === 'failed'"
    :style="{ color: statusColor, fontWeight: 500 }"
  >
    {{ statusText }}
    <a-button
      class="retry-btn"
      type="text"
      size="small"
      @click="emit('on-retry')"
    >
      <icon-refresh class="retry-icon" />重试
    </a-button>
  </span>
  <span v-else :style="{ color: statusColor, fontWeight: 500 }">
    {{ statusText }}
  </span>
</template>

<style scoped>
.retry-btn {
  color: #1890ff !important;
  background: #e8f5ff !important;
  border-radius: 10px !important;
  margin-left: 8px;
  font-weight: 500;
  border: none !important;
  width: 56px;
  height: 21px;
  padding: 0 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  line-height: 1;
}
.retry-icon {
  margin-right: 2px;
  font-size: 12px;
  vertical-align: middle;
}
.processing-status {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.processing-text {
  color: #2468f2;
  font-weight: 600;
  font-size: 14px;
}
.processing-progress-wrap {
  display: flex;
  align-items: center;
  margin-top: 2px;
}
.processing-progress :deep(.arco-progress-line-inner) {
  height: 6px !important;
  border-radius: 4px;
}
.processing-percent {
  color: #2468f2;
  font-size: 14px;
  font-weight: 500;
  margin-left: 2px;
}
</style>
