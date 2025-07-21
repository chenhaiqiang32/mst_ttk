<template>
  <div class="object-recognition-upload-container">
    <a-card
      title="上传模型"
      :bordered="false"
      :header-style="{
        padding: '16px 24px',
        borderBottom: '1px solid #E5E6EB',
      }"
      style="width: 100%; margin: 0 auto"
    >
      <template #extra>
        <a-button
          type="primary"
          style="width: 104px; border-radius: 4px"
          :loading="loading"
          @click="onSubmit"
          >保存</a-button
        >
      </template>
      <a-form layout="vertical" :model="form" class="upload-form">
        <a-form-item label="模型名称" required>
          <a-input
            v-model="form.name"
            placeholder="请输入模型名称，少于20个字符"
            maxlength="20"
            style="width: 614px"
          />
          <span class="char-counter">{{ form.name.length }}/20</span>
        </a-form-item>
        <div class="scroll-container">
          <a-form-item label="模型描述">
            <div
              style="
                border: 1px solid #e5e6eb;
                border-radius: 6px;
                width: 614px;
              "
            >
              <div
                style="display: flex; align-items: center; margin-bottom: 12px"
              >
                <div
                  style="
                    display: flex;
                    align-items: center;
                    width: 73px;
                    height: 24px;
                    border-radius: 4px;
                    color: #2468f2;
                    font-size: 16px;
                    font-weight: 500;
                    justify-content: center;
                    margin-right: 12px;
                    cursor: pointer;
                    padding: 10px 8px;
                  "
                >
                  <img
                    src="@/assets/aifenxi.png"
                    alt=""
                    class="aifenxi-icon"
                    style="width: 72px; height: auto; margin-right: 4px"
                    @click="onAIAnalyze"
                  />
                </div>
                <span style="color: #bdbdbd; font-size: 14px"
                  >请输入模型描述，不能超过300个字符</span
                >
              </div>
              <a-textarea
                v-model="form.description"
                placeholder=""
                maxlength="300"
                :auto-size="{ minRows: 3, maxRows: 6 }"
                style="width: 100%; background: #fff"
              />
            </div>
          </a-form-item>
          <a-form-item label="识别物体名称" required>
            <MultiLineInput
              v-model="form.objects_labels"
              title="物体名称"
              placeholder="请输入物体名称"
              :showDescription="true"
            />
          </a-form-item>
          <a-form-item label="上传bin格式模型" required>
            <a-upload
              :before-upload="beforeUploadBin"
              :file-list="binFileList"
              :show-upload-list="true"
              :custom-request="customRequest"
              accept=".bin"
              draggable
              :multiple="false"
              @change="handleBinChange"
              :limit="1"
              :max-count="1"
              style="width: 614px"
            >
              <div class="upload-area">
                <icon-upload class="upload-icon" />
                <div class="upload-main-text">
                  点击或拖拽上传bin格式模型文件
                </div>
                <div class="upload-sub-text">支持.bin格式文件</div>
              </div>
            </a-upload>
          </a-form-item>
          <a-form-item label="上传param格式模型" required>
            <a-upload
              :before-upload="beforeUploadParam"
              :file-list="paramFileList"
              :show-upload-list="true"
              :custom-request="customRequest"
              accept=".param"
              draggable
              :multiple="false"
              @change="handleParamChange"
              :limit="1"
              :max-count="1"
              style="width: 614px"
            >
              <div class="upload-area">
                <icon-upload class="upload-icon" />
                <div class="upload-main-text">
                  点击或拖拽上传param格式模型文件
                </div>
                <div class="upload-sub-text">支持.param格式文件</div>
              </div>
            </a-upload>
          </a-form-item>
        </div>
      </a-form>
    </a-card>
  </div>
</template>

