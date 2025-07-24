<template>
  <div class="object-recognition-upload-container">
    <a-card
      :title="t('taskCreate.title')"
      :bordered="false"
      :header-style="{
        padding: '16px 24px',
        borderBottom: '1px solid #E5E6EB',
      }"
    >
      <template #extra>
        <a-button
          type="primary"
          style="width: 104px; border-radius: 4px"
          :loading="loading"
          @click="handleSave"
          >{{ t("taskCreate.save") }}</a-button
        >
      </template>
      <a-form layout="vertical" :model="form" class="upload-form">
        <div class="scroll-container">
          <a-form-item :label="t('taskCreate.taskName')" required>
            <a-input
              v-model="form.name"
              :placeholder="t('taskCreate.taskNamePlaceholder')"
              maxlength="20"
              style="width: 614px"
            />
            <span class="char-counter">{{ form.name.length }}/20</span>
          </a-form-item>
          <a-form-item :label="t('taskCreate.selectTemplate')" required>
            <a-select
              v-model="form.template_id"
              :placeholder="t('taskCreate.templatePlaceholder')"
              allow-search
              :trigger-props="{
                position: 'bottom',
                updateAtScroll: true,
              }"
              style="width: 614px"
            >
              <a-option
                v-for="item in templateList"
                :key="item.id"
                :value="item.id"
              >
                {{ item.name }}
              </a-option>
            </a-select>
          </a-form-item>
          <div>
            <span style="margin-right: 12px; color: #1d2129; font-size: 16px">{{
              t("taskCreate.templateInfo")
            }}</span>
            <a-button
              type="outline"
              style="
                border-radius: 20px;
                padding: 0 16px;
                width: auto;
                height: 24px;

                font-family: PingFang SC, PingFang SC;
                font-weight: 400;
                font-size: 14px;
                color: #165dff;
                text-align: center;
                font-style: normal;
                text-transform: none;
                line-height: 24px;
                margin-top: 4px;
                margin-bottom: 24px;
              "
              @click="handleViewDetail"
              >{{ t("taskCreate.viewDetail") }}</a-button
            >
          </div>
          <TaskTemplateModal
            v-model:visible="showModal"
            :template_id="form.template_id"
          />
          <a-form-item :label="t('taskCreate.taskDescription')">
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
                  t("taskCreate.taskDescriptionTip")
                }}</span>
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
          <div
            style="
              width: aouto;
              height: 24px;
              font-size: 16px;
              font-weight: bold;
              margin-bottom: 16px;
              line-height: 24px;
              text-align: left;
            "
          >
            {{ t("taskCreate.executionSettings") }}
          </div>
          <a-form-item :label="t('taskCreate.executionFrequency')" required>
            <a-radio-group v-model="form.is_recurring_task">
              <a-radio :value="false">{{ t("taskCreate.singleTask") }}</a-radio>
              <a-radio :value="true">{{
                t("taskCreate.recurringTask")
              }}</a-radio>
            </a-radio-group>
          </a-form-item>
          <template v-if="!form.is_recurring_task">
            <a-form-item :label="t('taskCreate.executionDate')" required>
              <a-date-picker
                v-model="form.execute_date.start"
                style="width: 200px"
              />
            </a-form-item>
          </template>
          <template v-else>
            <div v-if="form.is_recurring_task">
              <a-form-item :label="t('taskCreate.executionDate')" required>
                <a-range-picker
                  :model-value="[
                    form.execute_date.start,
                    form.execute_date.end,
                  ]"
                  @change="onExecuteDateRangeChange"
                  style="width: 340px; background: #f7f8fa; border: none"
                />
              </a-form-item>

              <a-form-item :label="t('taskCreate.repeat')" required>
                <a-select v-model="form.frequency" style="width: 360px">
                  <a-option value="day">{{ t("taskCreate.day") }}</a-option>
                  <a-option value="week">{{ t("taskCreate.week") }}</a-option>
                  <a-option value="month">{{ t("taskCreate.month") }}</a-option>
                </a-select>
              </a-form-item>
              <div v-if="form.frequency === 'day'" style="margin-bottom: 8px">
                <a-input-number
                  v-model="form.interval_days"
                  :min="1"
                  style="width: 120px; margin-bottom: 8px"
                  required
                />
                <span style="color: #f53f3f; margin-left: 8px">{{
                  t("taskCreate.intervalDaysNote", {
                    days: form.interval_days || 1,
                  })
                }}</span>
              </div>
              <div v-if="form.frequency === 'month'" style="margin-bottom: 8px">
                <div
                  style="
                    display: grid;
                    grid-template-columns: repeat(7, 40px);
                    gap: 8px;
                    background: #fff;
                    border-radius: 8px;
                    border: 1px solid #e5e7eb;
                    padding: 24px 16px;
                    width: 340px;
                  "
                >
                  <a-button
                    v-for="d in 31"
                    :key="d"
                    @click="toggleMonthDay(d)"
                    :style="
                      form.monthdays.includes(d)
                        ? 'background: #165dff; color: #fff; border-radius: 50%; border: none; width: 32px; height: 32px; font-size: 16px;'
                        : 'background: #fff; color: #222; border-radius: 50%; border: none; width: 32px; height: 32px; font-size: 16px;'
                    "
                    >{{ d }}</a-button
                  >
                </div>
              </div>
              <div
                v-if="form.frequency === 'week'"
                style="
                  margin-bottom: 8px;
                  display: flex;
                  flex-wrap: wrap;
                  gap: 12px 16px;
                  max-width: 420px;
                "
              >
                <a-button
                  v-for="(w, i) in weekOptions"
                  :key="i"
                  @click="toggleWeek(i + 1)"
                  :style="
                    form.weekdays.includes(i + 1)
                      ? 'width: 81px; height: 36px; font-size: 14px; background: #165dff; color: #fff; border-radius: 4px; border: none;'
                      : 'width: 81px; height: 36px; font-size: 14px; background: #f7f8fa; color: #222; border-radius: 4px; border: none;'
                  "
                  >{{ w }}</a-button
                >
              </div>
            </div>
          </template>
          <a-form-item :label="t('taskCreate.executionTime')" required>
            <div style="display: flex; flex-direction: column; gap: 8px">
              <div
                v-for="(range, idx) in form.execute_time"
                :key="idx"
                style="display: flex; align-items: center"
              >
                <a-time-picker
                  :model-value="[range.start, range.end]"
                  type="time-range"
                  style="width: 360px"
                  @change="
                    (valueString, value) => onExecuteTimeChange(value, idx)
                  "
                />
                <a-button
                  v-if="idx > 0"
                  @click="removeExecuteTime(idx)"
                  type="text"
                  status="danger"
                  style="margin-left: 8px"
                  >{{ t("taskCreate.delete") }}</a-button
                >
              </div>
              <a-link
                @click="addExecuteTime"
                style="color: #165dff; font-size: 15px"
                >{{ t("taskCreate.addTimeSlot") }}</a-link
              >
            </div>
          </a-form-item>
          <a-form-item :label="t('taskCreate.executor')" required>
            <a-select
              v-model="form.executors"
              :placeholder="t('taskCreate.executorPlaceholder')"
              allow-search
              :trigger-props="{
                position: 'bottom',
                updateAtScroll: true,
              }"
              style="width: 614px"
            >
              <a-option
                v-for="executor in executorList"
                :key="executor.id"
                :value="executor.id"
              >
                {{ executor.name }}
              </a-option>
            </a-select>
          </a-form-item>
          <div v-if="form.is_recurring_task">
            <div style="font-size: 18px; font-weight: bold; margin-bottom: 8px">
              {{ t("taskCreate.holiday") }}
            </div>
            <div style="margin-bottom: 8px; color: #4e5969; font-size: 15px">
              {{ t("taskCreate.excludeHoliday") }}
            </div>
            <div
              v-for="(item, idx) in form.excluded_dates"
              :key="idx"
              style="display: flex; align-items: center; margin-bottom: 12px"
            >
              <a-date-picker
                v-model="item.date"
                style="
                  width: 180px;
                  background: #f7f8fa;
                  border: none;
                  margin-right: 16px;
                "
              />
              <a-input
                v-model="item.explanation"
                :placeholder="t('taskCreate.remark')"
                style="
                  width: 420px;
                  background: #fff;
                  border: 1px solid #e5e7eb;
                "
              />
              <a-button
                v-if="idx > 0"
                @click="removeExcludedDate(idx)"
                type="text"
                status="danger"
                style="margin-left: 8px; color: #f53f3f"
                >{{ t("taskCreate.delete") }}</a-button
              >
            </div>
            <a-button
              type="text"
              @click="addExcludedDate"
              style="color: #1d2129; font-size: 16px; padding-left: 0"
            >
              <img
                style="width: 12px; margin-right: 4px"
                src="@/assets/addIcon.png"
                alt=""
              />{{ t("taskCreate.add") }}
            </a-button>
          </div>
          <div
            v-if="form.is_recurring_task"
            style="
              width: 1134px;
              height: 0px;
              border-radius: 0px 0px 0px 0px;
              border: 1px solid #e5e6eb;
              margin: 24px 0;
            "
          ></div>
          <div v-if="form.is_recurring_task">
            <div style="font-size: 18px; font-weight: bold; margin-bottom: 8px">
              {{ t("taskCreate.additional") }}
            </div>
            <div style="margin-bottom: 8px; color: #4e5969; font-size: 15px">
              {{ t("taskCreate.additionalDate") }}
            </div>
            <div
              v-for="(item, idx) in form.additional_dates"
              :key="idx"
              style="display: flex; align-items: center; margin-bottom: 12px"
            >
              <a-date-picker
                v-model="item.date"
                style="
                  width: 180px;
                  background: #f7f8fa;
                  border: none;
                  margin-right: 16px;
                "
              />
              <a-input
                v-model="item.explanation"
                :placeholder="t('taskCreate.remark')"
                style="
                  width: 420px;
                  background: #fff;
                  border: 1px solid #e5e7eb;
                "
              />
              <a-button
                v-if="idx > 0"
                @click="removeAdditionalDate(idx)"
                type="text"
                status="danger"
                style="margin-left: 8px; color: #f53f3f"
                >{{ t("taskCreate.delete") }}</a-button
              >
            </div>
            <a-button
              type="text"
              @click="addAdditionalDate"
              style="color: #1d2129; font-size: 16px; padding-left: 0"
            >
              <img
                style="width: 12px; margin-right: 4px"
                src="@/assets/addIcon.png"
                alt=""
              />{{ t("taskCreate.add") }}
            </a-button>
          </div>
        </div>
      </a-form>
    </a-card>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import {
  IconClockCircle,
  IconClose,
  IconDelete,
  IconPlus,
} from "@arco-design/web-vue/es/icon";
import { Calendar as ACalendar } from "@arco-design/web-vue";
import TaskTemplateModal from "@/components/TaskTemplateModal.vue";
import {
  llmRecognitionModelRequest,
  getTemplates,
  saveRecognitionModel,
  getItemDetail,
  getExecutorList,
} from "@/api/auth";
import { Message } from "@arco-design/web-vue";
import { useRoute, useRouter } from "vue-router";
import dayjs from "dayjs";
import { useI18n } from "vue-i18n";
import aifenxiPng from "@/assets/aifenxi.png";
import aifenxiEnPng from "@/assets/aifenxi_en.png";

