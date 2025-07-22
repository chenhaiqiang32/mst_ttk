<template>
  <div style="height: 100vh; display: flex; overflow: auto">
    <a-layout>
      <a-layout-header class="header_css" @click="goBack">
        <div
          style="
            display: flex;
            align-items: center;
            gap: 8px;
            height: 44px;
            border-bottom: 1px solid #f5f5f5;
            padding-left: 16px;
          "
        >
          <span style="cursor: pointer">
            <svg width="24" height="24" viewBox="0 0 24 24">
              <path
                d="M15 18l-6-6 6-6"
                stroke="#101010"
                stroke-width="2"
                fill="none"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </span>
          <span style="font-size: 20px; color: #101010; font-weight: 500">{{
            detailInfo.task.task_name
          }}</span>
        </div>
      </a-layout-header>
      <ScrollContainer
        height="calc(100vh - 148px)"
        class="main-layout-container"
      >
        <a-layout>
          <a-layout-sider
            :resize-directions="['right']"
            class="layout_left"
            :style="{
              minWidth: hiddenRight ? '90%' : '50%',
              width: '50%',
              display: 'flex',
            }"
          >
            <div class="left_title">
              {{ detailInfo.task.task_name }}
            </div>
            <div style="height: 412px">
              <MyVideo
                v-if="isLoaded"
                :videoWidth="vw"
                :url="detailInfo.task.video_url"
                :seek-time="selectTime"
                :sttContent="detailInfo.stt_content"
              ></MyVideo>
            </div>
            <div class="menu_btn">
              <img :src="menuIcon" />
              <span>{{ t("videoDetail.chapter") }}</span>
            </div>
            <div class="video_list">
              <div
                v-for="(item, index) in detailInfo.result.report
                  .inspection_chunks"
                :key="index"
                :class="['video_item', selectChunk === index ? 'select' : '']"
                @click="changeSeTime(item, index)"
              >
                <div class="video_box">
                  <a-image
                    :width="150"
                    :height="102"
                    :src="item.snapshot_img"
                    :preview="false"
                  ></a-image>
                </div>
                <div class="video_time">
                  <div class="time_text">{{ item.snapshot_time }}</div>
                  <div
                    v-if="
                      index + 1 !==
                      detailInfo.result.report.inspection_chunks.length
                    "
                    class="time_line"
                  ></div>
                </div>
                <a-tooltip :content="item.transcribed_text">
                  <div class="video_title">{{ item.transcribed_text }}</div>
                </a-tooltip>
              </div>
            </div>
          </a-layout-sider>
          <a-layout-content
            :class="['layout_right', hiddenRight ? 'hidden' : '']"
          >
            <div class="right_header">
              <div class="menu_list">
                <div
                  :class="['menu_item', selectShowView === 1 ? 'select' : '']"
                  @click="changeShow(1)"
                >
                  <div class="icon">
                    <a-image
                      :width="24"
                      :height="24"
                      :src="Write"
                      :preview="false"
                    ></a-image>
                  </div>
                  <div class="icon_s">
                    <a-image
                      :width="24"
                      :height="24"
                      :src="WriteSe"
                      :preview="false"
                    ></a-image>
                  </div>
                  <span>{{ t("videoDetail.transcribe") }}</span>
                </div>

                <div
                  :class="['menu_item', selectShowView === 3 ? 'select' : '']"
                  @click="changeShow(3)"
                >
                  <div class="icon">
                    <a-image
                      :width="24"
                      :height="24"
                      :src="Time"
                      :preview="false"
                    ></a-image>
                  </div>
                  <div class="icon_s">
                    <a-image
                      :width="24"
                      :height="24"
                      :src="TimeSe"
                      :preview="false"
                    ></a-image>
                  </div>
                  <span>{{ t("videoDetail.importantMoment") }}</span>
                </div>
                <div
                  :class="['menu_item', selectShowView === 4 ? 'select' : '']"
                  @click="changeShow(4)"
                >
                  <div class="icon">
                    <a-image
                      :width="24"
                      :height="24"
                      :src="Data"
                      :preview="false"
                    ></a-image>
                  </div>
                  <div class="icon_s">
                    <a-image
                      :width="24"
                      :height="24"
                      :src="DataSe"
                      :preview="false"
                    ></a-image>
                  </div>
                  <span>{{ t("videoDetail.importantData") }}</span>
                </div>
                <div
                  :class="['menu_item', selectShowView === 5 ? 'select' : '']"
                  @click="changeShow(5)"
                >
                  <div class="icon">
                    <a-image
                      :width="24"
                      :height="24"
                      :src="Time"
                      :preview="false"
                    ></a-image>
                  </div>
                  <div class="icon_s">
                    <a-image
                      :width="24"
                      :height="24"
                      :src="TimeSe"
                      :preview="false"
                    ></a-image>
                  </div>
                  <span>{{ t("videoDetail.snapshot") }}</span>
                </div>
              </div>
              <img
                :src="Retract"
                style="cursor: pointer; flex-shrink: 0"
                @click="changeHidden"
              />
            </div>
            <div class="right_show">
              <!-- 转写 -->
              <div v-if="selectShowView === 1" class="wirte_show">
                <div
                  v-for="(item, index) in detailInfo.vttDataList"
                  :key="index"
                  :class="['write_item']"
                >
                  <!-- <div class="write_avatar">
                    <a-image :width="44" :height="44"></a-image>
                  </div> -->
                  <div class="write_info">
                    <div class="top">
                      <!-- <div class="name">用户名称</div> -->
                      <div class="time">{{ item.startTime }}</div>
                    </div>
                    <div class="desc">
                      {{ item.content }}
                    </div>
                  </div>
                </div>
              </div>
              <!-- 抓拍 -->
              <div
                v-if="selectShowView === 2 && detailInfo.attachments"
                class="photo_show"
              >
                <div
                  v-for="(item, index) in detailInfo.attachments
                    .attachment_urls"
                  :key="index"
                  class="photo_item"
                >
                  <a-image :width="300" :height="164" :src="item"></a-image>
                </div>
              </div>
              <!-- 重要时刻 -->
              <div v-if="selectShowView === 3" class="time_show">
                <div
                  v-for="(item, index) in detailInfo.result.importantMoments"
                  :key="index"
                  class="time_item"
                >
                  <a-image
                    :width="160"
                    :height="92"
                    :src="item.img_url"
                  ></a-image>
                  <div class="time_info">
                    <div class="time_top">{{ item.shotTime }}</div>
                    <div class="time_bottom">{{ item.description }}</div>
                  </div>
                </div>
              </div>
              <!-- 重要数据 -->
              <div v-if="selectShowView === 4" class="data_show">
                <div
                  v-for="(item, index) in detailInfo.result.dataGroups"
                  :key="index"
                  class="data_item"
                >
                  <div class="data_title">{{ item.entity }}</div>
                  <div
                    v-for="(value, num) in item.data"
                    :key="'num' + num"
                    class="data_info"
                  >
                    {{ value.prop }}：{{ value.value }}
                  </div>
                </div>
              </div>
              <!-- 抓拍 -->
              <div v-if="selectShowView === 5" class="time_show snapshot_show">
                <div
                  v-for="(item, index) in detailInfo.result.snapshots"
                  :key="index"
                  class="time_item snapshot_item"
                >
                  <div class="snapshot_image">
                    <a-image
                      :width="160"
                      :height="92"
                      :src="item.url"
                      :preview="true"
                    ></a-image>
                  </div>
                  <div class="time_info">
                    <div class="time_top">{{ item.shoot_datetime }}</div>
                    <a-tooltip :content="item.name">
                      <div class="time_bottom">{{ item.name }}</div>
                    </a-tooltip>
                  </div>
                </div>
              </div>
              <div v-if="showNoData" class="show_container">
                <div class="no_data">
                  <a-image :width="38" :height="38" :src="NoData"></a-image>
                  <span>{{ t("videoDetail.noData") }}</span>
                </div>
              </div>
            </div>
          </a-layout-content>
        </a-layout>
      </ScrollContainer>
    </a-layout>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Message } from "@arco-design/web-vue";