<script setup>
import { ref, computed, watchEffect, nextTick, onMounted, watch } from "vue";
import {
  getCosToken,
  llmRecognitionModelRequest,
  saveRecognitionModel,
  getItemDetail,
} from "../api/auth";
import { useCos } from "../components/useCos";
import { Message } from "@arco-design/web-vue";
import { useRouter, useRoute } from "vue-router";
import { useLoadingStore } from "../stores/loading";
import MultiLineInput from "@/components/MultiLineInput.vue";
import { v4 as uuid } from "uuid";

const router = useRouter();
const route = useRoute();

const cosData = ref({
  basicPath: "",
  bucket: "",
  bucketUrl: "",
  expiredTime: 0,
  startTime: 0,
  region: "",
  sessionToken: "",
  tmpSecretId: "",
  tmpSecretKey: "",
});
const form = ref({
  id: "",
  name: "",
  description: "",
  objects_labels: [],
  inspection_descriptions: [],
  model_bin_file_url: "",
  model_param_file_url: "",
});
const file = ref();
const fetchCosToken = async () => {
  try {
    const res = await getCosToken();
    console.log(res, "getCosToken");
    cosData.value = res.data;
  } catch (e) {}
};

const columns = [
  {
    title: "序号",
    dataIndex: "index",
    width: 80,
    customRender: ({ rowIndex }) => rowIndex + 1,
  },
  { title: "物体名称", dataIndex: "name", width: 200 },
];

const binFileList = ref([]);
const paramFileList = ref([]);
const uploadProgress = ref(0);

const handleBinChange = async (_, returnObject) => {
  const { file, status } = returnObject;
  if (status === "done") {
    // 删除文件
    binFileList.value = [];
    form.value.model_bin_file_url = "";
    return;
  }
  if (status !== "uploading") return;
  const loadingStore = useLoadingStore();
  try {
    if (!file) {
      throw new Error("未获取到文件信息");
    }
    loadingStore.setLoading(true);
    if (!cosData.value.tmpSecretId) {
      await fetchCosToken();
    }
    const { uploadFile } = useCos(cosData.value);
    const fileKey = `models/${uuid()}.bin`;
    const result = await uploadFile(file, fileKey, (progress) => {
      uploadProgress.value = progress;
    });
    binFileList.value = [
      {
        ...file,
        status: "done",
        url: result.Location,
        name: file.name,
      },
    ];
    form.value.model_bin_file_url = result.Location;
    Message.success("bin文件上传成功");
  } catch (error) {
    console.error("Upload failed:", error);
    Message.error("bin文件上传失败");
    binFileList.value = [];
    form.value.model_bin_file_url = "";
  } finally {
    loadingStore.setLoading(false);
  }
};

const handleParamChange = async (_, returnObject) => {
  const { file, status } = returnObject;
  if (status === "done") {
    // 删除文件
    paramFileList.value = [];
    form.value.model_param_file_url = "";
    return;
  }
  if (status !== "uploading") return;
  const loadingStore = useLoadingStore();
  try {
    if (!file) {
      throw new Error("未获取到文件信息");
    }
    loadingStore.setLoading(true);
    if (!cosData.value.tmpSecretId) {
      await fetchCosToken();
    }
    const { uploadFile } = useCos(cosData.value);
    const fileKey = `models/${uuid()}.param`;
    const result = await uploadFile(file, fileKey, (progress) => {
      uploadProgress.value = progress;
    });
    paramFileList.value = [
      {
        ...file,
        status: "done",
        url: result.Location,
        name: file.name,
      },
    ];
    form.value.model_param_file_url = result.Location;
    Message.success("param文件上传成功");
  } catch (error) {
    console.error("Upload failed:", error);
    Message.error("param文件上传失败");
    paramFileList.value = [];
    form.value.model_param_file_url = "";
  } finally {
    loadingStore.setLoading(false);
  }
};

const beforeUploadBin = (file) => {
  const isBin = file.name.endsWith(".bin");
  if (!isBin) {
    Message.error("仅支持.bin格式文件");
  }
  return isBin;
};