const { t } = useI18n();
const { locale } = useI18n();

const form = ref({
  id: "",
  project_id: undefined,
  project_name: undefined,
  template_id: undefined,
  name: "",
  description: "",
  execute_date: { start: null, end: null },
  execute_time: [{ start: null, end: null }],
  is_recurring_task: false,
  executors: "",
  status: "enabled",
  frequency: "day",
  interval_days: 1,
  weekdays: [],
  monthdays: [],
  excluded_dates: [{ date: null, explanation: "" }],
  additional_dates: [{ date: null, explanation: "" }],
});

const templateList = ref([]);
const executorList = ref([]);
const route = useRoute();
const router = useRouter();
const loading = ref(false);

const aifenxiImg = computed(() =>
  locale.value === "en-US" ? aifenxiEnPng : aifenxiPng
);

onMounted(async () => {
  // 处理路由参数
  form.value.project_id = localStorage.getItem("current_project_id");
  form.value.project_name = localStorage.getItem("current_project_name");
  try {
    const res = await getTemplates();
    if (res && res.data && res.data.items) {
      templateList.value = res.data.items;
    }

    const executorRes = await getExecutorList();
    if (executorRes && executorRes.data) {
      executorList.value = executorRes.data.items;
    }

    // 处理编辑模式
    if (route.query.id) {
      await fetchItemDetail(route.query.id);
    }
  } catch (e) {
    templateList.value = [];
    executorList.value = [];
    Message.error(t("common.error"));
  }
});