import MyVideo from "../components/MyVideo.vue";
import { getVideoDetails } from "../api/auth";
import { IconLeft } from "@arco-design/web-vue/es/icon";
import ScrollContainer from "../components/ScrollContainer.vue";
import { useI18n } from "vue-i18n";
const { t } = useI18n();

// Import assets
import NoData from "../assets/video/no_data.png";
import menuIcon from "../assets/video/menu.svg?url";
import WriteSe from "../assets/video/writeS.png";
import Write from "../assets/video/write.png";
import Summary from "../assets/video/summary.png";
import SummarySe from "../assets/video/summaryS.png";
import Time from "../assets/video/time.png";
import TimeSe from "../assets/video/timeS.png";
import Data from "../assets/video/data.png";
import DataSe from "../assets/video/dataS.png";
import Retract from "../assets/video/retract.svg?url";

const route = useRoute();
const router = useRouter();
const goPath = () => {};
const vw = ref("100%");
const hiddenRight = ref(false);
const isLoaded = ref(false);
const selectChunk = ref(0);
const selectTime = ref("");

const changeSeTime = (item, index) => {
  selectTime.value = item.snapshot_time;
  selectChunk.value = index;
};

const detailInfo = ref({
  stt_content: [],
  attachments: {
    attachment_urls: [],
  },
  result: {
    dataGroups: [],
    importantMoments: [],
    snapshots: [],
    report: {
      inspection_chunks: [],
    },
  },
  task: {
    video_url: "",
    task_name: "",
  },
  vttDataList: [],
});