const beforeUploadParam = (file) => {
  const isParam = file.name.endsWith(".param");
  if (!isParam) {
    Message.error("仅支持.param格式文件");
  }
  return isParam;
};

const customRequest = async ({ file, onSuccess, onError }) => {};

const analyzeWithAI = async (name, type = "recognition_model") => {
  try {
    if (!name) {
      Message.warning("请先输入名称");
      return;
    }
    const res = await llmRecognitionModelRequest({
      name,
      type,
    });
    if (res && res.data && res.data.content) {
      form.value.description = res.data.content;
      Message.success("AI分析完成");
    }
  } catch (error) {
    console.error("AI analysis failed:", error);
    Message.error("AI分析失败");
  }
};

// 修改onAIAnalyze函数
const onAIAnalyze = async () => {
  await analyzeWithAI(form.value.name, "recognition_model");
};

const loading = ref(false);

const onSubmit = async () => {
  if (loading.value) return;
  loading.value = true;
  try {
    // Validate required fields
    if (!form.value.name) {
      Message.error("请输入模型名称");
      return;
    }
    if (!form.value.objects_labels.length) {
      Message.error("请添加识别物体名称");
      return;
    }
    if (!form.value.model_bin_file_url) {
      Message.error("请上传bin格式模型文件");
      return;
    }
    if (!form.value.model_param_file_url) {
      Message.error("请上传param格式模型文件");
      return;
    }

    // 获取 MultiLineInput 组件的引用
    const multiLineInputRef = document.querySelector(".object-table-multiline");
    if (multiLineInputRef) {
      // 获取最后一行的输入值
      const lastInput = multiLineInputRef.querySelector(
        ".object-table-row:last-child input"
      );
      const lastDescription = multiLineInputRef.querySelector(
        ".object-table-row:last-child .object-table-description input"
      );

      if (lastInput && lastInput.value.trim()) {
        // 如果最后一行有数据，添加到 objects_labels 中
        form.value.objects_labels.push({
          name: lastInput.value.trim(),
          description: lastDescription ? lastDescription.value.trim() : "",
        });
      }
    }

    // 确保objects_labels的每个元素都有name和description
    const processedObjectsLabels = form.value.objects_labels.map((item) => ({
      name: item.name || "",
      description: item.description || "",
    }));

    const requestData = {
      list: "recognition_model",
      method: form.value.id ? "update" : "new",
      detail: {
        recognition_model: {
          ...form.value,
          objects_labels: processedObjectsLabels,
        },
      },
    };

    await saveRecognitionModel(requestData);
    Message.success(form.value.id ? "更新成功" : "创建成功");
    await router.push("/object-recognition");
  } catch (error) {
    console.error("Save failed:", error);
    Message.error(form.value.id ? "更新失败" : "创建失败");
  } finally {
    loading.value = false;
  }
};

// 添加watch来监听objects_labels的变化
watch(
  () => form.value.objects_labels,
  (newVal) => {
    console.log("ObjectRecognitionUpload - objects_labels changed:", newVal);
  },
  { deep: true }
);

// 修改fetchItemDetail函数，确保正确处理objects_labels
const fetchItemDetail = async (id) => {
  try {
    const detailRes = await getItemDetail({
      list: "recognition_model",
      item_id: id,
    });
    if (detailRes?.data?.item_detail) {
      const detail = detailRes.data.item_detail;
      console.log("Fetched detail:", detail);
      form.value = {
        ...form.value,
        ...detail,
        id,
      };
      // 确保objects_labels是数组，并且每个元素都有name和description
      if (detail.objects_labels) {
        form.value.objects_labels = Array.isArray(detail.objects_labels)
          ? detail.objects_labels.map((item) => {
              if (typeof item === "string") {
                return { name: item, description: "" };
              }
              return {
                name: item.name || "",
                description: item.description || "",
              };
            })
          : [];
        console.log("Set objects_labels:", form.value.objects_labels);
      }
      // 如果有文件URL，添加到文件列表
      if (detail.model_bin_file_url) {
        binFileList.value = [
          {
            name: detail.model_bin_file_url.split("/").pop(),
            url: detail.model_bin_file_url,
            status: "done",
          },
        ];
      }
      if (detail.model_param_file_url) {
        paramFileList.value = [
          {
            name: detail.model_param_file_url.split("/").pop(),
            url: detail.model_param_file_url,
            status: "done",
          },
        ];
      }
    }
  } catch (error) {
    console.error("Failed to fetch detail:", error);
    Message.error("获取数据失败");
  }
};

