<template>
  <div class="video-container">
    <video
      ref="videoRef"
      class="video-js"
      :style="{ width: videoWidth, height: videoHeight }"
    ></video>
    <div class="subtitle-container" v-if="currentSubtitle">
      <div class="subtitle-text">{{ currentSubtitle.text }}</div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { ref, shallowRef, onMounted, watch, onBeforeUnmount } from "vue";
import mp4Url from "@/assets/video/test.mp4";
import Videojs from "video.js";
import "video.js/dist/video-js.min.css";

const videoRef = ref(null);
const videoInstance = shallowRef(); // 提高性能
const currentSubtitle = ref(null);

interface SubtitleItem {
  start_time: string;
  end_time: string;
  text: string;
}

const props = defineProps({
  url: {
    type: String,
    default: mp4Url,
  },
  videoWidth: {
    type: String,
    default: "1142px",
  },
  videoHeight: {
    type: String,
    default: "100%",
  },
  seekTime: {
    type: String,
    default: "",
  },
  sttContent: {
    type: Array as () => SubtitleItem[],
    default: () => [],
  },
});
const potions = {
  sources: [
    // 两种播放格式
    {
      type: "video/mp4",
      src: props.url,
    },
  ],
  autoplay: true, // 是否自动播放
  loop: false, // 是否循环播放
  controls: true, // 控制器
  preload: true, // 是否预加载
  language: "zh-CN", // 显示的语言 中文
  playbackRates: [0.5, 1, 1.5, 2], // 播放速度
  poster: "", // 封面图
};
// 时间字符串转秒数
const parseTimeToSeconds = (timeStr: string): number => {
  try {
    const [hours, minutes, secondsWithMs] = timeStr.split(":");
    const [seconds, milliseconds = 0] = secondsWithMs.split(".").map(Number);
    return (
      Number(hours) * 3600 +
      Number(minutes) * 60 +
      Number(seconds) +
      milliseconds / 1000
    );
  } catch {
    return 0;
  }
};

// 监听时间变化
watch(
  () => props.seekTime,
  (newTime) => {
    if (newTime && videoInstance.value) {
      const targetTime = parseTimeToSeconds(newTime);
      try {
        videoInstance.value.currentTime(targetTime);
      } catch (err) {
        console.error("Seek failed:", err);
      }
    }
  }
);

// 监听视频播放时间，更新字幕
const updateSubtitle = () => {
  if (!videoInstance.value || !props.sttContent.length) return;

  const currentTime = videoInstance.value.currentTime();
  const subtitle = props.sttContent.find((item) => {
    const startTime = parseTimeToSeconds(item.start_time);
    const endTime = parseTimeToSeconds(item.end_time);
    return currentTime >= startTime && currentTime <= endTime;
  });

  currentSubtitle.value = subtitle || null;
};

/**
 * 初始化video
 */
const initVideo = () => {
  if (!videoRef.value) return;
  // Videojs第一个参数可以使video标签的id或者目标标签元素，第二个参数为配置项。
  videoInstance.value = Videojs(videoRef.value, potions);

  // 添加时间更新事件监听
  videoInstance.value.on("timeupdate", updateSubtitle);
};
onMounted(() => {
  initVideo();
}); // 组件卸载时清理
onBeforeUnmount(() => {
  if (videoInstance.value) {
    videoInstance.value.dispose();
  }
});
</script>
<style scoped>
.video-container {
  position: relative;
  width: 100%;
  height: 100%;
}

.video-js {
  height: 100%;
}

.video-js .vjs-tech {
  object-fit: fill;
}

.vjs-poster {
  background-size: cover;
}

.subtitle-container {
  position: absolute;
  bottom: 60px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  pointer-events: none;
}

.subtitle-text {
  background-color: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 16px;
  max-width: 80%;
  text-align: center;
}
</style>
