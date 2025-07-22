<template>
  <div class="object-table-multiline">
    <div class="object-table-header">
      <div class="object-table-cell object-table-index">
        {{ $t("multiLineInput.index") }}
      </div>
      <div class="object-table-cell object-table-name">{{ computedTitle }}</div>
      <div
        v-if="showDescription"
        class="object-table-cell object-table-description"
      >
        {{ $t("multiLineInput.description") }}
      </div>
    </div>
    <div v-for="(line, idx) in inputLines" :key="idx" class="object-table-row">
      <div class="object-table-cell object-table-index">
        {{ idx + 1 }}
      </div>
      <div class="object-table-cell object-table-name">
        <input
          v-model="inputLines[idx]"
          @input="onInput"
          @keydown.enter.prevent="insertLine(idx)"
          @keydown.backspace="deleteLine(idx, $event)"
          @paste="onPasteLine(idx, $event)"
          class="object-table-input"
          :placeholder="computedPlaceholder"
          :ref="(el) => setInputRef(el, idx)"
        />
      </div>
      <div
        v-if="showDescription"
        class="object-table-cell object-table-description"
      >
        <input
          v-model="descriptionLines[idx]"
          @input="onDescriptionInput"
          class="object-table-input"
          :placeholder="$t('multiLineInput.descriptionPlaceholder')"
        />
      </div>
    </div>
    <div class="object-table-row" v-if="showLastInput">
      <div class="object-table-cell object-table-index">
        {{ inputLines.length + 1 }}
      </div>
      <div class="object-table-cell object-table-name">
        <input
          v-model="newInputValue"
          @keydown.enter.prevent="addLine"
          @paste="onPasteNewValue"
          @keydown.backspace="handleLastLineBackspace"
          class="object-table-input"
          :placeholder="computedPlaceholder"
        />
      </div>
      <div
        v-if="showDescription"
        class="object-table-cell object-table-description"
      >
        <input
          v-model="newDescriptionValue"
          class="object-table-input"
          :placeholder="$t('multiLineInput.descriptionPlaceholder')"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watchEffect, nextTick, onBeforeUnmount } from "vue";
import { useI18n } from "vue-i18n";
const { t } = useI18n();

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => [],
  },
  title: String,
  placeholder: String,
  showDescription: {
    type: Boolean,
    default: false,
  },
});

const computedTitle = computed(() => props.title ?? t("multiLineInput.title"));
const computedPlaceholder = computed(
  () => props.placeholder ?? t("multiLineInput.placeholder")
);

const emit = defineEmits(["update:modelValue"]);

const inputLines = ref([]);
const descriptionLines = ref([]);
const newInputValue = ref("");
const newDescriptionValue = ref("");
const showLastInput = ref(true);
const inputRefs = ref([]);

// 添加处理最后一行数据的方法
const processLastLine = () => {
  if (newInputValue.value.trim()) {
    inputLines.value.push(newInputValue.value.trim());
    descriptionLines.value.push(newDescriptionValue.value.trim());
    newInputValue.value = "";
    newDescriptionValue.value = "";
  }
};

// 在组件卸载前处理最后一行数据
onBeforeUnmount(() => {
  processLastLine();
});

watchEffect(() => {
  if (props.modelValue && Array.isArray(props.modelValue)) {
    if (props.modelValue.length === 0) {
      inputLines.value = [""];
      descriptionLines.value = [""];
    } else {
      inputLines.value = props.modelValue.map((item) => item.name || "");
      descriptionLines.value = props.modelValue.map(
        (item) => item.description || ""
      );
    }
  }
});

const ensureAtLeastOneLine = () => {
  if (inputLines.value.length === 0) {
    inputLines.value.push("");
    descriptionLines.value.push("");
  }
};

const onInput = () => {
  processLastLine();
  const result = inputLines.value
    .map((name, index) => ({
      name: name.trim(),
      description: descriptionLines.value[index]?.trim() || "",
    }))
    .filter((item) => item.name !== "");
  emit("update:modelValue", result);
};

const onDescriptionInput = () => {
  processLastLine();
  const result = inputLines.value
    .map((name, index) => ({
      name: name.trim(),
      description: descriptionLines.value[index]?.trim() || "",
    }))
    .filter((item) => item.name !== "");
  emit("update:modelValue", result);
};

