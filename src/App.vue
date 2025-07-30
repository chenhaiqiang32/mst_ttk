<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useLoadingStore } from "./stores/loading";
import {
  IconHome,
  IconFile,
  IconUser,
  IconMenuFold,
  IconMenuUnfold,
  IconApps,
  IconQrcode,
  IconTranslate,
  IconFullscreenExit,
  IconFullscreen,
} from "@arco-design/web-vue/es/icon";
import {
  getUserInfo,
  loginOut,
  getQuickEntryList,
  getARLoginQRCode,
} from "@/api/auth";
import { Message } from "@arco-design/web-vue";
import defaultAvatar from "@/assets/logo.png";
import QRCode from "qrcode";
import ZiyuanIcon from "./assets/icons/ziyuanguanli.svg?component";
import XiangmuIcon from "./assets/icons/xiangmuguanli.svg?component";
import RenwuIcon from "./assets/icons/renwuguanli.svg?component";
import { useWujieTools } from "@/utils/wujie/hooks.js";
import { useI18n } from "vue-i18n";
import enUS from "@arco-design/web-vue/es/locale/lang/en-us";
import zhCN from "@arco-design/web-vue/es/locale/lang/zh-cn";

const router = useRouter();
const route = useRoute();
const collapsed = ref(false);
const openKeys = ref([]);
const { isLoading } = useLoadingStore();
const { isWujie } = useWujieTools();
const { t, locale } = useI18n();
const arcoLocale = computed(() => (locale.value === "en-US" ? enUS : zhCN));

const userInfo = ref({
  name: "",
  avatarUrl: "",
  userId: "",
  companyName: "",
});
const showUserCard = ref(false);
const showARModal = ref(false);
const isFullscreen = ref(false);
const showQuickEntry = ref(false);
const quickEntries = ref([]);
const arQRCodeUrl = ref("");

const fetchUserInfo = async () => {
  const token = localStorage.getItem("token");
  if (!token) return;

  try {
    const res = await getUserInfo();
    let resData = res.data;
    userInfo.value = {
      name: resData.name,
      avatarUrl: resData.avatarUrl || defaultAvatar,
      userId: resData.userId,
      companyName: resData.companyName,
    };
  } catch (e) {
    userInfo.value = {
      name: "暂无",
      avatarUrl: defaultAvatar,
      userId: "暂无",
      companyName: "暂无",
    };
  }
};

const fetchQuickEntries = async () => {
  const token = localStorage.getItem("token");
  if (!token) return;

  try {
    const res = await getQuickEntryList();
    if (Array.isArray(res.data)) {
      quickEntries.value = res.data.map((item) => {
        let name = "";
        try {
          const entryNameObj = JSON.parse(item.entryName);
          name = entryNameObj["zh-CN"] || "";
        } catch (e) {}
        return {
          label: name,
          icon: item.iconUrl,
          url: item.entryUri,
        };
      });
    }
  } catch (e) {
    quickEntries.value = [];
  }
};

const handleLogout = async () => {
  try {
    await loginOut();
  } catch (e) {}
  localStorage.removeItem("token");
  localStorage.removeItem("refreshToken");
  Message.success("已退出登录");
  router.replace("/login");
};

function closeUserCard() {
  showUserCard.value = false;
}

function closeQuickEntry(e) {
  if (!e.target.closest(".dropdown-wrapper")) {
    showQuickEntry.value = false;
  }
}
const onCollapse = (val, type) => {
  collapsed.value = val;
  // 缓存 collapsed 状态
  localStorage.setItem("sider-collapsed", String(val));
};
// 加载缓存的 collapsed 状态
onMounted(() => {
  const cachedCollapsed = localStorage.getItem("sider-collapsed");
  if (cachedCollapsed !== null) {
    collapsed.value = cachedCollapsed === "true";
  }
  fetchUserInfo();
  fetchQuickEntries();
  document.addEventListener("click", closeUserCard);
  document.addEventListener("click", closeQuickEntry);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", closeUserCard);
  document.removeEventListener("click", closeQuickEntry);

  // 清理 wujie 事件监听器
  if (isWujie.value && wujieLocaleHandler) {
    try {
      window?.$wujie?.bus?.$off("CHANGE_LOCAL", wujieLocaleHandler);
    } catch (error) {
      console.warn("清理 wujie 事件监听器失败:", error);
    }
  }
});

