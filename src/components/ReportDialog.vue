<template>
  <a-modal
    v-model:visible="localVisible"
    title="查看报告"
    :footer="false"
    width="420"
  >
    <div v-for="item in files" :key="item.type" class="report-file-row">
      <img :src="getIconUrl(item.type)" class="file-icon" />
      <div class="file-info">
        <span
          v-if="item.type === 'pdf'"
          class="file-name middle-ellipsis file-name-ellipsis"
          :title="item.name"
        >
          <span class="file-name-prefix">
            {{ item.name.replace(/巡检报告\.pdf$/, "") }}
          </span>
          巡检报告.pdf
        </span>
        <span
          v-else-if="item.type === 'word'"
          class="file-name middle-ellipsis file-name-ellipsis"
          :title="item.name"
        >
          <span class="file-name-prefix">
            {{ item.name.replace(/维保记录表\.docx$/, "") }}
          </span>
          维保记录表.docx
        </span>
        <span
          v-else
          class="file-name middle-ellipsis file-name-ellipsis"
          :title="item.name"
        >
          {{ item.name }}
        </span>
        <span class="file-date">{{ item.date }}</span>
      </div>
      <a
        v-if="item.type === 'pdf' || item.type === 'pnf'"
        @click="preview(item.url)"
        class="file-action"
        >预览</a
      >
      <a :href="item.url" download class="file-action">下载</a>
    </div>
    <div class="dialog-footer">
      <a-button @click="onClose">关闭</a-button>
      <a-button type="primary" @click="downloadAll">全部下载</a-button>
    </div>
  </a-modal>
  <a-modal
    v-model:visible="showPdfPreview"
    :footer="false"
    :width="800"
    :height="600"
    :mask-closable="false"
    :unmount-on-close="true"
  >
    <PdfPreview :url="currentPdfUrl" />
  </a-modal>
</template>

<script setup>
import { computed, watch, ref } from "vue";
import PdfPreview from "./PdfPreview.vue";
import pdfFrameIcon from "@/assets/pdfFrame.svg?url";
import wordFrameIcon from "@/assets/wordFrame.svg?url";

const props = defineProps({
  visible: Boolean,
  pdfUrl: String,
  wordUrl: String,
  pnfUrl: String,
  date: String,
});
const emit = defineEmits(["update:visible"]);

const localVisible = ref(props.visible);
watch(
  () => props.visible,
  (val) => {
    localVisible.value = val;
  }
);
watch(localVisible, (val) => {
  if (val !== props.visible) emit("update:visible", val);
});

const getIconUrl = (type) => {
  switch (type) {
    case "pdf":
      return pdfFrameIcon;
    case "word":
      return wordFrameIcon;
    case "pnf":
      return "https://cdn.jsdelivr.net/gh/edent/SuperTinyIcons/images/svg/file.svg";
    default:
      return "";
  }
};

const files = computed(() =>
  [
    props.pdfUrl
      ? {
          type: "pdf",
          name: props.pdfUrl.split("/").pop() || "报告.pdf",
          url: props.pdfUrl,
          date: props.date,
        }
      : null,
    props.pnfUrl
      ? {
          type: "pnf",
          name: props.pnfUrl.split("/").pop() || "报告.pnf",
          url: props.pnfUrl,
          date: props.date,
        }
      : null,
    props.wordUrl
      ? {
          type: "word",
          name: props.wordUrl.split("/").pop() || "报告.word",
          url: props.wordUrl,
          date: props.date,
        }
      : null,
  ].filter(Boolean)
);

const showPdfPreview = ref(false);
const currentPdfUrl = ref("");

const preview = (url) => {
  currentPdfUrl.value = url;
  showPdfPreview.value = true;
};
const onClose = () => (localVisible.value = false);
const downloadAll = () => {
  files.value.forEach((f) => {
    const a = document.createElement("a");
    a.href = f.url;
    a.download = f.name;
    a.click();
  });
};
</script>

<style scoped>
.report-file-row {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  background: #f7f8fa;
  padding: 12px;
}
.file-icon {
  width: 32px;
  margin-right: 8px;
}
.file-info {
  display: flex;
  flex-direction: column;
  flex: 1;
}
.file-name {
  flex: 1;
}
.file-date {
  color: #86909c;
  font-size: 14px;
  margin-top: 2px;
}
.file-action {
  margin-left: 12px;
  color: #165dff;
  cursor: pointer;
}
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}
.file-name-ellipsis {
  display: inline-flex;
  align-items: center;
  max-width: 300px;
  white-space: nowrap;
  overflow: hidden;
  vertical-align: bottom;
  cursor: pointer;
}
.file-name-prefix {
  max-width: 200px;
  display: inline-block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  vertical-align: bottom;
  margin-right: 0;
  padding-right: 0;
}
</style>