const setInputRef = (el, idx) => {
  if (el) inputRefs.value[idx] = el;
  else inputRefs.value[idx] = null;
};

const addLine = () => {
  if (newInputValue.value.trim()) {
    inputLines.value.push(newInputValue.value.trim());
    descriptionLines.value.push(newDescriptionValue.value.trim());
    const result = inputLines.value
      .map((name, index) => ({
        name: name.trim(),
        description: descriptionLines.value[index]?.trim() || "",
      }))
      .filter((item) => item.name !== "");
    emit("update:modelValue", result);
    newInputValue.value = "";
    newDescriptionValue.value = "";
    showLastInput.value = true;
  }
  ensureAtLeastOneLine();
};

const insertLine = (idx) => {
  inputLines.value.splice(idx + 1, 0, "");
  descriptionLines.value.splice(idx + 1, 0, "");
  nextTick(() => {
    const refInput = inputRefs.value[idx + 1];
    if (refInput) {
      refInput.focus();
    }
  });
};

const deleteLine = (idx, e) => {
  if (inputLines.value.length <= 1) {
    if (
      inputLines.value[idx] === "" &&
      e.target.selectionStart === 0 &&
      e.key === "Backspace"
    ) {
      e.preventDefault();
    }
    return;
  }

  if (
    inputLines.value[idx] === "" &&
    e.target.selectionStart === 0 &&
    e.key === "Backspace"
  ) {
    e.preventDefault();
    inputLines.value.splice(idx, 1);
    descriptionLines.value.splice(idx, 1);
    ensureAtLeastOneLine();
    const result = inputLines.value
      .map((name, index) => ({
        name: name.trim(),
        description: descriptionLines.value[index]?.trim() || "",
      }))
      .filter((item) => item.name !== "");
    emit("update:modelValue", result);

    nextTick(() => {
      setTimeout(() => {
        if (idx > 0 && inputRefs.value[idx - 1]) {
          const input = inputRefs.value[idx - 1];
          input.focus();
          input.selectionStart = input.selectionEnd = input.value.length;
        }
      }, 0);
    });
  }
};

const onPasteLine = (idx, e) => {
  const paste = (e.clipboardData || window.clipboardData).getData("text");
  if (paste.includes("\n")) {
    e.preventDefault();
    const lines = paste.split(/\r?\n/).map((l) => l.trim());
    inputLines.value.splice(idx + 1, 0, ...lines);
    descriptionLines.value.splice(idx + 1, 0, ...Array(lines.length).fill(""));
    ensureAtLeastOneLine();
    const result = inputLines.value
      .map((name, index) => ({
        name: name.trim(),
        description: descriptionLines.value[index]?.trim() || "",
      }))
      .filter((item) => item.name !== "");
    emit("update:modelValue", result);
    nextTick(() => {
      if (inputRefs.value[idx + 1]) {
        inputRefs.value[idx + 1].focus();
      }
    });
  }
};

const onPasteNewValue = (e) => {
  const paste = (e.clipboardData || window.clipboardData).getData("text");
  if (paste.includes("\n")) {
    e.preventDefault();
    const lines = paste
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length) {
      inputLines.value.push(...lines);
      descriptionLines.value.push(...Array(lines.length).fill(""));
      ensureAtLeastOneLine();
      const result = inputLines.value
        .map((name, index) => ({
          name: name.trim(),
          description: descriptionLines.value[index]?.trim() || "",
        }))
        .filter((item) => item.name !== "");
      emit("update:modelValue", result);
      newInputValue.value = "";
      newDescriptionValue.value = "";
    }
  }
};

const handleLastLineBackspace = (e) => {
  if (e.target.selectionStart === 0 && e.key === "Backspace") {
    e.preventDefault();
    if (newInputValue.value !== "") {
      newInputValue.value = "";
      newDescriptionValue.value = "";
    } else if (inputLines.value.length > 0) {
      const lastIndex = inputLines.value.length - 1;
      showLastInput.value = false;
      nextTick(() => {
        setTimeout(() => {
          if (lastIndex >= 0 && inputRefs.value[lastIndex]) {
            const input = inputRefs.value[lastIndex];
            input.focus();
            input.selectionStart = input.selectionEnd = input.value.length;
          }
        }, 0);
      });
    }
  }
};
</script>

<style scoped>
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
  border-right: 1px solid #e5e6eb;
}

.object-table-description {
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
</style>
