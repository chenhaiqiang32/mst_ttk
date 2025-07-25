<template>
  <div class="object-recognition-upload-container">
    <a-card
      :title="$t('inspectionCreate.title')"
      :bordered="false"
      :header-style="{
        padding: '16px 24px',
        borderBottom: '1px solid #E5E6EB',
      }"
    >
      <template #extra>
        <a-button
          type="primary"
          style="
            width: 104px;
            border-radius: 4px;
            color: #165dff;
            border: 1px solid #165dff;
            background: #fff;
            margin-right: 12px;
          "
          :loading="loading"
          @click="handleSaveDraft"
          >{{ $t("inspectionCreate.saveDraft") }}</a-button
        >
        <a-button
          type="primary"
          style="width: 104px; border-radius: 4px"
          :loading="loading"
          @click="handleSave"
          >{{ $t("inspectionCreate.save") }}</a-button
        >
      </template>
      <a-form layout="vertical" :model="form" class="upload-form">
        <a-form-item :label="$t('inspectionCreate.name')" required>
          <a-input
            v-model="form.name"
            :placeholder="$t('inspectionCreate.namePlaceholder')"
            maxlength="20"
            style="width: 614px"
          />
          <span class="char-counter">{{ form.name.length }}/20</span>
        </a-form-item>
        <div class="scroll-container">
          <a-form-item :label="$t('inspectionCreate.description')">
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
                    width: auto;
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
                    :src="aifenxiImg"
                    alt=""
                    class="aifenxi-icon"
                    style="height: 24px; width: auto; margin-right: 4px"
                    @click="onAIAnalyze"
                  />
                </div>
                <span style="color: #bdbdbd; font-size: 14px">{{
                  $t("inspectionCreate.descriptionTip")
                }}</span>
              </div>
              <a-textarea
                v-model="form.description"
                :placeholder="$t('inspectionCreate.descriptionPlaceholder')"
                maxlength="300"
                :auto-size="{ minRows: 3, maxRows: 6 }"
                style="width: 100%; background: #fff"
              />
            </div>
          </a-form-item>
          <a-form-item :label="$t('inspectionCreate.inspectionConfig')">
            <div
              style="
                width: 100%;
                min-height: 216px;
                border: 1px solid #e5e7eb;
                border-radius: 4px 4px 4px 4px;
                padding: 14px 20px;
              "
            >
              <div
                style="
                  display: flex;
                  align-items: center;
                  justify-content: space-between;
                  margin-bottom: 8px;
                "
              >
                <span
                  style="font-size: 16px; font-weight: 600; color: #1d2129"
                  >{{ $t("inspectionCreate.inspectionConfig") }}</span
                >
                <a-button
                  type="primary"
                  style="width: auto"
                  @click="
                    () => {
                      showInspectionModal = true;
                      editIndex = -1;
                    }
                  "
                  >{{ $t("inspectionCreate.addInspection") }}</a-button
                >
              </div>
              <div
                style="
                  background: #f7f8fa;
                  border-radius: 6px;
                  overflow: hidden;
                "
              >
                <div
                  style="
                    display: flex;
                    font-weight: 500;
                    color: #222;
                    background: #f5f7fa;
                    border-bottom: 1px solid #e5e6eb;
                  "
                >
                  <div style="flex: 2; padding: 12px">
                    {{ $t("inspectionCreate.inspectionItem") }}
                    <IconInfoCircle style="margin-left: 4px; color: #bdbdbd" />
                  </div>
                  <div style="flex: 2; padding: 12px">
                    {{ $t("inspectionCreate.standardValue") }}
                    <IconInfoCircle style="margin-left: 4px; color: #bdbdbd" />
                  </div>
                  <div style="flex: 1; padding: 12px">
                    {{ $t("inspectionCreate.amount") }}
                    <IconInfoCircle style="margin-left: 4px; color: #bdbdbd" />
                  </div>
                  <div style="flex: 3; padding: 12px">
                    {{ $t("inspectionCreate.exceptionSuggestion") }}
                    <IconInfoCircle style="margin-left: 4px; color: #bdbdbd" />
                  </div>
                  <div style="width: 80px; padding: 12px; text-align: center">
                    {{ $t("inspectionCreate.operation") }}
                  </div>
                </div>
                <template v-if="inspectionItems.length">
                  <div
                    v-for="(item, idx) in inspectionItems"
                    :key="idx"
                    style="
                      display: flex;
                      border-bottom: 1px solid #f0f0f0;
                      align-items: center;
                      background: #fff;
                    "
                  >
                    <div style="flex: 2; padding: 12px">{{ item.name }}</div>
                    <div style="flex: 2; padding: 12px">
                      {{ item.standard_value }}
                    </div>
                    <div style="flex: 1; padding: 12px">
                      {{ item.amount }}
                    </div>
                    <div style="flex: 3; padding: 12px">
                      {{ item.exception_suggestion }}
                    </div>
                    <div style="width: 80px; padding: 12px; text-align: center">
                      <a-link @click="onEditInspection(idx)">{{
                        $t("inspectionCreate.edit")
                      }}</a-link>
                      <a-link
                        style="color: #f53f3f; margin-left: 8px"
                        @click="onDeleteInspection(idx)"
                        >{{ $t("inspectionCreate.delete") }}</a-link
                      >
                    </div>
                  </div>
                </template>
                <template v-else>
                  <div
                    style="
                      height: 120px;
                      display: flex;
                      align-items: center;
                      justify-content: center;
                      color: #bdbdbd;
                      font-size: 16px;
                      background: #fff;
                    "
                  >
                    {{ $t("inspectionCreate.noInspection") }}
                  </div>
                </template>
              </div>
            </div>
          </a-form-item>
          <a-form-item :label="$t('inspectionCreate.hotWords')">
            <MultiLineInput
              v-model="form.hot_words_tags"
              :title="$t('inspectionCreate.hotWords')"
              :placeholder="$t('inspectionCreate.hotWordsPlaceholder')"
            />
          </a-form-item>
          <div style="margin-top: 24px">
            <a-form-item :label="$t('inspectionCreate.model')" required>
              <a-select
                v-model="form.use_model_id"
                :placeholder="$t('inspectionCreate.modelPlaceholder')"
                allow-search
                :trigger-props="{
                  position: 'bottom',
                  updateAtScroll: true,
                }"
              >
                <a-option
                  v-for="item in modelList"
                  :key="item.id"
                  :value="item.id"
                >
                  {{ item.name }}
                </a-option>
              </a-select>
            </a-form-item>
          </div>
          <a-form-item :label="$t('inspectionCreate.reportSetting')">
            <div
              style="
                background: #fafbfc;
                border-radius: 6px;
                width: 100%;
                padding: 24px 24px 0 24px;
                border: 1px solid #e5e6eb;
              "
            >
              <div
                v-for="item in reportOptions"
                :key="item.key"
                style="
                  display: flex;
                  align-items: center;
                  justify-content: space-between;
                  border-bottom: 1px solid #f0f0f0;
                  padding: 18px 0;
                "
              >
                <div>
                  <div style="font-size: 16px; font-weight: 500; color: #222">
                    {{ item.label }}
                  </div>
                  <div style="color: #8c8c8c; font-size: 14px; margin-top: 4px">
                    {{ item.desc }}
                  </div>
                </div>
                <a-switch
                  v-model="form[item.key]"
                  @change="handleReportSettingChange(item.key)"
                />
              </div>
              <!-- 图片水印详细设置 -->
              <div
                v-if="form.is_picture_watermark"
                style="
                  background: #fff;
                  border-radius: 6px;
                  margin: 24px 0 0 0;
                  padding: 24px;
                  border: 1px solid #e5e6eb;
                "
              >
                <div
                  style="
                    font-size: 16px;
                    font-weight: 600;
                    color: #1d2129;
                    margin-bottom: 18px;
                  "
                >
                  {{ $t("inspectionCreate.pictureWatermarkTitle") }}
                </div>
                <a-checkbox
                  v-model="form.is_watermark_word"
                  style="margin-bottom: 12px"
                  @change="handleWatermarkWordChange"
                  >{{ $t("inspectionCreate.watermarkWord") }}</a-checkbox
                >
                <a-input
                  v-model="form.watermark_word"
                  :disabled="!form.is_watermark_word"
                  :placeholder="$t('inspectionCreate.watermarkWordPlaceholder')"
                  style="width: 240px; margin-left: 12px; margin-bottom: 12px"
                />
                <div
                  style="
                    display: flex;
                    align-items: center;
                    margin-bottom: 18px;
                  "
                >
                  <span style="width: 60px; color: #8c8c8c">{{
                    $t("inspectionCreate.opacity")
                  }}</span>
                  <a-slider
                    v-model="form.watermark_opacity"
                    :min="0"
                    :max="100"
                    style="width: 180px; margin: 0 16px"
                    @change="handleWatermarkOpacityChange"
                  />
                  <span>{{ form.watermark_opacity }}%</span>
                </div>
                <div style="display: flex; flex-wrap: wrap; gap: 24px">
                  <div style="flex: 1; min-width: 220px">
                    <div style="font-weight: 500; margin-bottom: 8px">
                      {{ $t("inspectionCreate.infoItem") }}
                    </div>
                    <a-checkbox-group
                      v-model="watermarkSettings.infoFields"
                      direction="vertical"
                      @change="handleInfoFieldsChange"
                    >
                      <a-checkbox value="executor">{{
                        $t("inspectionCreate.executor")
                      }}</a-checkbox>
                      <a-checkbox value="datetime">{{
                        $t("inspectionCreate.datetime")
                      }}</a-checkbox>
                      <a-checkbox value="location">{{
                        $t("inspectionCreate.location")
                      }}</a-checkbox>
                      <a-checkbox value="longitude">{{
                        $t("inspectionCreate.longitude")
                      }}</a-checkbox>
                    </a-checkbox-group>
                  </div>
                  <div style="flex: 1; min-width: 220px">
                    <div style="font-weight: 500; margin-bottom: 8px">
                      {{ $t("inspectionCreate.infoPosition") }}
                    </div>
                    <div
                      style="
                        display: grid;
                        grid-template-columns: repeat(3, 32px);
                        grid-template-rows: repeat(3, 32px);
                        gap: 8px;
                      "
                    >
                      <div
                        v-for="pos in 9"
                        :key="pos"
                        @click="handlePositionChange(pos)"
                        :style="{
                          border:
                            getPositionValue(pos) === form.information_position
                              ? '2px solid #165dff'
                              : '1px solid #e5e6eb',
                          borderRadius: '4px',
                          background: '#fafbfc',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color:
                            getPositionValue(pos) === form.information_position
                              ? '#165dff'
                              : '#bdbdbd',
                          fontWeight: 600,
                        }"
                      >
                        <span
                          v-if="
                            getPositionValue(pos) === form.information_position
                          "
                          >●</span
                        >
                      </div>
                    </div>
                  </div>
                  <div style="flex: 2; min-width: 320px">
                    <div style="font-weight: 500; margin-bottom: 8px">
                      {{ $t("inspectionCreate.watermarkPreview") }}
                    </div>
                    <div
                      style="
                        width: 335px;
                        height: 202px;
                        background: url('/shuiyin.png') center center / cover
                            no-repeat,
                          #222;
                        border-radius: 6px;
                        position: relative;
                        overflow: hidden;
                      "
                    >
                      <!-- 这里可用图片预览或模拟水印文字 -->
                      <div
                        v-if="watermarkSettings.infoFields.length > 0"
                        :style="watermarkInfoPositionStyle"
                      >
                        <div
                          v-if="
                            watermarkSettings.infoFields.includes('executor')
                          "
                        >
                          {{ $t("inspectionCreate.previewExecutor") }}
                        </div>
                        <div
                          v-if="
                            watermarkSettings.infoFields.includes('datetime')
                          "
                        >
                          {{ $t("inspectionCreate.previewDatetime") }}
                        </div>
                        <div
                          v-if="
                            watermarkSettings.infoFields.includes('location')
                          "
                        >
                          {{ $t("inspectionCreate.previewLocation") }}
                        </div>
                        <div
                          v-if="
                            watermarkSettings.infoFields.includes('longitude')
                          "
                        >
                          {{ $t("inspectionCreate.previewLongitude") }}
                        </div>
                      </div>
                      <div
                        v-if="form.is_watermark_word"
                        style="
                          width: 100%;
                          height: 100%;
                          position: absolute;
                          left: 0;
                          top: 0;
                        "
                      >
                        <div
                          v-for="(row, rowIdx) in watermarkRows"
                          :key="rowIdx"
                          :style="{
                            display: 'flex',
                            justifyContent: 'space-evenly',
                            alignItems: 'center',
                            position: 'absolute',
                            width: '100%',
                            height: '25%',
                            top: `${rowIdx * 25}%`,
                          }"
                        >
                          <div
                            v-for="(item, colIdx) in row"
                            :key="colIdx"
                            :style="{
                              color: '#fff',
                              fontWeight: 'bold',
                              textShadow: '0 1px 4px rgba(0,0,0,0.6)',
                              fontSize: '9px',
                              userSelect: 'none',
                              opacity: watermarkOpacity,
                            }"
                          >
                            {{
                              form.watermark_word ||
                              $t("inspectionCreate.previewWord")
                            }}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </a-form-item>
        </div>
      </a-form>
    </a-card>
    <a-modal
      v-model:visible="showInspectionModal"
      :title="$t('inspectionCreate.addInspectionModal')"
      width="420px"
    >
      <a-form layout="vertical" :model="inspectionForm">
        <a-form-item :label="$t('inspectionCreate.inspectionName')" required>
          <a-input
            v-model="inspectionForm.name"
            :placeholder="$t('inspectionCreate.inspectionNamePlaceholder')"
          />
        </a-form-item>
        <a-form-item :label="$t('inspectionCreate.standardValue')" required>
          <a-input
            v-model="inspectionForm.standard_value"
            :placeholder="$t('inspectionCreate.standardValuePlaceholder')"
          />
        </a-form-item>
        <a-form-item :label="$t('inspectionCreate.amount')" required>
          <a-input-number
            v-model="inspectionForm.amount"
            :placeholder="$t('inspectionCreate.amountPlaceholder')"
            :min="1"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item :label="$t('inspectionCreate.exceptionSuggestion')">
          <a-input
            v-model="inspectionForm.exception_suggestion"
            :placeholder="$t('inspectionCreate.exceptionSuggestionPlaceholder')"
            :suffix="$t('inspectionCreate.aiAnalyze')"
          />
        </a-form-item>
      </a-form>
      <template #footer>
        <a-button @click="handleInspectionCancel">{{
          $t("inspectionCreate.cancel")
        }}</a-button>
        <a-button type="primary" @click="handleInspectionOk">{{
          $t("inspectionCreate.saveAndNew")
        }}</a-button>
      </template>
    </a-modal>
  </div>