const handleCollapse = () => {
  collapsed.value = !collapsed.value;
};

const selectedKey = computed(() => {
  if (route.path.startsWith("/project-list")) return "project-list";
  if (route.path.startsWith("/task-list")) return "task-list";
  if (
    route.path.startsWith("/task-plan-list") ||
    route.path === "/task-view" ||
    route.path === "/task-create" ||
    route.path === "/task-detail"
  )
    return "task-plan-list";
  if (route.path.startsWith("/users")) return "users";
  if (route.path.startsWith("/inspection-list")) return "inspection-list";
  if (route.path.startsWith("/object-recognition")) return "object-recognition";
  if (
    route.path.startsWith("/execution-record") ||
    route.path === "/view-video"
  )
    return "execution-record";
  if (route.path === "/") return "home";
  return "";
});

const updateOpenKeys = () => {
  const keys = [];
  // 资源管理子菜单
  if (
    route.path.startsWith("/object-recognition") ||
    route.path.startsWith("/inspection-list")
  ) {
    keys.push("sub1");
  }
  // 任务管理子菜单
  if (
    route.path.startsWith("/task-plan-list") ||
    route.path.startsWith("/task-list") ||
    route.path.startsWith("/execution-record") ||
    route.path === "/task-view" ||
    route.path === "/task-create" ||
    route.path === "/task-detail" ||
    route.path === "/view-video"
  ) {
    keys.push("task-manage");
  }
  openKeys.value = keys;
};

const subMenuClick = (key) => {
  const index = openKeys.value.indexOf(key);
  if (index === -1) {
    openKeys.value.push(key);
  } else {
    openKeys.value.splice(index, 1);
  }
};

// 监听路由变化，更新展开状态
watch(
  () => route.path,
  () => {
    updateOpenKeys();
  },
  { immediate: true }
);

// 监听路由变化，当从登录页跳转到主页面时重新获取用户信息
watch(
  () => route.path,
  (newPath, oldPath) => {
    // 如果从登录页跳转到主页面，重新获取用户信息和快捷入口
    if (
      oldPath === "/login" &&
      newPath !== "/login" &&
      newPath !== "/agreement"
    ) {
      fetchUserInfo();
      fetchQuickEntries();
    }
  }
);

const onMenuItemClick = (key) => {
  const routes = {
    home: "/",
    "project-list": "/project-list",
    "object-recognition": "/object-recognition",
    "inspection-list": "/inspection-list",
    "task-plan-list": "/task-plan-list",
    "task-list": "/task-list",
    "execution-record": "/execution-record",
  };
  if (routes[key]) router.push(routes[key]);
};

const isLoginPage = computed(() => route.path === "/login");
const isAgreementPage = computed(() => route.path === "/agreement");

