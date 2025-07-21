# 巡检任务后台管理系统

## 项目简介

这是一个基于 Vue 3 + Arco Design 的巡检任务后台管理系统，提供完整的任务管理、模板管理、执行记录等功能。

## 技术栈

- **前端框架**: Vue 3
- **UI 组件库**: Arco Design Vue
- **构建工具**: Vite
- **路由管理**: Vue Router
- **状态管理**: Pinia
- **HTTP 客户端**: Axios

## 功能特性

- 项目管理
- 巡检模板管理
- 任务规划与执行
- 执行记录查看
- 视频播放与进度跟踪
- 多语言支持
- 响应式设计

## 滚动条兼容性

本项目实现了跨浏览器内核的滚动条样式兼容性，支持以下浏览器：

### 支持的浏览器内核

1. **Webkit 内核**

   - Chrome (推荐)
   - Safari
   - Edge (新版)
   - Opera

2. **Gecko 内核**

   - Firefox

3. **Trident 内核**
   - IE (部分支持)

### 滚动条样式特性

- **宽度**: 4px
- **轨道颜色**: #f7f8fa
- **滑块颜色**: #e5e6eb
- **悬停颜色**: #c9cdd4
- **圆角**: 2px

### 实现方式

#### 1. 全局样式 (`src/style.css`)

```css
/* Firefox 浏览器滚动条样式 */
* {
  scrollbar-width: thin;
  scrollbar-color: #e5e6eb #f7f8fa;
}

/* Webkit 内核浏览器滚动条样式 */
::-webkit-scrollbar {
  width: 4px;
  height: 4px;
}

::-webkit-scrollbar-track {
  background: #f7f8fa;
  border-radius: 2px;
}

::-webkit-scrollbar-thumb {
  background: #e5e6eb;
  border-radius: 2px;
}

::-webkit-scrollbar-thumb:hover {
  background: #c9cdd4;
}
```

#### 2. 特定容器样式

对于特定的滚动容器，使用以下类名：

- `.scroll-container` - 基础滚动容器
- `.scroll-content` - 内容滚动区域
- `.common-list-table-scroll` - 列表表格滚动

#### 3. Arco Design 组件样式

针对 Arco Design 组件的滚动条样式：

```css
:deep(.arco-scrollbar) {
  scrollbar-width: thin;
  scrollbar-color: #e5e6eb #f7f8fa;
}

:deep(.arco-table-body-wrapper) {
  scrollbar-width: thin;
  scrollbar-color: #e5e6eb #f7f8fa;
}
```

### 测试页面

访问首页 (`/`) 可以查看滚动条兼容性测试页面，包含：

1. 基础滚动容器测试
2. 表格滚动测试
3. 浏览器兼容性说明

## 安装与运行

### 环境要求

- Node.js >= 16.0.0
- npm >= 8.0.0

### 安装依赖

```bash
npm install
```

### 开发环境运行

```bash
npm run dev
```

### 生产环境构建

```bash
npm run build
```

### 预览构建结果

```bash
npm run preview
```

## 项目结构

```
src/
├── api/              # API 接口
├── assets/           # 静态资源
├── components/       # 公共组件
├── i18n/            # 国际化
├── router/          # 路由配置
├── stores/          # 状态管理
├── utils/           # 工具函数
├── views/           # 页面组件
├── App.vue          # 根组件
├── main.js          # 入口文件
└── style.css        # 全局样式
```

## 浏览器兼容性

### 完全支持

- Chrome >= 88
- Firefox >= 78
- Safari >= 14
- Edge >= 88

### 部分支持

- IE >= 11 (部分功能可能受限)

### 滚动条样式兼容性

- ✅ Chrome/Safari/Edge (Webkit 内核)
- ✅ Firefox (Gecko 内核)
- ⚠️ IE (Trident 内核，部分支持)

## 开发指南

### 代码规范

- 使用 ESLint 进行代码检查
- 使用 Prettier 进行代码格式化
- 遵循 Vue 3 Composition API 最佳实践

### 组件开发

- 使用 `<script setup>` 语法
- 组件命名采用 PascalCase
- 文件命名采用 PascalCase.vue

### 样式开发

- 使用 scoped 样式
- 遵循 BEM 命名规范
- 优先使用 CSS 变量

## 部署说明

### 构建配置

项目使用 Vite 进行构建，配置文件为 `vite.config.js`。

### 环境变量

创建 `.env` 文件配置环境变量：

```env
VITE_API_BASE_URL=your_api_base_url
VITE_APP_TITLE=巡检任务后台管理系统
```

### 部署步骤

1. 执行构建命令：`npm run build`
2. 将 `dist` 目录部署到 Web 服务器
3. 配置服务器支持 SPA 路由

## 贡献指南

1. Fork 项目
2. 创建功能分支
3. 提交更改
4. 推送到分支
5. 创建 Pull Request

## 许可证

MIT License

## 联系方式

如有问题或建议，请通过以下方式联系：

- 邮箱: [your-email@example.com]
- 项目地址: [repository-url]
