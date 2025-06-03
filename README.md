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