const breadcrumbItems = computed(() => {
  const items = [];

  if (route.path === "/object-recognition/upload") {
    items.push({
      title: t("app.resourceManagement"),
      path: "/object-recognition",
    });
    items.push({
      title: t("app.objectRecognition"),
      path: "/object-recognition",
    });
    items.push({
      title: t("app.uploadModel"),
      path: "/object-recognition/upload",
    });
  } else if (route.path.startsWith("/inspection-list/create")) {
    items.push({
      title: t("app.resourceManagement"),
      path: "/object-recognition",
    });
    items.push({
      title: t("app.inspectionTemplate"),
      path: "/inspection-list",
    });
    items.push({
      title: t("app.newTemplate"),
      path: "/inspection-list/create",
    });
  } else if (route.path === "/project-list/create") {
    items.push({
      title: t("app.projectManagement"),
      path: "/project-list",
    });
    items.push({
      title: t("app.newProject"),
      path: "/project-list/create",
    });
  } else if (route.path.startsWith("/object-recognition")) {
    items.push({
      title: t("app.resourceManagement"),
      path: "/object-recognition",
    });
    items.push({
      title: t("app.objectRecognition"),
      path: "/object-recognition",
    });
  } else if (route.path.startsWith("/inspection-list")) {
    items.push({
      title: t("app.resourceManagement"),
      path: "/object-recognition",
    });
    items.push({
      title: t("app.inspectionTemplate"),
      path: "/inspection-list",
    });
  } else if (route.path === "/") {
    items.push({
      title: t("app.home"),
      path: "/",
    });
  } else if (route.path.startsWith("/task-plan-list")) {
    items.push({
      title: t("app.taskManagement"),
      path: "/task-plan-list",
    });
    items.push({
      title: t("app.taskPlanning"),
      path: "/task-plan-list",
    });
  } else if (route.path === "/task-view") {
    items.push({
      title: t("app.taskManagement"),
      path: "/task-plan-list",
    });
    items.push({
      title: t("app.taskPlanning"),
      path: "/task-plan-list",
    });
    items.push({
      title: t("app.viewTask"),
      path: "/task-view",
    });
  } else if (route.path === "/task-create") {
    items.push({
      title: t("app.taskManagement"),
      path: "/task-plan-list",
    });
    items.push({
      title: t("app.taskPlanning"),
      path: "/task-plan-list",
    });
    items.push({
      title: t("app.viewTask"),
      path: "/task-view",
    });
    items.push({
      title: t("app.newTask"),
      path: "/task-create",
    });
  } else if (
    route.name === "TaskDetail" ||
    route.path.startsWith("/task-detail")
  ) {
    items.push({
      title: t("app.taskManagement"),
      path: "/task-plan-list",
    });
    items.push({
      title: t("app.taskPlanning"),
      path: "/task-plan-list",
    });
    items.push({
      title: t("app.viewTask"),
      path: "/task-view",
    });
    items.push({
      title: t("app.taskDetail"),
      path: route.fullPath,
    });
  } else if (route.path === "/task-list") {
    items.push({
      title: t("app.taskManagement"),
      path: "/task-plan-list",
    });
    items.push({
      title: t("app.taskList"),
      path: "/task-list",
    });
  } else if (route.path === "/execution-record") {
    items.push({
      title: t("app.taskManagement"),
      path: "/task-plan-list",
    });
    items.push({
      title: t("app.executionRecord"),
      path: "/execution-record",
    });
  } else if (route.path === "/view-video") {
    items.push({
      title: t("app.taskManagement"),
      path: "/task-plan-list",
    });
    items.push({
      title: t("app.executionRecord"),
      path: "/execution-record",
    });
    items.push({
      title: t("app.viewVideo"),
      path: "/view-video",
    });
  }

  return items;
});

const openExternal = (url) => {
  if (url) {
    window.open(url, "_blank");
  }
};

const setLang = (lang) => {
  const newLocale = lang === "zh" ? "zh-CN" : "en-US";
  locale.value = newLocale;
  localStorage.setItem("arco-locale", newLocale);
  Message.success(lang === "zh" ? "已切换到中文" : "Switched to English");
};

// todo 主应用接受切换语言时
let wujieLocaleHandler = null;
onMounted(async () => {
  if (isWujie.value) {
    wujieLocaleHandler = (mainAppLocale) => {
      locale.value = mainAppLocale;
    };
    window?.$wujie?.bus?.$on("CHANGE_LOCAL", wujieLocaleHandler);
  }
});
const toggleFullScreen = () => {
  // Implementation of toggleFullScreen function
};

