import { ref, onUnmounted, watch } from "vue";

export function useVideoProgressSocket(
  id,
  shouldConnect,
  type = "video",
  onClose
) {
  const progress = ref(0);
  const status = ref("processing");
  let ws = null;

  function connect() {
    if (ws) {
      ws.close();
      ws = null;
    }
    if (!id || !shouldConnect.value) return;
    console.log("我建立了websocket订阅,id是" + id, shouldConnect.value);
    const socketUrl =
      process.env.NODE_ENV === "development"
        ? window.config.localSocketUrl
        : window.config.originSocketUrl;

    const wsPath =
      type === "video"
        ? `${socketUrl}/ws/video_parse_progress/${id}`
        : `${socketUrl}/ws/report_generate_progress/${id}`;

    ws = new WebSocket(wsPath);
    ws.onopen = () => {
      console.log("websocket打开了");
      // Optionally notify open
    };
    ws.onmessage = (event) => {
      console.log("websocket收到了消息");
      try {
        const data = JSON.parse(event.data);
        if (typeof data.progress === "number") {
          progress.value = data.progress;
        }
        if (data.status) {
          status.value = data.status;
        }
        if (onUpdate)
          onUpdate({
            progress: progress.value,
            status: status.value,
            raw: data,
          });
      } catch (e) {
        // Ignore parse errors
      }
    };
    ws.onerror = () => {
      console.log("websocket错误了");
      // Optionally handle error
    };
    ws.onclose = () => {
      console.log("websocket关闭了");
      // Call onClose callback if provided
      if (onClose) {
        onClose();
      }
    };
  }

  function retry() {
    connect();
  }

  onUnmounted(() => {
    if (ws) ws.close();
  });

  // 监听 shouldConnect 响应式对象
  watch(shouldConnect, (val) => {
    if (val) connect();
  });

  // 初始连接
  connect();

  return {
    progress,
    status,
    retry,
  };
}
