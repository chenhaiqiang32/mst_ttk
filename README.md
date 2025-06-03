# 巡检任务管理系统

基于 Vue 3 + Vite 开发的巡检任务管理系统，提供完整的巡检任务管理、执行和监控功能。

## 技术栈

- Vue 3
- Vite
- Ant Design Vue
- Vue Router

## 主要功能

### 1. 用户认证

- 登录认证
- 权限管理

### 2. 任务管理

- 巡检项目管理
- 任务计划管理
- 任务执行记录
- 视频片段查看

### 3. 模型管理

- 识别模型管理
- 巡检模板管理

### 4. 列表功能

系统包含以下主要列表页面：

- 识别模型列表 (ObjectRecognitionList)
- 巡检模板列表 (InspectionList)
- 项目列表 (ProjectList)
- 任务计划列表 (TaskPlanList)
- 任务视图 (TaskView)
- 任务列表 (TaskList)

### 5. 通用功能

- 分页查询
- 条件筛选
- 数据删除
- 状态管理

## 接口说明

系统采用统一的接口规范：

- 列表查询接口：`/list/get`
- 删除操作接口：`saveRecognitionModel`

## 开发指南

1. 安装依赖

```bash
npm install
```

2. 启动开发服务器

```bash
npm run dev
```

3. 构建生产版本

```bash
npm run build
```

## 项目结构

- `src/components/` - 公共组件
- `src/views/` - 页面组件
- `src/router/` - 路由配置
- `src/api/` - API 接口
- `src/utils/` - 工具函数

## 注意事项

1. 所有列表页面共用 `/list/get` 接口
2. 列表页面支持分页、搜索、筛选等功能
3. 删除操作后会自动刷新列表数据
4. 视频查看功能支持按日期和名称搜索

# Vue 3 + Vite

This template should help get you started developing with Vue 3 in Vite. The template uses Vue 3 `<script setup>` SFCs, check out the [script setup docs](https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup) to learn more.

Learn more about IDE Support for Vue in the [Vue Docs Scaling up Guide](https://vuejs.org/guide/scaling-up/tooling.html#ide-support).

列表页面生成
1 参照 ProjectList.vue 生成一个查看视频的 vue 页面，结合上传的图片，进行调整，要求结合现有的 UI 框架。
2 从上传的图片可以看到顶部有文字"视频片段 共 5 个视频" 下面有 搜索视频名称 选择日期（使用选择年月日的日期控件） 检索条件
7 列表中有 文件 上传时间 AI 处理状态 操作 等 列表项
3 更新 router/index.js 下的路由
5 更新 APP.vue 下的面包屑 任务管理/执行记录/查看视频
6 需要严格按照上传的图片进行样式还原
7 点击 ExecutionRecord.vue 88 行的查看视频按钮会跳转进入 查看视频的 vue 页面

登录功能逻辑：1 Login.vue 代码 86 行到 111 行 如果

列表页面接口处理逻辑
1 六个列表页面 共用 /list/get 接口 请求方式 post 需要创建 列表请求接口
2 请求参数如下
{
"list": "recognition_model",
"page_number": 3, // 展示的页码
"item_amount_per_page": 10, // 展示页每页的展示量
"filter_name": "YOLOv11",
"filter_status": "",
"filter_project_name": "",
"filter_date_keyword": "",
"filter_task_executor": ""
}
@ObjectRecognitionList.vue 页面 list 参数为 recognition_model
@InspectionList.vue 页面 list 参数为 inspection_template
@ProjectList.vue 页面 list 参数为 inspection_project
@TaskPlanList.vue 页面 list 参数为 inspection_task_plan
@TaskView.vue 页面 list 参数为 inspection_task_item
@TaskList.vue 页面 list 参数为 task_execute_result
3 page_number 展示页的页码
4 切换页码 切换每页显示数量，需要要重新调用列表接口更新数据
5 filter_name 对应的是 CommonList.vue 中 a-input-search 中的参数 当内容发生变化时 @search="onSearch" 重新更新列表显示数据 直接在 CommonList 中统一处理

6 filter_status 对应的是 CommonList.vue 中 <slot name="filters"></slot>插槽中的下拉选项 v-model="filterType" 迁移到 commonList 中统一维护 当下拉数据发生变化时 调用 @change="onFilterChange" 重新请求列表接口数据 直接在 CommonList 中统一处理

7 筛选条件外部只传入筛选项，双向绑定和方法在 CommonList.vue 中 处理

8 列表请求接口统一在 CommonList.vue 中请求管理

9 列表触发 onDelete 删除后，重新请求接口加载列表数据 CommonList.vue 中统一处理

10 "filter_project_name": "" "filter_date_keyword": "", "filter_task_executor": "" 字段对应一致

11 CommonList.vue 中 点击删除按钮 调用 auth.js 中 的 saveRecognitionModel 方法 传参格式如下
{
"list": "recognition_model",
"method": "delete",
"detail": {
"recognition_model": {
"id": "d262d8ba-d9bc-42c3-a723-a2354ee7c329",
}
}
}
@ObjectRecognitionList.vue 页面 list 参数为 recognition_model
@InspectionList.vue 页面 list 参数为 inspection_template
@ProjectList.vue 页面 list 参数为 inspection_project
@TaskPlanList.vue 页面 list 参数为 inspection_task_plan
@TaskView.vue 页面 list 参数为 inspection_task_item
@TaskList.vue 页面 list 参数为 task_execute_result

删除成功后调用请求列表的接口重新加载列表数据
