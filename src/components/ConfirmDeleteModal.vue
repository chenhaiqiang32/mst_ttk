<template>
  <a-modal
    v-model:visible="visible"
    :closable="false"
    :mask-closable="false"
    :footer="false"
    width="480px"
    class="confirm-delete-modal"
  >
    <div class="modal-content">
      <div class="modal-row">
        <icon-exclamation-circle class="modal-icon" />
        <span class="modal-title">确定要删除当前模型吗？</span>
      </div>
      <div class="modal-footer">
        <a-button @click="onCancel" class="cancel-btn">取消</a-button>
        <a-button type="primary" status="danger" @click="onOk" class="ok-btn"
          >确认</a-button
        >
      </div>
    </div>
  </a-modal>
</template>

<script setup>
import { ref, defineExpose } from "vue";
import { IconExclamationCircle } from "@arco-design/web-vue/es/icon";

const visible = ref(false);
let okCallback = null;

function show(callback) {
  visible.value = true;
  okCallback = callback;
}

function onOk() {
  visible.value = false;
  if (okCallback) okCallback();
}
function onCancel() {
  visible.value = false;
}

defineExpose({ show });
</script>

<style scoped>
/* .confirm-delete-modal .modal-content {
  padding: 24px 32px 16px 32px;
} */
.modal-row {
  display: flex;
  align-items: center;
  margin-bottom: 32px;
  justify-content: flex-start;
}
.modal-icon {
  color: #faad14;
  font-size: 28px;
  margin-right: 12px;
}
.modal-title {
  font-size: 20px;
  font-weight: bold;
  color: #393d45;
  line-height: 1.2;
}
.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
.cancel-btn {
  min-width: 72px;
}
.ok-btn {
  min-width: 72px;
}
</style>