// 正则处理vtt
function convertSubtitles(text) {
  // 1. 按空行分割段落
  const blocks = text.split(/\n\s*\n/); // 处理可能存在的空行

  return blocks
    .map((block) => {
      // 2. 分割每行并过滤空行
      const lines = block.split("\n").filter((line) => line.trim() !== "");

      // 3. 验证基本格式
      if (lines.length < 2) return null;

      // 4. 解析时间轴
      const timeMatch = lines[0].match(
        /(\d{2}:\d{2}:\d{2}\.\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}\.\d{3})/
      );
      if (!timeMatch) return null;

      // 5. 合并内容行
      const content = lines
        .slice(1) // 跳过时间行
        .map((line) => line.trim().replace(/\s+/g, " ")) // 清理空格
        .join(" ") // 合并多行内容
        .replace(/\s+$/, ""); // 去除结尾空格

      return {
        startTime: timeMatch[1],
        endTime: timeMatch[2],
        content,
      };
    })
    .filter(Boolean); // 过滤无效段落
}

const changeHidden = () => {
  hiddenRight.value = !hiddenRight.value;
};

const selectShowView = ref(1);
const showNoData = ref(false);

const changeShow = (index) => {
  selectShowView.value = index;
  hiddenRight.value = false;
  if (index === 1) {
    if (detailInfo.value.vttDataList.length === 0) {
      showNoData.value = true;
    } else {
      showNoData.value = false;
    }
  }
  if (index === 3) {
    if (detailInfo.value.result.importantMoments.length === 0) {
      showNoData.value = true;
    } else {
      showNoData.value = false;
    }
  }
  if (index === 4) {
    if (detailInfo.value.result.dataGroups.length === 0) {
      showNoData.value = true;
    } else {
      showNoData.value = false;
    }
  }
  if (index === 5) {
    if (detailInfo.value.result.snapshots.length === 0) {
      showNoData.value = true;
    } else {
      showNoData.value = false;
    }
  }
};

const goBack = () => {
  router.push({
    name: "ViewVideo",
    query: { id: route.query.id },
  });
};

onMounted(async () => {
  try {
    const videoUrl = route.query.video_url;
    if (!videoUrl) {
      Message.error("视频URL参数缺失");
      return;
    }

    const res = await getVideoDetails({ video_url: videoUrl });
    if (res.code === 200) {
      if (res.data.item_detail?.stt_content_vtt) {
        detailInfo.value.vttDataList = convertSubtitles(
          res.data.item_detail.stt_content_vtt
        );
      }
      detailInfo.value.result.dataGroups = res.data.item_detail.data_group;
      detailInfo.value.result.importantMoments =
        res.data.item_detail.important_moments;
      detailInfo.value.result.important_data =
        res.data.item_detail.important_data;
      detailInfo.value.task.video_url = res.data.item_detail.video_url;
      detailInfo.value.task.task_name = res.data.item_detail.task_name;
      detailInfo.value.stt_content = res.data.item_detail.stt_content;
      detailInfo.value.result.report.inspection_chunks =
        res.data.item_detail.inspection_chunks;
      // 初始化抓拍数据
      detailInfo.value.result.snapshots = res.data.item_detail.snapshots || [];
    } else {
      Message.error(res.message || "获取视频详情失败");
    }
  } catch (error) {
    Message.error("获取视频详情失败");
    console.error(error);
  } finally {
    isLoaded.value = true;
  }
});
</script>