onMounted(async () => {
  await fetchCosToken();

  // 处理编辑模式
  if (route.query.id) {
    await fetchItemDetail(route.query.id);
  }
});
</script>

<style scoped>
.aifenxi-icon {
  width: 168px;
  height: 20px;
  font-family: PingFang SC, PingFang SC;
  font-weight: 400;
  font-size: 14px;
  color: #1d2129;
  text-align: left;
  font-style: normal;
  text-transform: none;
}

.upload-form {
  height: calc(100vh - 240px);
  display: flex;
  flex-direction: column;
  padding-bottom: 24px;
}

/* Scroll container styles */
.scroll-container {
  flex: 1;
  overflow-y: scroll;
  padding-right: 16px;
  margin-right: -16px;
  min-height: 0;

  /* Firefox 滚动条样式 */
  scrollbar-width: thin;
  scrollbar-color: #e5e6eb #f7f8fa;
}

/* Webkit 浏览器滚动条样式 (Chrome, Safari, Edge) */
.scroll-container::-webkit-scrollbar {
  width: 4px;
  height: 4px;
  display: block;
}

.scroll-container::-webkit-scrollbar-track {
  background: #f7f8fa;
  border-radius: 2px;
}

.scroll-container::-webkit-scrollbar-thumb {
  background: #e5e6eb;
  border-radius: 2px;
}

.scroll-container::-webkit-scrollbar-thumb:hover {
  background: #c9cdd4;
}

.object-recognition-upload-container {
  min-height: 100vh;
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;
}
.upload-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #6b7280;
  padding: 56px 0;
  border: 1.5px dashed #e5e6eb;
  border-radius: 8px;
  background: #f7f8fa;
  transition: all 0.2s;
}
.upload-area:hover {
  border-color: #165dff;
}
.upload-icon {
  font-size: 40px;
  color: #b0b3b9;
  margin-bottom: 12px;
}
.upload-main-text {
  font-size: 16px;
  color: #6b7280;
  text-align: center;
  font-weight: 500;
}
.upload-sub-text {
  font-size: 14px;
  color: #b0b3b9;
  margin-top: 4px;
  text-align: center;
}
.object-table-multiline {
  border: 1px solid #1890ff;
  border-radius: 4px;
  overflow: hidden;
  width: 614px;
  background: #fff;
}
.object-table-header {
  display: flex;
  background: #f5f7fa;
  border-bottom: 1px solid #e5e6eb;
  font-weight: 500;
  color: #222;
}
.object-table-row {
  display: flex;
  border-bottom: 1px solid #f0f0f0;
  min-height: 40px;
  align-items: center;
  background: #fff;
}
.object-table-row:last-child {
  border-bottom: none;
}
.object-table-cell {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  box-sizing: border-box;
}
.object-table-index {
  width: 60px;
  justify-content: center;
  color: #222;
  background: #fafbfc;
  border-right: 1px solid #e5e6eb;
}
.object-table-name {
  flex: 1;
}
.object-table-input {
  width: 100%;
  border: none;
  outline: none;
  background: transparent;
  font-size: 15px;
  color: #222;
  padding: 0;
}
.object-table-input:focus {
  background: #e6f7ff;
}
.char-counter {
  font-size: 12px;
  color: #b0b3b9;
  margin-left: 8px;
}
</style>