const executorColumns = [
  { title: "人员名称", dataIndex: "name" },
  { title: "所属部门", dataIndex: "department" },
  { title: "操作", slotName: "operation" },
];
const addExecutor = () => {
  form.value.executors.push({ name: "", department: "" });
};
const removeExecutor = (idx) => {
  form.value.executors.splice(idx, 1);
};
const showModal = ref(false);
const modalColumns = [
  { title: "巡检项", dataIndex: "item", width: 180 },
  { title: "标准值", dataIndex: "standard", width: 180 },
  { title: "异常处理建议", dataIndex: "suggestion", width: 220 },
];
const modalData = [
  {
    item: "烟感报警器",
    standard: "外观无异常",
    suggestion: "即时更换，并测试无误",
  },
  {
    item: "烟感报警器",
    standard: "外观无异常",
    suggestion: "即时更换，并测试无误",
  },
  {
    item: "烟感报警器",
    standard: "外观无异常",
    suggestion: "即时更换，并测试无误",
  },
];

if (!form.value.additional_dates)
  form.value.additional_dates = [{ date: null, explanation: "" }];
const addAdditionalDate = () => {
  form.value.additional_dates.push({ date: null, explanation: "" });
};
const removeAdditionalDate = (idx) => {
  form.value.additional_dates.splice(idx, 1);
};
const weekOptions = computed(() => [
  t("taskCreate.weekOptions.0"),
  t("taskCreate.weekOptions.1"),
  t("taskCreate.weekOptions.2"),
  t("taskCreate.weekOptions.3"),
  t("taskCreate.weekOptions.4"),
  t("taskCreate.weekOptions.5"),
  t("taskCreate.weekOptions.6"),
]);
const toggleWeek = (idx) => {
  const arr = form.value.weekdays;
  const i = arr.indexOf(idx);
  if (i > -1) arr.splice(i, 1);
  else arr.push(idx);
};