// 监听 showARModal 变化
watch(showARModal, async (newVal) => {
  if (newVal) {
    try {
      const res = await getARLoginQRCode();
      // const qrData = JSON.parse(res.data);
      // 使用 QRCode.toDataURL 生成二维码
      arQRCodeUrl.value = await QRCode.toDataURL(res.data, {
        width: 150,
        margin: 1,
      });
    } catch (error) {
      console.error("获取AR登录二维码失败:", error);
    }
  }
});
</script>

<template>
  <a-config-provider :locale="arcoLocale">
    <router-view v-if="isLoginPage || isAgreementPage" />
    <a-layout
      :class="{
        'layout-wrapper': true,
        'fp-layout-wrapper-wujie': isWujie,
      }"
      v-else
    >
      <div v-if="isLoading" class="global-loading" v-show="!isWujie">
        <div class="loading-spinner"></div>
      </div>
      <div class="fixed-header" v-if="!isWujie">
        <div class="header-bar">
          <div class="header-left">
            <div
              class="header-logo-title"
              @click="router.push('/')"
              style="cursor: pointer"
            >
              <img src="./assets/logo.png" alt="logo" class="header-logo" />
              <span class="header-title">{{ t("app.freeInspection") }}</span>
            </div>
          </div>
          <div class="header-actions">
            <!-- 快捷入口 -->
            <div
              class="dropdown-wrapper"
              style="position: relative; display: inline-block"
            >
              <button
                class="header-action-btn"
                type="button"
                @click="showQuickEntry = !showQuickEntry"
              >
                <icon-apps style="color: #8d97a2" />
              </button>
              <div
                v-if="showQuickEntry"
                class="quick-entry-dropdown-grid"
                style="position: absolute; right: 0; top: 40px; z-index: 2000"
              >
                <div
                  class="quick-entry-item-grid"
                  v-for="item in quickEntries"
                  :key="item.label"
                  @click="
                    openExternal(item.url);
                    showQuickEntry = false;
                  "
                >
                  <img :src="item.icon" class="quick-entry-icon-grid" />
                  <div class="quick-entry-label-grid">{{ item.label }}</div>
                </div>
              </div>
            </div>
            <!-- AR扫码 -->
            <a-button
              class="header-action-btn"
              type="text"
              @click="showARModal = true"
            >
              <icon-qrcode style="color: #8d97a2" />
            </a-button>
            <!-- 纯HTML+CSS弹窗 -->
            <div
              v-if="showARModal"
              class="ar-modal-mask"
              @click="showARModal = false"
            >
              <div class="ar-modal-box" @click.stop>
                <button class="ar-modal-close" @click="showARModal = false">
                  ×
                </button>
                <div class="ar-modal-title">{{ t("app.arLogin") }}</div>
                <div class="ar-modal-center">
                  <div class="ar-modal-qrcode-wrap">
                    <img
                      :src="arQRCodeUrl"
                      alt="AR二维码"
                      class="ar-modal-qrcode-img"
                    />
                    <div class="ar-modal-username">{{ userInfo.name }}</div>
                  </div>
                  <div class="ar-modal-tip">{{ t("app.arTip") }}</div>
                </div>
              </div>
            </div>
            <!-- 语言切换 -->
            <a-dropdown trigger="click">
              <a-button class="header-action-btn" type="text">
                <icon-translate style="color: #8d97a2" />
              </a-button>
              <template #content>
                <a-menu>
                  <a-menu-item @click="setLang('zh')">{{
                    t("app.chinese")
                  }}</a-menu-item>
                  <a-menu-item @click="setLang('en')">{{
                    t("app.english")
                  }}</a-menu-item>
                </a-menu>
              </template>
            </a-dropdown>

            <!-- 用户头像 -->
            <div
              class="avatar-trigger"
              style="margin: 0 24px"
              @click.stop="showUserCard = !showUserCard"
            >
              <a-avatar
                :src="userInfo.avatarUrl"
                style="cursor: pointer; border-radius: 50%; overflow: hidden"
              >
                <img
                  v-if="userInfo.avatarUrl"
                  :src="userInfo.avatarUrl"
                  alt="avatar"
                  style="border-radius: 50%"
                />
                <icon-user v-else />
              </a-avatar>
            </div>
            <div v-if="showUserCard" class="user-card-pop" @click.stop>
              <div class="user-card-custom">
                <div class="user-card-avatar-row">
                  <a-avatar
                    :size="80"
                    :src="userInfo.avatarUrl"
                    class="user-card-avatar-img"
                  >
                    <img
                      v-if="userInfo.avatarUrl"
                      :src="userInfo.avatarUrl"
                      alt="avatar"
                    />
                    <icon-user v-else />
                  </a-avatar>
                </div>
                <div class="user-card-info-row">
                  <div class="user-card-name-custom">{{ userInfo.name }}</div>
                  <div class="user-card-id-custom">
                    {{ t("app.userId") }}：{{ userInfo.userId }}
                  </div>
                  <div class="user-card-company-custom">
                    {{ userInfo.companyName }}
                  </div>
                </div>
                <div class="user-card-divider"></div>
                <a-button
                  type="primary"
                  status="danger"
                  long
                  class="user-card-logout-btn"
                  @click="handleLogout"
                  >{{ t("app.logout") }}</a-button
                >
              </div>
            </div>
          </div>
        </div>
      </div>
      <div
        :class="{
          'main-layout': true,
          'fp-micro-app-layout': isWujie,
        }"
      >
        <aside :class="['custom-sider', { collapsed: collapsed }]">
          <a-menu
            :selected-keys="[selectedKey]"
            :open-keys="openKeys"
            :style="{ width: '100%', height: '100%' }"
            @menu-item-click="onMenuItemClick"
            @sub-menu-click="subMenuClick"
            show-collapse-button
            @collapse="onCollapse"
            :collapsed="collapsed"
          >
            <a-sub-menu key="sub1">
              <template #icon>
                <ZiyuanIcon
                  :style="{
                    color:
                      selectedKey === 'object-recognition' ||
                      selectedKey === 'inspection-list'
                        ? '#165dff'
                        : '#4E5969',
                  }"
                />
              </template>
              <template #title>
                <a-tooltip
                  :content="t('app.resourceManagement')"
                  position="right"
                >
                  <span class="menu-title-ellipsis">{{
                    t("app.resourceManagement")
                  }}</span>
                </a-tooltip>
              </template>
              <a-menu-item key="object-recognition">
                <a-tooltip
                  :content="t('app.objectRecognition')"
                  position="right"
                >
                  <span class="menu-title-ellipsis">{{
                    t("app.objectRecognition")
                  }}</span>
                </a-tooltip>
              </a-menu-item>
              <a-menu-item key="inspection-list">
                <a-tooltip
                  :content="t('app.inspectionTemplate')"
                  position="right"
                >
                  <span class="menu-title-ellipsis">{{
                    t("app.inspectionTemplate")
                  }}</span>
                </a-tooltip>
              </a-menu-item>
            </a-sub-menu>
            <a-menu-item key="project-list">
              <template #icon>
                <XiangmuIcon
                  :style="{
                    color:
                      selectedKey === 'project-list' ? '#165dff' : '#4E5969',
                  }"
                />
              </template>
              <a-tooltip :content="t('app.projectManagement')" position="right">
                <span class="menu-title-ellipsis">{{
                  t("app.projectManagement")
                }}</span>
              </a-tooltip>
            </a-menu-item>
            <a-sub-menu key="task-manage">
              <template #icon>
                <RenwuIcon
                  :style="{
                    color: [
                      'task-plan-list',
                      'task-list',
                      'execution-record',
                    ].includes(selectedKey)
                      ? '#165dff'
                      : '#4E5969',
                  }"
                />
              </template>
              <template #title>
                <a-tooltip :content="t('app.taskManagement')">
                  <span class="menu-title-ellipsis">{{
                    t("app.taskManagement")
                  }}</span>
                </a-tooltip>
              </template>
              <a-menu-item key="task-plan-list">
                <a-tooltip :content="t('app.taskPlanning')" position="right">
                  <span class="menu-title-ellipsis">{{
                    t("app.taskPlanning")
                  }}</span>
                </a-tooltip>
              </a-menu-item>
              <a-menu-item key="task-list">
                <a-tooltip :content="t('app.taskList')" position="right">
                  <span class="menu-title-ellipsis">{{
                    t("app.taskList")
                  }}</span>
                </a-tooltip>
              </a-menu-item>
              <a-menu-item key="execution-record">
                <a-tooltip :content="t('app.executionRecord')" position="right">
                  <span class="menu-title-ellipsis">{{
                    t("app.executionRecord")
                  }}</span>
                </a-tooltip>
              </a-menu-item>
            </a-sub-menu>
            <div class="custom-sider-divider"></div>
          </a-menu>
        </aside>
        <section class="main-content-area">
          <div class="content-wrapper">
            <a-breadcrumb class="breadcrumb">
              <a-breadcrumb-item
                v-for="item in breadcrumbItems"
                :key="item.path"
                @click="router.push(item.path)"
                :style="{ cursor: 'pointer', float: 'left' }"
              >
                {{ item.title }}
              </a-breadcrumb-item>
            </a-breadcrumb>
            <div class="scroll-content">
              <router-view></router-view>
            </div>
          </div>
        </section>
      </div>
    </a-layout>
  </a-config-provider>
