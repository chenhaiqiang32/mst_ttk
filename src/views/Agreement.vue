<template>
  <div class="agreement-page">
    <div class="agreement-container">
      <div class="agreement-content" v-html="agreementContent"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { getAgreement } from "@/api/auth";
import { Message } from "@arco-design/web-vue";

const agreementContent = ref("");

const fetchAgreement = async () => {
  try {
    const res = await getAgreement();
    if (res.code === 200) {
      agreementContent.value = res.data.agreement.replace(/\r\n/g, "<br />");
    } else {
      Message.error("获取用户协议失败");
    }
  } catch (error) {
    console.error("获取用户协议失败:", error);
    Message.error("获取用户协议失败");
  }
};

onMounted(() => {
  fetchAgreement();
});
</script>

<style scoped>
.agreement-page {
  min-height: 100vh;
  background: #f7f8fa;
}

.agreement-header {
  height: 74px;
  background: #fff;
  display: flex;
  align-items: center;
  padding: 0 32px;
  border-bottom: 1px solid #e5e6eb;
}

.agreement-logo {
  width: 32px;
  height: 32px;
  margin-right: 8px;
}

.agreement-title {
  color: #1d2129;
  font-size: 16px;
  font-weight: 500;
}

.agreement-container {
  margin: 32px auto;
  padding: 32px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
}

.agreement-content {
  line-height: 1.8;
  color: #333;
  font-size: 14px;
}
</style>