// 添加通用的AI分析方法
const analyzeWithAI = async (name, type = "recognition_model") => {
  try {
    if (!name) {
      Message.warning(t("taskCreate.inputNameFirst"));
      return;
    }
    const res = await llmRecognitionModelRequest({
      name,
      type,
    });
    if (res && res.data && res.data.content) {
      form.value.description = res.data.content;
      Message.success(t("taskCreate.aiAnalyzeSuccess"));
    }
  } catch (error) {
    console.error("AI analysis failed:", error);
    Message.error(t("taskCreate.aiAnalyzeFail"));
  }
};

// 修改onAIAnalyze函数
const onAIAnalyze = async () => {
  await analyzeWithAI(form.value.name, "inspection_task");
};

const onExecuteTimeChange = (value, idx) => {
  if (Array.isArray(value)) {
    form.value.execute_time[idx].start = value[0];
    form.value.execute_time[idx].end = value[1];
  }
};
const addExecuteTime = () => {
  form.value.execute_time.push({ start: null, end: null });
};
const removeExecuteTime = (idx) => {
  form.value.execute_time.splice(idx, 1);
};

const executeTimeRangeValue = computed({
  get() {
    if (
      Array.isArray(form.value.execute_time) &&
      form.value.execute_time.length > 0 &&
      form.value.execute_time[0].start &&
      form.value.execute_time[0].end
    ) {
      return [form.value.execute_time[0].start, form.value.execute_time[0].end];
    }
    return [];
  },
  set(val) {
    if (Array.isArray(val) && val.length === 2) {
      form.value.execute_time = [{ start: val[0], end: val[1] }];
    } else {
      form.value.execute_time = [{ start: null, end: null }];
    }
  },
});