</template>

<style scoped>
.layout-wrapper {
  height: 100vh;
  width: 100vw;
  background: #f7f8fa;
  display: flex;
  flex-direction: column;
}
.fixed-header {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 74px;
  background: var(--color-bg-2, #fff);
  z-index: 1001;
  border: 1px solid #e5e6eb;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
}
.main-layout {
  display: flex;
  flex: 1 1 0;
  height: 100vh;
  margin-top: 74px;
  min-height: 0;
}
.layout-wrapper.fp-layout-wrapper-wujie {
  width: 100% !important;
  height: 100% !important;
  min-height: unset !important;
}
.layout-wrapper.fp-layout-wrapper-wujie .main-layout.fp-micro-app-layout {
  margin-top: 0;
}
.custom-sider {
  width: 220px;
  min-width: 180px;
  max-width: 260px;
  height: 100%;
  background: #fff;
  border-right: 1px solid #e5e6eb;
  overflow-y: auto;
  position: relative;
  z-index: 1000;
  transition: width 0.2s ease;
}
.custom-sider-divider {
  width: 100%;
  height: 1px;
  background: #e5e6eb;
  bottom: 49px;
  position: absolute;
  left: 0;
}
.custom-sider.collapsed {
  width: 48px;
  min-width: 48px;
  max-width: 48px;
}
.main-content-area {
  flex: 1 1 0;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-width: 0;
  background: #f7f8fa;
  position: relative;
  transition: margin-left 0.2s ease;
}
.content-wrapper {
  flex: 1 1 0;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  padding: 0 24px 0 24px;
  box-sizing: border-box;
  background: var(--color-fill-2);
  width: 100%;
}
.breadcrumb {
  padding: 16px 0;
  text-align: left;
  width: 100%;
  background: transparent;
}
.scroll-content {
  flex: 1 1 0;
  overflow: hidden;
  min-height: 0;
}
.logo {
  height: 32px;
  margin: 12px 8px;
  display: flex;
  align-items: center;
  padding: 0 12px;
}

.logo img {
  width: 32px;
  height: 32px;
  margin-right: 8px;
}

.logo span {
  color: var(--color-text-1);
  font-size: 16px;
  font-weight: 500;
}

.header-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  box-sizing: border-box;
  width: 100%;
}

