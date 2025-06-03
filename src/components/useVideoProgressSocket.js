import { ref, onUnmounted, watch } from "vue";

export function useVideoProgressSocket(
  id,
  shouldConnect = true,
  type = "video"
) {
  const progress = ref(0);
  const status = ref("processing");
  let ws = null;

  function connect() {
    if (ws) {
      ws.close();
      ws = null;
    }
    if (!id || !shouldConnect) return;

    const wsPath =
      type === "video"
        ? `ws://192.168.1.43:7775/ws/video_parse_progress/${id}`
        : `ws://192.168.1.43:7775/ws/report_generate_progress/${id}`;

    ws = new WebSocket(wsPath);
    ws.onopen = () => {
      // Optionally notify open
    };
    ws.onmessage = (event) => {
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
      // Optionally handle error
    };
    ws.onclose = () => {
      // Optionally handle close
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