const onExecuteTimeRangeChange = (val) => {
  executeTimeRangeValue.value = val;
};

const toggleMonthDay = (d) => {
  const arr = form.value.monthdays;
  const idx = arr.indexOf(d);
  if (idx > -1) {
    arr.splice(idx, 1);
  } else {
    arr.push(d);
  }
};

const onExecuteDateRangeChange = (val) => {
  if (Array.isArray(val) && val.length === 2) {
    form.value.execute_date.start = val[0];
    form.value.execute_date.end = val[1];
  } else {
    form.value.execute_date.start = null;
    form.value.execute_date.end = null;
  }
};

const addExcludedDate = () => {
  form.value.excluded_dates.push({ date: null, explanation: "" });
};
const removeExcludedDate = (idx) => {
  form.value.excluded_dates.splice(idx, 1);
};

// 添加获取详情的函数
const fetchItemDetail = async (id) => {
  try {
    const detailRes = await getItemDetail({
      list: "inspection_task_plan",
      item_id: id,
    });
    if (detailRes?.data?.item_detail) {
      const detail = detailRes.data.item_detail;
      // 处理执行时间
      if (detail.execute_time) {
        detail.execute_time = detail.execute_time.map((time) => ({
          start: time.start ? dayjs(time.start, "HH:mm:ss").toDate() : null,
          end: time.end ? dayjs(time.end, "HH:mm:ss").toDate() : null,
        }));
      }

      // 处理执行日期
      if (detail.execute_date) {
        detail.execute_date = {
          start: detail.execute_date.start
            ? dayjs(detail.execute_date.start).toDate()
            : null,
          end: detail.execute_date.end
            ? dayjs(detail.execute_date.end).toDate()
            : null,
        };
      }

      form.value = {
        ...form.value,
        ...detail,
        id,
      };

      // 处理执行人
      if (detail.executors) {
        form.value.executors = detail.executors.id;
      }
    }
  } catch (error) {
    console.error("Failed to fetch detail:", error);
    Message.error(t("common.error"));
  }
};

