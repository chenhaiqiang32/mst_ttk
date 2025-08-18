import axios from "axios";
import { Message } from "@arco-design/web-vue";
import { useLoadingStore } from "../stores/loading";
import { refreshToken } from "@/api/auth";
import router from "@/router";
import { isWujie } from "@/utils/wujie/index";

// Create axios instance
const service = axios.create({
  baseURL: import.meta.env.PROD
    ? window.config.originApiUrl // Production environment
    : window.config.localApiUrl, // Development environment
  timeout: 15000, // Request timeout
  headers: {
    "Content-Type": "application/json",
  },
});

let loadingCount = 0;
const loadingStore = useLoadingStore();

const closeLoading = () => {
  loadingCount = Math.max(0, loadingCount - 1);
  if (loadingCount === 0) {
    setTimeout(() => {
      loadingStore.setLoading(false);
    }, 0);
  }
};

// Request interceptor
service.interceptors.request.use(
  (config) => {
    // Increment loading count
    loadingCount++;
    setTimeout(() => {
      loadingStore.setLoading(true);
    }, 0);
    // You can add auth token here if needed
    const token = localStorage.getItem("token");
    if (token) {
      config.headers["User-Client"] = `3`;
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    closeLoading();
    console.error("Request error:", error);
    return Promise.reject(error);
  }
);

// Response interceptor
service.interceptors.response.use(
  (response) => {
    closeLoading();

    const res = response.data;
    // You can customize this based on your API response structure
    if (res.code && res.code !== 200) {
      if (res.code === 401 || res.code === 20401 || res.code === 20408) {
        if (!isWujie()) {
          // request401(res);
          localStorage.removeItem("token");
          localStorage.removeItem("refreshToken");
          router.push("/login");
        }
      } else {
        Message.error(res.message || "Error");
        return Promise.reject(new Error(res.message || "Error"));
      }
    }
    return res;
  },
  async (error) => {
    closeLoading();

    if (error.response && error.response.status === 401) {
      if (isWujie()) {
        window?.$wujie?.bus?.$emit("REPEAT_LOGIN", {
          name: "login",
        });
      } else {
        // request401(error);
        Message.error(error.message || "Request failed");
        localStorage.removeItem("token");
        localStorage.removeItem("refreshToken");
        router.push("/login");
      }
    }

    console.error("Response error:", error);
    return Promise.reject(error);
  }
);

const request401 = async (error) => {
  const refresh_token = localStorage.getItem("refreshToken");
  if (!refresh_token) {
    Message.error("登录已过期，请重新登录");
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    router.push("/login");
    return Promise.reject(error);
  }

  try {
    const response = await refreshToken(refresh_token);
    if (!response.data) {
      Message.error("登录已过期，请重新登录");
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      router.push("/login");
      return Promise.reject(error);
    }
    localStorage.setItem("token", response.data.token);
    localStorage.setItem("refreshToken", response.data.refreshToken);

    // 重试之前失败的请求
    error.config.headers["User-Client"] = `3`;
    error.config.headers["Authorization"] = `Bearer ${response.data.token}`;
    return service(error.config);
  } catch (refreshError) {
    Message.error("登录已过期，请重新登录");
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    router.push("/login");
    return Promise.reject(refreshError);
  }
};

export default service;
