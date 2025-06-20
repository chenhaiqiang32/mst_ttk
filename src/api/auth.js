import request from "@/utils/request";

export function login(data) {
  return request({
    url: "/user/login",
    method: "post",
    data,
  });
}

export function logout() {
  return request({
    url: "/auth/logout",
    method: "post",
  });
}

export function refreshToken(refresh_token) {
  return request({
    url: "/user/refreshToken",
    method: "post",
    data: { refresh_token },
  });
}

export function getUserInfo() {
  return request({
    url: "/user/info",
    method: "get",
  });
}

export function loginOut() {
  return request({
    url: "/user/loginOut",
    method: "put",
  });
}

export function getCosToken() {
  return request({
    url: "/file/upload/credential",
    method: "get",
  });
}

export function llmRecognitionModelRequest({ name, type }) {
  // 上传模型模型描述
  return request({
    url: "/llm/auto_description/" + type,
    method: "post",
    data: { name },
  });
}

export function saveRecognitionModel(data) {
  return request({
    url: "/item/modify",
    method: "post",
    data,
  });
}

export function getList(data) {
  return request({
    url: "/list/get",
    method: "post",
    data,
  });
}

export function deleteItem(data) {
  return request({
    url: "/item/modify",
    method: "post",
    data,
  });
}

export function getModelList() {
  return request({
    url: "/list/get_models",
    method: "post",
  });
}

export function getTemplates() {
  return request({
    url: "/list/get_templates",
    method: "post",
  });
}

export function getItemDetail(data) {
  return request({
    url: "/item/get",
    method: "post",
    data,
  });
}

export function getVideoList(data) {
  return request({
    url: "/list/get_videos",
    method: "post",
    data,
  });
}

export function getVideoDetails(data) {
  return request({
    url: "/report/video/get_details",
    method: "post",
    data,
  });
}

export function getExecutorList(data) {
  //执行人的列表
  return request({
    url: "/list/get_task_executors",
    method: "post",
    data,
  });
}

export function getProjectManagers() {
  return request({
    url: "/list/get_project_managers",
    method: "post",
  });
}

export function getQuickEntryList() {
  return request({
    url: "/quick/list",
    method: "get",
  });
}

export function getARLoginQRCode() {
  return request({
    url: "/user/ucenter/qrCode/glass",
    method: "post",
    data: {
      command: 0,
    },
  });
}

export function duplicateTemplate(data) {
  return request({
    url: "/item/duplicate_template",
    method: "post",
    data,
  });
}

export function projectPause(data) {
  return request({
    url: "/item/project_pause",
    method: "post",
    data,
  });
}

export function projectStart(data) {
  return request({
    url: "/item/project_start",
    method: "post",
    data,
  });
}

export function taskPause(data) {
  return request({
    url: "/item/task_pause",
    method: "post",
    data,
  });
}

export function taskStart(data) {
  return request({
    url: "/item/task_start",
    method: "post",
    data,
  });
}

export function taskExecutePause(data) {
  return request({
    url: "/item/task_execute_pause",
    method: "post",
    data,
  });
}

export function taskExecuteStart(data) {
  return request({
    url: "/item/task_execute_start",
    method: "post",
    data,
  });
}

export function getProjectList() {
  return request({
    url: "/list/get_projects",
    method: "post",
  });
}

export function retryGenerateReport(data) {
  return request({
    url: "/report/report_generate",
    method: "post",
    data,
  });
}

export function retryVideoParse(data) {
  return request({
    url: "/report/video/parse",
    method: "post",
    data,
  });
}

export function getAgreement() {
  return request({
    url: "/brand/info/localhost",
    method: "get",
    headers: {
      Authorization: "", // 不添加token
    },
  });
}

export function getExecuteTaskDetails(data) {
  return request({
    url: "/glass/get_execute_task_details",
    method: "post",
    data,
  });
}