// 添加保存相关的处理函数
const handleSave = async () => {
  if (loading.value) return;
  loading.value = true;
  try {
    // 表单校验
    if (!form.value.name) {
      Message.error(t("taskCreate.inputTaskName"));
      loading.value = false;
      return;
    }
    if (!form.value.template_id) {
      Message.error(t("taskCreate.selectTemplateFirst"));
      loading.value = false;
      return;
    }
    console.log(form.value.execute_time, "form.value.execute_time");
    // 校验执行时间
    if (!form.value.execute_time || form.value.execute_time.length === 0) {
      Message.error(t("taskCreate.setExecutionTime"));
      loading.value = false;
      return;
    }
    for (const time of form.value.execute_time) {
      if (!time.start || !time.end) {
        Message.error(t("taskCreate.completeExecutionTime"));
        loading.value = false;
        return;
      }
    }

    // 如果是单次任务
    if (!form.value.is_recurring_task) {
      if (!form.value.execute_date.start) {
        Message.error(t("taskCreate.selectExecutionDate"));
        loading.value = false;
        return;
      }
    } else {
      // 如果是周期任务，需要额外校验
      if (!form.value.execute_date.start || !form.value.execute_date.end) {
        Message.error(t("taskCreate.selectStartEndDate"));
        loading.value = false;
        return;
      }
      if (!form.value.frequency) {
        Message.error(t("taskCreate.selectFrequency"));
        loading.value = false;
        return;
      }
      if (form.value.frequency === "week" && form.value.weekdays.length === 0) {
        Message.error(t("taskCreate.selectWeekdays"));
        loading.value = false;
        return;
      }
      if (
        form.value.frequency === "month" &&
        form.value.monthdays.length === 0
      ) {
        Message.error(t("taskCreate.selectMonthdays"));
        loading.value = false;
        return;
      }
      if (
        form.value.frequency === "day" &&
        (!form.value.interval_days || form.value.interval_days < 1)
      ) {
        Message.error(t("taskCreate.setIntervalDays"));
        loading.value = false;
        return;
      }
    }
    if (!form.value.executors) {
      Message.error(t("taskCreate.selectExecutor"));
      loading.value = false;
      return;
    }
    // 创建一个新的对象来存储要提交的数据
    const submitData = { ...form.value };

    // 转换执行时间为字符串格式
    submitData.execute_time = submitData.execute_time.map((time) => ({
      start: time.start ? dayjs(time.start).format("HH:mm:ss") : null,
      end: time.end ? dayjs(time.end).format("HH:mm:ss") : null,
    }));

    // 转换执行日期为字符串格式
    if (submitData.execute_date) {
      submitData.execute_date = {
        start: submitData.execute_date.start
          ? dayjs(submitData.execute_date.start).format("YYYY-MM-DD")
          : null,
        end: submitData.execute_date.end
          ? dayjs(submitData.execute_date.end).format("YYYY-MM-DD")
          : null,
      };
    }

    // 如果是单次任务，剔除周期任务相关字段
    if (!submitData.is_recurring_task) {
      delete submitData.frequency;
      delete submitData.interval_days;
      delete submitData.weekdays;
      delete submitData.monthdays;
      delete submitData.excluded_dates;
      delete submitData.additional_dates;
    } else {
      // 根据重复类型剔除不需要的字段
      switch (submitData.frequency) {
        case "day":
          delete submitData.weekdays;
          delete submitData.monthdays;
          break;
        case "week":
          delete submitData.interval_days;
          delete submitData.monthdays;
          break;
        case "month":
          delete submitData.weekdays;
          delete submitData.interval_days;
          break;
      }
    }

    const requestData = {
      list: "inspection_task_plan",
      method: submitData.id ? "update" : "new",
      detail: {
        inspection_task_plan: {
          ...submitData,
        },
      },
    };

    await saveRecognitionModel(requestData);
    Message.success(
      submitData.id
        ? t("taskCreate.updateSuccess")
        : t("taskCreate.createSuccess")
    );
    await router.push("/task-view");
  } catch (error) {
    console.error("Save failed:", error);
    Message.error(
      submitData.id ? t("taskCreate.updateFail") : t("taskCreate.createFail")
    );
  } finally {
    loading.value = false;
  }
};

const handleViewDetail = () => {
  if (!form.value.template_id) {
    Message.warning(t("taskCreate.selectTemplateFirst"));
    return;
  }
  showModal.value = true;
};
</script>

<style scoped>
.object-recognition-upload-container {
  margin: 0 auto;
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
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

.char-counter {
  margin-left: 8px;
  color: #86909c;
  font-size: 14px;
}
</style>