.header-logo-title {
  display: flex;
  align-items: center;
}

.header-logo {
  width: 32px;
  height: 32px;
  margin-right: 8px;
}

.header-title {
  color: var(--color-text-1);
  font-size: 16px;
  font-weight: 500;
}

.header-actions {
  display: flex;
  align-items: center;
}

.header-action-btn {
  font-size: 20px;
  margin: 0 10px;
  padding: 6px 8px;
  background: transparent;
  border: none;
  border-radius: 8px;
  transition: background 0.2s;
}
.header-action-btn:hover {
  background: #f5f7fa;
}

.global-loading {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #165dff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.user-card-pop {
  position: absolute;
  top: 60px;
  right: 0;
  z-index: 999;
}
.user-card-custom {
  width: 232px;
  height: 321px;
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  padding: 16px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  box-sizing: border-box;
  line-height: normal !important;
}
.user-card-avatar-row {
  width: 100%;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  margin-bottom: 12px;
}
.user-card-avatar-img {
  border-radius: 50%;
  border: none;
  width: 56px !important;
  height: 56px !important;
}
.user-card-info-row {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  margin-bottom: 32px;
}
.user-card-name-custom {
  font-size: 18px;
  font-weight: 700;
  color: #222;
  margin-bottom: 12px;
  text-align: left;
}
.user-card-id-custom {
  color: #888;
  font-size: 12px;
  margin-bottom: 8px;
  text-align: left;
}
.user-card-company-custom {
  color: #888;
  font-size: 12px;
  text-align: left;
}
.user-card-divider {
  width: 100%;
  height: 1px;
  background: #ededed;
  margin: 32px 0 32px 0;
}
.user-card-logout-btn {
  width: 100%;
  height: 36px;
  font-size: 14px;
  font-weight: 500;
  background: #ff4d4f;
  border-radius: 10px;
  border: none;
  margin-bottom: 0;
  color: #fff;
  letter-spacing: 2px;
}
.user-card-logout-btn:deep(.arco-btn-primary) {
  background: #ff4d4f;
  border: none;
  color: #fff;
}
.quick-entry-dropdown-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  column-gap: 0;
  width: 245px;
  background: #fff;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.1);
  box-sizing: border-box;

  border-radius: 6px;
  margin: 0;
  overflow-y: overlay;
  padding: 10px 10px 5px;
  scrollbar-width: thin;
}
.quick-entry-item-grid {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  transition: background 0.2s;
  cursor: pointer;
  height: 100px;
}
.quick-entry-item-grid:hover {
  background: #f5f7fa;
}
.quick-entry-icon-grid {
  width: 40px;
  height: 40px;
  margin-bottom: 12px;
  border-radius: 12px;
  background: #f5f7fa;
  object-fit: contain;
}
.quick-entry-label-grid {
  display: inline-block;
  font-size: 14px;
  height: 22px;
  color: #222 !important;
  line-height: 22px;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ar-modal-mask {
  position: fixed;
  z-index: 2000;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
}
.ar-modal-box {
  background: #fff;
  border-radius: 16px;
  min-width: 400px;
  min-height: 320px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.1);
  position: relative;
  padding: 40px 32px 32px 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
}
.ar-modal-close {
  position: absolute;
  right: 24px;
  top: 24px;
  background: #f6f8fc;
  border: none;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  line-height: 28px;
  font-size: 20px;
  color: #b0b8c9;
  cursor: pointer;
  margin: 0;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  font-weight: bold;
  transition: background 0.2s;
}
.ar-modal-close:hover {
  background: #e5e6eb;
  color: #888;
}
.ar-modal-title {
  font-size: 20px;
  font-weight: 500;
  color: #222;
  margin-bottom: 32px;
  text-align: center;
}
.ar-modal-center {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.ar-modal-qrcode-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  border: 1.5px solid #e5e6eb;
  border-radius: 14px;
  background: #fff;
  padding: 8px;
}
.ar-modal-qrcode-img {
  width: 200px;
  height: 200px;
  display: block;
}
.ar-modal-username {
  margin-top: 8px;
  font-size: 16px;
  color: #333;
  text-align: center;
}
.ar-modal-tip {
  margin-top: 32px;
  font-size: 16px;
  color: #222;
  text-align: center;
}
.menu-title-ellipsis {
  display: inline-block;
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: bottom;
}
</style>
