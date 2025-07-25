import { createRouter, createWebHashHistory } from "vue-router";
import {isWujie} from "@/utils/wujie/index.js";

const routes = [
  {
    path: "/login",
    name: "Login",
    component: () => import("../views/Login.vue"),
  },
  {
    path: "/",
    redirect: "/object-recognition",
  },
  {
    path: "/inspection-list",
    name: "InspectionList",
    component: () => import("../views/InspectionList.vue"),
  },
  {
    path: "/inspection-template",
    name: "InspectionTemplate",
    component: () => import("../views/InspectionTemplate.vue"),
  },
  {
    path: "/object-recognition",
    name: "ObjectRecognitionList",
    component: () => import("../views/ObjectRecognitionList.vue"),
  },
  {
    path: "/object-recognition/upload",
    name: "ObjectRecognitionUpload",
    component: () => import("../views/ObjectRecognitionUpload.vue"),
  },
  {
    path: "/inspection-list/create",
    name: "InspectionListCreate",
    component: () => import("../views/InspectionListCreate.vue"),
  },
  {
    path: "/project-list/create",
    name: "ProjectCreate",
    component: () => import("../views/ProjectCreate.vue"),
  },
  {
    path: "/project-list",
    name: "ProjectList",
    component: () => import("../views/ProjectList.vue"),
  },
  {
    path: "/task-plan-list",
    name: "TaskPlanList",
    component: () => import("../views/TaskPlanList.vue"),
  },
  {
    path: "/task-view",
    name: "TaskView",
    component: () => import("../views/TaskView.vue"),
  },
  {
    path: "/task-create",
    name: "TaskCreate",
    component: () => import("../views/TaskCreate.vue"),
  },
  {
    path: "/task-detail",
    name: "TaskDetail",
    component: () => import("../views/TaskDetail.vue"),
  },
  {
    path: "/task-list",
    name: "TaskList",
    component: () => import("../views/TaskList.vue"),
  },
  {
    path: "/execution-record",
    name: "ExecutionRecord",
    component: () => import("../views/ExecutionRecord.vue"),
  },
  {
    path: "/view-video",
    name: "ViewVideo",
    component: () => import("../views/ViewVideo.vue"),
  },
  {
    path: "/video-detail",
    name: "VideoDetail",
    component: () => import("../views/VideoDetail.vue"),
  },
  {
    path: "/agreement",
    name: "Agreement",
    component: () => import("../views/Agreement.vue"),
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

// 添加路由守卫
router.beforeEach((to, from, next) => {
  // 获取token
  const token = localStorage.getItem("token");
  // todo通用字路由监听通知父应用
  if (isWujie()) {
    window?.$wujie?.bus?.$emit('ROUTE_CHANGE', {
      routeInfo: to,
      appId: window.__WUJIE.id
    })
  }
  // 如果访问登录页面或用户协议页面
  if (to.path === "/login" || to.path === "/agreement") {
    // 如果已登录且访问登录页，重定向到首页
    if (token && to.path === "/login") {
      next("/");
    } else {
      next();
    }
  } else {
    // 如果未登录，重定向到登录页
    if (!token) {
      next("/login");
    } else {
      next();
    }
  }
});

export default router;
