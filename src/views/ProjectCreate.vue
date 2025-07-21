<template>
  <div class="project-create-container">
    <a-card
      title="新建项目"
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
      <a-form
        layout="vertical"
        :model="form"
        class="project-form"
        :rules="rules"
      >
        <ScrollContainer height="calc(100vh - 240px)" padding="0 16px 24px 0">
          <a-form-item label="项目名称" required>
            <a-input
              v-model="form.name"
              placeholder="请输入项目名称，少于20个字符"
              maxlength="20"
              style="width: 614px"
            />
            <span class="char-counter">{{ form.name.length }}/20</span>
          </a-form-item>
          <a-form-item label="甲方联系人">
            <div style="display: flex; gap: 16px; width: 614px">
              <div style="flex: 1; display: flex; align-items: center">
                <span style="width: 48px">姓名</span>
                <a-input
                  v-model="form.client_name"
                  placeholder="请输入姓名"
                  style="flex: 1"
                />
              </div>
              <div style="flex: 1; display: flex; align-items: center">
                <span style="width: 48px">手机号</span>
                <a-input
                  v-model="form.client_contact"
                  placeholder="请输入手机号"
                  style="flex: 1"
                />
              </div>
            </div>
          </a-form-item>
          <a-form-item label="项目经理" required>
            <a-select
              v-model="form.project_manager"
              placeholder="请选择项目经理"
              style="width: 614px"
            >
              <a-option
                v-for="item in projectManagers"
                :key="item.id"
                :value="item.id"
              >
                {{ item.name }}
              </a-option>
            </a-select>
          </a-form-item>
          <a-form-item label="项目地点" required>
            <a-input
              v-model="form.location"
              placeholder="请输入项目地址"
              style="width: 614px"
            />
          </a-form-item>
          <a-form-item label="项目描述">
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
                    alt="AI分析"
                    class="aifenxi-icon"
                    style="width: 72px; height: auto; margin-right: 4px"
                    @click="onAIAnalyze"
                  />
                </div>
                <span style="color: #bdbdbd; font-size: 14px"
                  >请简单描述项目内容，不超过300个字符</span
                >
              </div>
              <a-textarea
                v-model="form.description"
                placeholder="请输入项目描述，不超过300个字符"
                maxlength="300"
                :auto-size="{ minRows: 3, maxRows: 6 }"
                style="width: 100%; background: #fff"
              />
            </div>
          </a-form-item>
          <a-form-item label="是否启用" required>
            <a-switch
              v-model="form.status"
              :checked-value="'enabled'"
              :unchecked-value="'disabled'"
              checked-children="启用"
              un-checked-children="禁用"
            />
          </a-form-item>
        </ScrollContainer>
      </a-form>
    </a-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { Message } from "@arco-design/web-vue";
import {
  llmRecognitionModelRequest,
  saveRecognitionModel,
  getItemDetail,
  getProjectManagers,
} from "@/api/auth";
import request from "@/utils/request";
import ScrollContainer from "@/components/ScrollContainer.vue";

const router = useRouter();
const route = useRoute();

const loading = ref(false);

// 添加手机号验证函数
const validatePhone = (phone) => {
  if (!phone) return true; // 如果手机号为空，允许通过（因为不是必填项）
  const phoneRegex = /^1[3-9]\d{9}$/;
  return phoneRegex.test(phone);
};

const form = ref({
  name: "",
  description: "",
  location: "",
  client_name: "",
  client_contact: "",
  project_manager: "",
  status: "enabled",
});

// 添加表单校验规则
const rules = {
  name: [
    { required: true, message: "请输入项目名称" },
    { maxLength: 20, message: "项目名称不能超过20个字符" },
  ],
  project_manager: [{ required: true, message: "请选择项目经理" }],
  location: [{ required: true, message: "请输入项目地点" }],
  client_contact: [
    {
      validator: (value) => {
        if (!value) return true;
        return /^1[3-9]\d{9}$/.test(value);
      },
      message: "请输入正确的手机号格式",
    },
  ],
};

const projectManagers = ref([]);

// 添加获取详情的函数
const fetchItemDetail = async (id) => {
  try {
    const detailRes = await getItemDetail({
      list: "inspection_project",
      item_id: id,
    });
    if (detailRes?.data?.item_detail) {
      const detail = detailRes.data.item_detail;
      // 处理 project_manager 格式
      const projectManager = detail.project_manager;
      form.value = {
        ...form.value,
        ...detail,
        project_manager: projectManager?.id || "", // 只取 id 值
        id,
      };
    }
  } catch (error) {
    console.error("Failed to fetch detail:", error);
    Message.error("获取数据失败");
  }
};

onMounted(async () => {
  try {
    const res = await getProjectManagers();
    if (res && res.data && Array.isArray(res.data.items)) {
      projectManagers.value = res.data.items;
    }

    // 处理编辑模式
    if (route.query.id) {
      await fetchItemDetail(route.query.id);
    }
  } catch (e) {
    projectManagers.value = [];
    Message.error("获取数据失败");
  }
});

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
  Message.success(formData.id ? "更新成功" : "创建成功");
};

const analyzeWithAI = async (name, type = "inspection_project") => {
  try {
    if (!name) {
      Message.warning("请先输入项目名称");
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
    console.error("AI分析失败:", error);
    Message.error("AI分析失败");
  }
};

const onAIAnalyze = async () => {
  await analyzeWithAI(form.value.name, "inspection_project");
};

const onSubmit = async () => {
  if (loading.value) return;
  loading.value = true;
  try {
    // 表单校验
    if (!form.value.name) {
      Message.error("请输入项目名称");
      return;
    }
    if (!form.value.project_manager) {
      Message.error("请选择项目经理");
      return;
    }
    if (!form.value.location) {
      Message.error("请输入项目地点");
      return;
    }
    // 手机号验证
    if (!validatePhone(form.value.client_contact)) {
      Message.error("请输入正确的手机号格式");
      return;
    }
    await submitForm(form.value, "inspection_project");
    await router.push("/project-list");
  } catch (error) {
    console.error("Save failed:", error);
    Message.error("保存失败");
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.project-create-container {
  min-height: 100vh;
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;
  padding: 32px 0;
}
.project-form {
  margin-top: 24px;
}
.char-counter {
  margin-left: 8px;
  color: #86909c;
  font-size: 14px;
}
</style>