</template>

<script setup>
import {
  ref,
  computed,
  watchEffect,
  nextTick,
  onMounted,
  watch,
  getCurrentInstance,
} from "vue";
import { IconCheck, IconInfoCircle } from "@arco-design/web-vue/es/icon";
import { useI18n } from "vue-i18n";
import aifenxiPng from "@/assets/aifenxi.png";
import aifenxiEnPng from "@/assets/aifenxi_en.png";
const { proxy } = getCurrentInstance();
const $t = proxy.$t;
const { t } = useI18n();
import {
  getModelList,
  saveRecognitionModel,
  llmRecognitionModelRequest,
  getItemDetail,
} from "@/api/auth";
import { Message } from "@arco-design/web-vue";
import { useRouter, useRoute } from "vue-router";
import MultiLineInput from "@/components/MultiLineInput.vue";

const router = useRouter();
const route = useRoute();

const form = ref({
  id: "",
  name: "",
  description: "",
  status: "",
  use_model_id: "",
  inspection_items: [],
  hot_words_tags: [],
  is_inspection_table: false,
  is_summary_report: false,
  is_flash_memo_record: false,
  is_picture_watermark: false,
  is_watermark_word: false,
  watermark_word: "",
  watermark_opacity: 42,
  information_position: "top_left",
  is_executor_in_information: false,
  is_datatime_in_information: false,
  is_location_in_information: false,
  is_lat_long_in_information: false,
  is_gps_record: false,
});

