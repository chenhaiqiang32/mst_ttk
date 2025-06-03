<template>
  <div class="pdf-preview-container">
    <div class="pdf-toolbar">
      <div class="page-controls">
        <a-button-group>
          <a-button @click="prevPage" :disabled="currentPage <= 1">
            <template #icon><icon-left /></template>
          </a-button>
          <a-button @click="nextPage" :disabled="currentPage >= totalPages">
            <template #icon><icon-right /></template>
          </a-button>
        </a-button-group>
        <span class="page-info">{{ currentPage }} / {{ totalPages }}</span>
      </div>
      <div class="zoom-controls">
        <a-button-group>
          <a-button @click="zoomOut">
            <template #icon><icon-minus /></template>
          </a-button>
          <a-button @click="zoomIn">
            <template #icon><icon-plus /></template>
          </a-button>
        </a-button-group>
      </div>
    </div>
    <div class="pdf-viewer" ref="pdfContainer">
      <div v-if="loading" class="loading-container">
        <a-spin dot>
          <div class="loading-text">PDF加载中...</div>
        </a-spin>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from "vue";
import * as pdfjsLib from "pdfjs-dist";
import { Button, ButtonGroup, Spin } from "@arco-design/web-vue";
import {
  IconLeft,
  IconRight,
  IconPlus,
  IconMinus,
} from "@arco-design/web-vue/es/icon";

// 设置 PDF.js worker 路径
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

const props = defineProps({
  url: {
    type: String,
    required: true,
  },
});

const pdfContainer = ref(null);
const currentPage = ref(1);
const totalPages = ref(0);
const scale = ref(1.0);
const loading = ref(false);
let pdfDoc = null;

const loadPDF = async () => {
  loading.value = true;
  try {
    pdfDoc = await pdfjsLib.getDocument(props.url).promise;
    totalPages.value = pdfDoc.numPages;
    await renderPage();
  } catch (error) {
    console.error("Error loading PDF:", error);
  } finally {
    loading.value = false;
  }
};

const renderPage = async () => {
  if (!pdfDoc) return;

  loading.value = true;
  try {
    const page = await pdfDoc.getPage(currentPage.value);
    const viewport = page.getViewport({ scale: scale.value });

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    canvas.height = viewport.height;
    canvas.width = viewport.width;

    pdfContainer.value.innerHTML = "";
    pdfContainer.value.appendChild(canvas);

    await page.render({
      canvasContext: context,
      viewport: viewport,
    }).promise;
  } catch (error) {
    console.error("Error rendering page:", error);
  } finally {
    loading.value = false;
  }
};

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--;
    renderPage();
  }
};

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++;
    renderPage();
  }
};

const zoomIn = () => {
  scale.value += 0.2;
  renderPage();
};

const zoomOut = () => {
  if (scale.value > 0.4) {
    scale.value -= 0.2;
    renderPage();
  }
};

watch(
  () => props.url,
  (newUrl, oldUrl) => {
    if (newUrl && newUrl !== oldUrl) {
      currentPage.value = 1;
      loadPDF();
    }
  }
);

onMounted(() => {
  loadPDF();
});

onUnmounted(() => {
  if (pdfDoc) {
    pdfDoc.destroy();
  }
});
</script>

<style scoped>
.pdf-preview-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #f5f5f5;
}

.pdf-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  background: #fff;
  border-bottom: 1px solid #e5e6eb;
}

.page-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.page-info {
  margin: 0 8px;
  color: #1d2129;
}

.pdf-viewer {
  flex: 1;
  overflow: auto;
  padding: 20px;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  position: relative;
}

.pdf-viewer canvas {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  background: #fff;
}

.loading-container {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.loading-text {
  color: #1d2129;
  font-size: 14px;
}
</style>
