<template>
  <a-modal
    v-model:visible="localVisible"
    title="模板信息"
    width="700px"
    :footer="false"
    @cancel="onCancel"
  >
    <div style="font-size: 16px; font-weight: 600; margin-bottom: 8px">
      {{ templateInfo.name }}
    </div>
    <div style="color: #8c8c8c; font-size: 14px; margin-bottom: 8px">
      {{ templateInfo.description }}
    </div>
    <div style="color: #1d2129; font-size: 14px; margin-bottom: 12px">
      <span style="font-weight: 500">使用模型：</span
      >{{ templateInfo.use_model_name }}
    </div>
    <div style="margin-bottom: 16px">
      <div style="font-weight: 500; font-size: 15px; margin-bottom: 8px">
        巡检项
      </div>
      <a-table
        :columns="modalColumns"
        :data="modalData"
        :pagination="false"
        size="small"
        style="background: #f7f8fa"
      >
      </a-table>
    </div>
    <div style="margin-bottom: 16px">
      <div style="font-weight: 500; font-size: 15px; margin-bottom: 8px">
        热词标签
      </div>
      <a-tag
        v-for="(tag, index) in templateInfo.hot_words_tags"
        :key="index"
        style="margin-right: 8px; margin-bottom: 8px"
        >{{ tag.name }}</a-tag
      >
    </div>
    <div>
      <div style="font-weight: 500; font-size: 15px; margin-bottom: 8px">
        报告格式设置
      </div>
      <a-space>
        <a-tag
          v-for="(format, index) in enabledFormats"
          :key="index"
          style="
            background: #f7f8fa;
            color: #222;
            border: none;
            font-size: 15px;
            padding: 6px 18px;
          "
          >{{ format }}</a-tag
        >
      </a-space>
    </div>
  </a-modal>
</template>

<script setup>
import { ref, watch, computed } from "vue";
import { getItemDetail } from "@/api/auth";
import { Message } from "@arco-design/web-vue";

const props = defineProps({
  visible: Boolean,
  template_id: [String, Number],
});
const emit = defineEmits(["update:visible", "cancel"]);
const modalColumns = [
  { title: "巡检项", dataIndex: "name", width: 180 },
  { title: "标准值", dataIndex: "standard_value", width: 180 },
  { title: "数量", dataIndex: "amount", width: 180 },
  { title: "异常处理建议", dataIndex: "exception_suggestion", width: 220 },
];

const modalData = ref([]);
const templateInfo = ref({
  name: "",
  description: "",
  use_model_name: "",
  hot_words_tags: [],
  report_formats: [],
  is_inspection_table: false,
  is_gps_record: false,
  is_summary_report: false,
  is_flash_memo_record: false,
  is_picture_watermark: false,
  is_watermark_word: false,
  is_global_recording_video: false,
  key_to_value: {},
});

// 获取模板详情
const fetchTemplateDetail = async (id) => {
  try {
    const detailRes = await getItemDetail({
      list: "inspection_template",
      item_id: id,
    });
    if (detailRes?.data?.item_detail) {
      const detail = detailRes.data.item_detail;
      templateInfo.value = {
        name: detail.name || "",
        description: detail.description || "",
        use_model_name: detail.use_model_name || "",
        hot_words_tags: detail.hot_words_tags || [],
        report_formats: detail.report_formats || [],
        is_inspection_table: detail.is_inspection_table || false,
        is_gps_record: detail.is_gps_record || false,
        is_summary_report: detail.is_summary_report || false,
        is_flash_memo_record: detail.is_flash_memo_record || false,
        is_picture_watermark: detail.is_picture_watermark || false,
        is_watermark_word: detail.is_watermark_word || false,
        is_global_recording_video: detail.is_global_recording_video || false,
        key_to_value: detail.key_to_value || {},
      };
      modalData.value = detail.inspection_items || [];
    }
  } catch (error) {
    console.error("Failed to fetch template detail:", error);
    Message.error("获取模板详情失败");
  }
};

const localVisible = ref(props.visible);

// 监听 props.visible 的变化
watch(
  () => props.visible,
  (val) => {
    localVisible.value = val;
    if (val && props.template_id) {
      fetchTemplateDetail(props.template_id);
    }
  }
);

// 监听 localVisible 的变化
watch(localVisible, (val) => {
  emit("update:visible", val);
});

const onCancel = () => {
  localVisible.value = false;
  emit("cancel");
};

const enabledFormats = computed(() => {
  return Object.entries(templateInfo.value.key_to_value)
    .filter(([key]) => templateInfo.value[key])
    .map(([_, value]) => value);
});
</script>