const objectsText = ref("");
const objectLines = computed(() =>
  objectsText.value.split("\n").filter((l) => l.length > 0)
);

const objectLinesInput = ref([]);
const newObjectName = ref("");

watchEffect(() => {
  // 保持objectLinesInput和objectsText同步
  objectLinesInput.value = objectLines.value.slice();
});

const onObjectInput = () => {
  // 编辑时同步回objectsText
  objectsText.value = objectLinesInput.value.join("\n");
};

const addObjectLine = () => {
  if (newObjectName.value.trim()) {
    objectLinesInput.value.push(newObjectName.value.trim());
    objectsText.value = objectLinesInput.value.join("\n");
    newObjectName.value = "";
  }
};

const onPasteObjectName = (e) => {
  const paste = (e.clipboardData || window.clipboardData).getData("text");
  if (paste.includes("\n")) {
    e.preventDefault();
    const lines = paste
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length) {
      objectLinesInput.value.push(...lines);
      objectsText.value = objectLinesInput.value.join("\n");
      newObjectName.value = "";
    }
  }
};

const inputRefs = ref([]);
const setInputRef = (el, idx) => {
  if (el) inputRefs.value[idx] = el;
  else inputRefs.value[idx] = null;
};

const insertObjectLine = (idx) => {
  objectLinesInput.value.splice(idx + 1, 0, "");
  objectsText.value = objectLinesInput.value.join("\n");
  nextTick(() => {
    // 重新收集ref后聚焦
    const refInput = inputRefs.value[idx + 1];
    if (refInput) {
      refInput.focus();
    }
  });
};