<style scoped>
.header_css {
  height: 44px;
  display: flex;
  align-items: center;
  border-bottom: 1px solid #f5f5f5;
  box-sizing: border-box;
  font-weight: bold;
  flex-shrink: 0;
}

.main-layout-container {
  height: calc(100vh - 44px);
}

.header_css span {
  color: #101010;
  font-weight: 500;
  font-size: 20px;
  line-height: 0;
  cursor: pointer;
}

.layout_left {
  width: fit-content;
  box-sizing: border-box;
  padding: 20px 32px !important;
}

.layout_left .left_title {
  margin-bottom: 12px;
  color: #333333;
  font-weight: 500;
  font-size: 20px;
  line-height: 30px;
}

.layout_left .menu_btn {
  display: flex;
  margin: 36px 0;
  background: #0085ff;
  border-radius: 4px;
  padding: 4px 24px;
  width: fit-content;
  font-weight: 400;
  font-size: 16px;
  line-height: 24px;
  color: #fff;
  align-items: center;
}

.layout_left .menu_btn span {
  margin-left: 4px;
}

.layout_left .video_list {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  overflow-y: hidden;
  overflow-x: auto;
}

.layout_left .video_list .video_item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  cursor: pointer;
}

.layout_left .video_list .video_item .video_box {
  width: 188px;
  height: 106px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background-color: #000;
  box-sizing: border-box;
  border: 2px solid transparent;
}

.layout_left .video_list .video_item .video_time {
  display: flex;
  margin: 12px 0;
  align-items: center;
}

.layout_left .video_list .video_item .video_time .time_text {
  padding: 4px 14px;
  border-radius: 4px;
  background: #ecedf2;
  color: #2a2b2d;
  font-weight: 400;
  font-size: 12px;
  line-height: 18px;
}

.layout_left .video_list .video_item .video_time .time_line {
  width: 132px;
  height: 2px;
  background-color: #edecf1;
}

.layout_left .video_list .video_item .video_title {
  font-weight: 500;
  font-size: 16px;
  line-height: 24px;
  width: fit-content;
  max-width: 148px;
  color: #6d6d6d;
  min-height: 48px;
  flex: 1;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
  -webkit-line-clamp: 2;
  text-overflow: ellipsis;
  white-space: normal;
  text-align: start;
}

.layout_left .video_list .video_item.select .video_box {
  border: 2px solid #5a9cff;
}

.layout_left .video_list .video_item.select .video_time .video_text {
  background: #0085ff;
  color: #ffffff;
}

.layout_left .video_list .video_item.select .video_title {
  color: #0085ff;
}

.layout_right {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.layout_right .right_header {
  display: flex;
  flex-wrap: wrap;
  width: 100%;
  box-sizing: border-box;
  padding: 30px 24px 18px;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #e7e7e7;
}

.layout_right .right_header .menu_list {
  display: flex;
  flex-wrap: wrap;
}

.layout_right .right_header .menu_list .menu_item {
  display: flex;
  flex-shrink: 0;
  padding-bottom: 10px;
  font-weight: 500;
  font-size: 20px;
  line-height: 30px;
  color: #333333;
  border-bottom: 2px solid transparent;
  margin-right: 12px;
  margin-bottom: 12px;
  cursor: pointer;
}

.layout_right .right_header .menu_list .menu_item .icon {
  display: flex;
  margin-right: 10px;
}

.layout_right .right_header .menu_list .menu_item .icon_s {
  margin-right: 10px;
  display: none;
}

.layout_right .right_header .menu_list .menu_item:first-child {
  margin-left: 0;
}

.layout_right .right_header .menu_list .menu_item.select {
  color: #0085ff;
  border-color: #0085ff;
}

.layout_right .right_header .menu_list .menu_item.select .icon {
  display: none;
}

.layout_right .right_header .menu_list .menu_item.select .icon_s {
  display: flex;
}

.layout_right .right_show {
  flex: 1;
  width: 100%;
  box-sizing: border-box;
  padding: 30px 24px;
  max-height: 75vh;
  overflow-y: auto;
}

.layout_right .right_show .show_container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: #f3f3f3;
}

.layout_right .right_show .show_container .no_data {
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #666;
}

.layout_right .right_show .show_container .no_data span {
  margin-top: 20px;
}

.layout_right .right_show .wirte_show {
  display: flex;
  flex-direction: column;
}

.layout_right .right_show .wirte_show .write_item {
  display: flex;
  margin-bottom: 32px;
  cursor: pointer;
}