const deleteObjectLine = (idx, e) => {
  if (
    objectLinesInput.value.length > 1 &&
    objectLinesInput.value[idx] === "" &&
    e.target.selectionStart === 0 &&
    e.key === "Backspace"
  ) {
    e.preventDefault();
    objectLinesInput.value.splice(idx, 1);
    objectsText.value = objectLinesInput.value.join("\n");
  }
};

const onPasteObjectLine = (idx, e) => {
  const paste = (e.clipboardData || window.clipboardData).getData("text");
  if (paste.includes("\n")) {
    e.preventDefault();
    const lines = paste.split(/\r?\n/).map((l) => l.trim());
    objectLinesInput.value.splice(idx + 1, 0, ...lines);
    objectsText.value = objectLinesInput.value.join("\n");
    nextTick(() => {
      if (inputRefs.value[idx + 1]) {
        inputRefs.value[idx + 1].focus();
      }
    });
  }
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

const fileList = ref([]);

const beforeUpload = (file) => {
  const isPt = file.name.endsWith(".pt");
  if (!isPt) {
    Message.error($t("inspectionCreate.onlySupportPt"));
  }
  return isPt;
};

const customRequest = ({ file, onSuccess }) => {
  // 模拟上传
  setTimeout(() => {
    fileList.value = [file];
    onSuccess();
  }, 1000);
};

const inspectionItems = ref([]);
const showInspectionModal = ref(false);
const inspectionForm = ref({
  name: "",
  standard_value: "",
  amount: 1,
  exception_suggestion: "",
});
const editIndex = ref(-1);

const handleInspectionOk = () => {
  if (!inspectionForm.value.name) {
    Message.error($t("inspectionCreate.inspectionNameRequired"));
    return;
  }
  if (!inspectionForm.value.standard_value) {
    Message.error($t("inspectionCreate.standardValueRequired"));
    return;
  }
  if (!inspectionForm.value.amount || inspectionForm.value.amount < 1) {
    Message.error($t("inspectionCreate.amountRequired"));
    return;
  }
  if (editIndex.value > -1) {
    // 编辑模式
    inspectionItems.value[editIndex.value] = { ...inspectionForm.value };
    form.value.inspection_items[editIndex.value] = { ...inspectionForm.value };
  } else {
    // 新增模式
    inspectionItems.value.push({ ...inspectionForm.value });
    form.value.inspection_items.push({ ...inspectionForm.value });
  }
  inspectionForm.value = {
    name: "",
    standard_value: "",
    amount: 1,
    exception_suggestion: "",
  };
  showInspectionModal.value = false;
  editIndex.value = -1;
};

const handleInspectionCancel = () => {
  showInspectionModal.value = false;
  inspectionForm.value = {
    name: "",
    standard_value: "",
    amount: 1,
    exception_suggestion: "",
  };
  editIndex.value = -1;
};

const onEditInspection = (idx) => {
  const item = { ...inspectionItems.value[idx] };
  // 确保amount字段存在，如果没有则设置默认值
  if (!item.amount || item.amount < 1) {
    item.amount = 1;
  }
  inspectionForm.value = item;
  showInspectionModal.value = true;
  editIndex.value = idx;
};

const onDeleteInspection = (idx) => {
  inspectionItems.value.splice(idx, 1);
  form.value.inspection_items.splice(idx, 1);
};

const modelList = ref([]);

// 添加报告设置相关的变量
const reportOptions = computed(() => [
  {
    key: "is_inspection_table",
    label: t("inspectionCreate.inspectionTable"),
    desc: t("inspectionCreate.inspectionTableDesc"),
  },
  {
    key: "is_summary_report",
    label: t("inspectionCreate.summaryReport"),
    desc: t("inspectionCreate.summaryReportDesc"),
  },
  {
    key: "is_gps_record",
    label: t("inspectionCreate.gpsRecord"),
    desc: t("inspectionCreate.gpsRecordDesc"),
  },
  {
    key: "is_flash_memo_record",
    label: t("inspectionCreate.flashMemo"),
    desc: t("inspectionCreate.flashMemoDesc"),
  },
  {
    key: "is_picture_watermark",
    label: t("inspectionCreate.pictureWatermark"),
    desc: t("inspectionCreate.pictureWatermarkDesc"),
  },
]);

const reportSettings = ref({
  inspectionTable: true,
  summaryReport: true,
  realTimeRecord: true,
  globalVideo: true,
  is_picture_watermark: false,
  is_gps_record: false,
});

const watermarkSettings = ref({
  is_watermark_word: false,
  text: "",
  watermark_opacity: 42,
  position: 1,
  infoFields: [],
});

const watermarkOpacity = computed({
  get: () => form.value.watermark_opacity / 100,
  set: (v) => {
    form.value.watermark_opacity = Math.round(v * 100);
  },
});

const watermarkInfoPositionStyle = computed(() => {
  const pos = watermarkSettings.value.position || 1;
  let style = {
    position: "absolute",
    color: "#fff",
    fontSize: "6px",
    width: "123px",
    height: "51px",
    lineHeight: "1.6",
    background: "#000",
    padding: "5px 7px",
    margin: "10px",
  };
  switch (pos) {
    case 1: // 左上
      style.left = 0;
      style.top = 0;
      break;
    case 2: // 上中
      style.left = "50%";
      style.top = 0;
      style.transform = "translateX(-50%)";
      break;
    case 3: // 右上
      style.right = 0;
      style.top = 0;
      break;
    case 4: // 左中
      style.left = 0;
      style.top = "50%";
      style.transform = "translateY(-50%)";
      break;
    case 5: // 中
      style.left = "50%";
      style.top = "50%";
      style.transform = "translate(-50%, -50%)";
      break;
    case 6: // 右中
      style.right = 0;
      style.top = "50%";
      style.transform = "translateY(-50%)";
      break;
    case 7: // 左下
      style.left = 0;
      style.bottom = 0;
      break;
    case 8: // 下中
      style.left = "50%";
      style.bottom = 0;
      style.transform = "translateX(-50%)";
      break;
    case 9: // 右下
      style.right = 0;
      style.bottom = 0;
      break;
    default:
      style.left = 0;
      style.top = 0;
  }
  return style;
});

const watermarkRows = computed(() => {
  // 4行，每行2~3个，最后一行补足8个
  const rows = [];
  let total = 0;
  for (let i = 0; i < 4; i++) {
    let count = i < 3 ? 2 + Math.round(Math.random()) : 8 - total;
    rows.push(Array(count).fill(0));
    total += count;
  }
  return rows;
});

// 添加位置映射和更新函数
const positionMap = {
  1: "top_left",
  2: "top_center",
  3: "top_right",
  4: "center_left",
  5: "center",
  6: "center_right",
  7: "bottom_left",
  8: "bottom_center",
  9: "bottom_right",
};

const getPositionValue = (pos) => {
  return positionMap[pos] || "top_left";
};

const handlePositionChange = (pos) => {
  form.value.information_position = getPositionValue(pos);
  watermarkSettings.value.position = pos;
};

// 监听form.information_position的变化
watch(
  () => form.value.information_position,
  (newValue) => {
    // 根据位置值找到对应的数字位置
    const posNumber = Object.entries(positionMap).find(
      ([_, value]) => value === newValue
    )?.[0];
    if (posNumber) {
      watermarkSettings.value.position = parseInt(posNumber);
    }
  }
);

// 添加处理报告设置变化的函数
const handleReportSettingChange = (key) => {
  reportSettings.value[key] = form.value[key];
};

// 监听form中报告设置相关字段的变化
watch(
  [
    () => form.value.is_inspection_table,
    () => form.value.is_summary_report,
    () => form.value.is_flash_memo_record,
    () => form.value.is_picture_watermark,
    () => form.value.is_gps_record,
  ],
  ([
    inspectionTable,
    summaryReport,
    flashMemo,
    pictureWatermark,
    gpsRecord,
  ]) => {
    reportSettings.value.is_inspection_table = inspectionTable;
    reportSettings.value.is_summary_report = summaryReport;
    reportSettings.value.is_flash_memo_record = flashMemo;
    reportSettings.value.is_picture_watermark = pictureWatermark;
    reportSettings.value.is_gps_record = gpsRecord;
  }
);

// 添加处理水印文字开关变化的函数
const handleWatermarkWordChange = (value) => {
  watermarkSettings.value.is_watermark_word = value;
};

// 监听form.is_watermark_word的变化
watch(
  () => form.value.is_watermark_word,
  (newValue) => {
    watermarkSettings.value.is_watermark_word = newValue;
  }
);

// 添加处理水印不透明度变化的函数
const handleWatermarkOpacityChange = (value) => {
  watermarkSettings.value.watermark_opacity = value;
};

// 监听form.watermark_opacity的变化
watch(
  () => form.value.watermark_opacity,
  (newValue) => {
    watermarkSettings.value.watermark_opacity = newValue;
  }
);

// 添加通用的AI分析方法
const analyzeWithAI = async (name, type = "recognition_model") => {
  try {
    if (!name) {
      Message.warning($t("inspectionCreate.pleaseInputName"));
      return;
    }
    const res = await llmRecognitionModelRequest({
      name,
      type,
    });
    if (res && res.data && res.data.content) {
      form.value.description = res.data.content;
      Message.success($t("inspectionCreate.aiAnalyzeSuccess"));
    }
  } catch (error) {
    console.error("AI analysis failed:", error);
    Message.error($t("inspectionCreate.aiAnalyzeFailed"));
  }
};

// 修改onAIAnalyze函数
const onAIAnalyze = async () => {
  await analyzeWithAI(form.value.name, "inspection_template");
};

// 添加通用的提交方法
const submitForm = async (formData, listType) => {
  const requestData = {
    list: listType,
    method: formData.id ? "update" : "new",
    detail: {
      [listType]: {
        ...formData,
      },
    },
  };

  await saveRecognitionModel(requestData);
  Message.success(
    formData.id
      ? $t("inspectionCreate.updateSuccess")
      : $t("inspectionCreate.createSuccess")
  );
};

const loading = ref(false);

// 添加共用的校验函数
const validateForm = (isDraft = false) => {
  // 基础校验 - 两个按钮都需要
  if (!form.value.name) {
    Message.error($t("inspectionCreate.templateNameRequired"));
    return false;
  }

  // 非草稿模式需要额外校验
  if (!isDraft) {
    if (!form.value.use_model_id) {
      Message.error($t("inspectionCreate.modelRequired"));
      return false;
    }
  }

  return true;
};

// 添加共用的数据处理函数
const processFormData = () => {
  // 获取 MultiLineInput 组件的引用
  const multiLineInputRef = document.querySelector(".object-table-multiline");
  if (multiLineInputRef) {
    // 获取最后一行的输入值
    const lastInput = multiLineInputRef.querySelector(
      ".object-table-row:last-child input"
    );
    if (lastInput && lastInput.value.trim()) {
      // 如果最后一行有数据，添加到 hot_words_tags 中
      form.value.hot_words_tags.push({
        name: lastInput.value.trim(),
        description: "",
      });
    }
  }
};

// 修改保存相关的处理函数
const handleSaveDraft = async () => {
  if (loading.value) return;
  // 使用共用校验
  if (!validateForm(false)) return;

  loading.value = true;
  try {
    // 使用共用数据处理
    processFormData();

    form.value.status = "draft";
    await submitForm(form.value, "inspection_template");
    await router.push("/inspection-list");
  } catch (error) {
    Message.error($t("inspectionCreate.saveFailed"));
  } finally {
    loading.value = false;
  }
};

const handleSave = async () => {
  if (loading.value) return;

  // 使用共用校验
  if (!validateForm(false)) return;

  loading.value = true;
  try {
    // 使用共用数据处理
    processFormData();

    form.value.status = "enabled";
    await submitForm(form.value, "inspection_template");
    await router.push("/inspection-list");
  } catch (error) {
    Message.error($t("inspectionCreate.saveFailed"));
  } finally {
    loading.value = false;
  }
};

const handleInfoFieldsChange = (values) => {
  form.value.is_executor_in_information = values.includes("executor");
  form.value.is_datatime_in_information = values.includes("datetime");
  form.value.is_location_in_information = values.includes("location");
  form.value.is_lat_long_in_information = values.includes("longitude");
};

// 监听form中的字段变化，同步到watermarkSettings.infoFields
watch(
  [
    () => form.value.is_executor_in_information,
    () => form.value.is_datatime_in_information,
    () => form.value.is_location_in_information,
    () => form.value.is_lat_long_in_information,
  ],
  ([executor, datetime, location, longitude]) => {
    const newInfoFields = [];
    if (executor) newInfoFields.push("executor");
    if (datetime) newInfoFields.push("datetime");
    if (location) newInfoFields.push("location");
    if (longitude) newInfoFields.push("longitude");
    watermarkSettings.value.infoFields = newInfoFields;
  }
);

// 添加获取详情的函数
const fetchItemDetail = async (id) => {
  try {
    const detailRes = await getItemDetail({
      list: "inspection_template",
      item_id: id,
    });
    if (detailRes?.data?.item_detail) {
      const detail = detailRes.data.item_detail;
      form.value = {
        ...form.value,
        ...detail,
        id,
      };
      // 同步其他相关数据
      if (detail.inspection_items) {
        // 确保每个巡检项都有amount字段
        const itemsWithAmount = detail.inspection_items.map((item) => ({
          ...item,
          amount: item.amount || 1,
        }));
        inspectionItems.value = itemsWithAmount;
      }
      if (detail.hot_words_tags) {
        form.value.hot_words_tags = [...detail.hot_words_tags];
      }
    }
  } catch (error) {
    console.error("Failed to fetch detail:", error);
    Message.error($t("inspectionCreate.fetchDataFailed"));
  }
};

onMounted(async () => {
  try {
    const res = await getModelList();
    if (res && res.data && Array.isArray(res.data.items)) {
      modelList.value = res.data.items;
    }

    // 处理编辑模式
    if (route.query.id) {
      await fetchItemDetail(route.query.id);
    }
  } catch (e) {
    modelList.value = [];
    Message.error($t("inspectionCreate.fetchDataFailed"));
  }
});

const { locale } = useI18n();
const aifenxiImg = computed(() =>
  locale.value === "en-US" ? aifenxiEnPng : aifenxiPng
);
</script>

<style scoped>
.add-tag-button {
  border-radius: 45px 45px 45px 45px;
  border: 1px solid #e5e7eb;
  font-family: Source Han Sans CN, Source Han Sans CN;
  font-weight: 400;
  font-size: 14px;
  color: #6b7280;
  text-align: left;
  font-style: normal;
  text-transform: none;
}

/* Add styles for select dropdown */
:deep(.arco-select-dropdown) {
  position: absolute !important;
}

:deep(.arco-select-dropdown-list) {
  max-height: 200px;
  overflow-y: auto;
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

/* Add scrollbar styles */
:deep(.arco-scrollbar) {
  overflow-y: auto;
  /* Firefox 滚动条样式 */
  scrollbar-width: thin;
  scrollbar-color: #e5e6eb #f7f8fa;
}

:deep(.arco-scrollbar::-webkit-scrollbar) {
  width: 4px;
  height: 4px;
}

:deep(.arco-scrollbar::-webkit-scrollbar-track) {
  background: #f7f8fa;
  border-radius: 2px;
}

:deep(.arco-scrollbar::-webkit-scrollbar-thumb) {
  background: #e5e6eb;
  border-radius: 2px;
}

:deep(.arco-scrollbar::-webkit-scrollbar-thumb:hover) {
  background: #c9cdd4;
}

.hot-tag {
  background: #f8f8f8;
  border-radius: 45px 45px 45px 45px;
  font-family: Source Han Sans CN, Source Han Sans CN;
  font-weight: 400;
  font-size: 14px;
  color: #6b7280;
  text-align: left;
  font-style: normal;
  text-transform: none;
  padding: 6px 14px;
}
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
.object-recognition-upload-container {
  margin: 0 auto;
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
}
.upload-form {
  margin-top: 24px;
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
.object-te-header {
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
  margin-left: 8px;
  color: #86909c;
  font-size: 14px;
}
</style>