.layout_right .right_show .wirte_show .write_item .write_avatar {
  margin-right: 12px;
}

.layout_right .right_show .wirte_show .write_item .write_info {
  display: flex;
  flex-direction: column;
}

.layout_right .right_show .wirte_show .write_item .write_info .top {
  display: flex;
  align-items: center;
}

.layout_right .right_show .wirte_show .write_item .write_info .top .name {
  font-weight: 500;
  font-size: 16px;
  line-height: 24px;
  color: #333333;
  margin-right: 12px;
}

.layout_right .right_show .wirte_show .write_item .write_info .top .time {
  font-weight: 400;
  font-size: 14px;
  line-height: 21px;
  color: #666666;
}

.layout_right .right_show .wirte_show .write_item .write_info .desc {
  width: fit-content;
  max-width: 100%;
  font-weight: 400;
  font-size: 14px;
  line-height: 21px;
  color: #333333;
}

.layout_right
  .right_show
  .wirte_show
  .write_item.select
  .write_info
  .top
  .name {
  color: #0085ff;
}

.layout_right
  .right_show
  .wirte_show
  .write_item.select
  .write_info
  .top
  .time {
  color: #0085ff;
}

.layout_right .right_show .photo_show {
  display: flex;
  flex-wrap: wrap;
}

.layout_right .right_show .photo_show .photo_item {
  margin: 10px;
}

.layout_right .right_show .time_show {
  display: flex;
  flex-direction: column;
}

.layout_right .right_show .time_show .time_item {
  padding: 20px 10px;
  display: flex;
  border-bottom: 1px solid #e7e7e7;
}

.layout_right .right_show .time_show .time_item .time_info {
  display: flex;
  flex-direction: column;
  margin-left: 12px;
}

.layout_right .right_show .time_show .time_item .time_info .time_top {
  font-size: 18px;
  color: #666;
  font-weight: 500;
  line-height: 1.5;
}

.layout_right .right_show .time_show .time_item .time_info .time_bottom {
  margin-top: 4px;
  font-size: 14px;
  color: #333;
  font-weight: 400;
  line-height: 1.5;
}

.layout_right .right_show .data_show {
  display: flex;
  flex-direction: column;
}

.layout_right .right_show .data_show .data_item {
  padding: 20px 10px;
  display: flex;
  flex-direction: column;
  border-bottom: 1px solid #e7e7e7;
}

.layout_right .right_show .data_show .data_item .data_title {
  font-size: 20px;
  font-weight: 500;
  line-height: 1.5;
  color: #333;
}

.layout_right .right_show .data_show .data_item .data_info {
  font-size: 14px;
  line-height: 1.5;
  font-weight: 400;
  color: #666;
}

.layout_right.hidden {
  display: flex;
  flex-direction: column;
}

.layout_right.hidden .right_header {
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
  border-color: transparent;
}

.layout_right.hidden .right_header .menu_list {
  display: flex;
  align-items: center;
  flex-direction: column;
}

.layout_right.hidden .right_header .menu_list .menu_item {
  margin-bottom: 50px;
  border-color: transparent;
  margin-left: 0;
}

.layout_right.hidden .right_header .menu_list .menu_item .icon {
  display: flex;
}

.layout_right.hidden .right_header .menu_list .menu_item .icon_s {
  display: none;
}

.layout_right.hidden .right_header .menu_list .menu_item span {
  display: none;
}

.layout_right.hidden .right_show {
  display: none;
}

:deep(.arco-layout-has-sider) {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

:deep(.arco-layout-sider-children) {
  flex: 1;
}

.snapshot_show {
  padding: 16px;
}

.snapshot_item {
  padding: 16px;
  margin-bottom: 16px;
  border-radius: 8px;
  border: 1px solid #e7e7e7;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  background: #fff;
}

.snapshot_item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.snapshot_image {
  border-radius: 4px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.snapshot_image img {
  transition: transform 0.3s ease;
}

.snapshot_image:hover img {
  transform: scale(1.05);
}

.snapshot_item .time_info {
  margin-left: 16px;
  justify-content: center;
}

.snapshot_item .time_top {
  font-size: 16px;
  color: #165dff;
  font-weight: 500;
  line-height: 1.5;
  margin-bottom: 8px;
}

.snapshot_item .time_bottom {
  font-size: 14px;
  color: #1d2129;
  font-weight: 400;
  line-height: 1.5;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
