<template>
  <div class="inspection-template-container">
    <!-- 主体内容 -->
    <div class="template-body">
      <div class="header">
        <a-divider />
        <div class="title">新建模版</div>
        <a-divider />
      </div>

      <!-- 模板基本信息 -->
      <div class="form-section">
        <div class="form-item">
          <div class="label">*模型名称</div>
          <a-input placeholder="消防行业巡检" />
        </div>

        <div class="form-item">
          <div class="label">物体识别模型</div>
          <a-select placeholder="请选择物体识别模型">
            <a-option>消防器材分析模型</a-option>
            <a-option>农业分析模型</a-option>
            <a-option>工业模型</a-option>
          </a-select>
        </div>

        <div class="form-item">
          <div class="label">模型描述</div>
          <a-textarea placeholder="该模板适用于全部消防器材巡检" />
          <div class="ai-tag">
            <a-tag color="blue">AI分析</a-tag>
          </div>
        </div>
      </div>

      <!-- 巡检项配置 -->
      <div class="config-section">
        <div class="section-title">巡检项配置</div>
        <div class="hot-tags">
          <a-tag>烟感</a-tag>
          <a-tag>烟感报警器</a-tag>
          <a-button type="outline" class="add-tag-btn">添加标签</a-button>
        </div>

        <div class="search-box">
          <a-input-search placeholder="搜索" />
        </div>

        <div class="inspection-items">
          <div class="item-header">
            <div class="header-col">巡检项</div>
            <div class="header-col">标准值</div>
            <div class="header-col">异常处理建议</div>
            <div class="header-col">操作</div>
          </div>

          <div class="item-row">
            <div class="item-col">烟感报警器</div>
            <div class="item-col">外观无异常</div>
            <div class="item-col">即时更换，并测试无误</div>
            <div class="item-col actions">
              <a-link>编辑</a-link>
              <a-link type="danger">删除</a-link>
            </div>
          </div>
        </div>

        <a-button type="primary" class="add-item-btn">添加巡检项</a-button>
      </div>

      <!-- 报告格式设置 -->
      <div class="report-section">
        <div class="section-title">报告格式设置</div>
        <div class="report-options">
          <div class="option-item">
            <div class="option-label">巡检表</div>
            <a-switch />
            <div class="option-desc">
              展示巡检过程中的详细表格，记录每项检查任务和相关数据，便于查看和分析每次巡检的执行情况与结果。
            </div>
          </div>

          <div class="option-item">
            <div class="option-label">总结报告</div>
            <a-switch />
            <div class="option-desc">
              生成巡检完成后的汇总报告，系统自动整理和分析巡检数据，为用户提供直观的报告文档，便于汇报和决策。
            </div>
          </div>

          <div class="option-item">
            <div class="option-label">瞬时记录</div>
            <a-switch />
            <div class="option-desc">
              实时记录巡检过程中的重要事件或异常情况，支持快速备注，确保关键信息不遗漏，提升现场处理效率。
            </div>
          </div>

          <div class="option-item">
            <div class="option-label">全局录像</div>
            <a-switch />
            <div class="option-desc">
              实时录制巡检过程中的全程视频，帮助用户回顾现场操作，提供详细的音视频记录以备后续分析和审核。
            </div>
          </div>

          <div class="option-item">
            <div class="option-label">图片水印</div>
            <a-switch />
            <div class="option-desc">
              为巡检图片添加时间、地点、人员等水印信息，确保图片的真实性和数据的可追溯性，增强巡检结果的有效性和安全性。
            </div>
          </div>
        </div>

        <div class="watermark-settings">
          <div class="setting-item">
            <div class="setting-label">水印文字</div>
            <a-input placeholder="请输入水印文字" />
          </div>

          <div class="setting-item">
            <div class="setting-label">信息位置</div>
            <div class="info-options">
              <a-checkbox>执行人</a-checkbox>
              <a-checkbox>日期时间</a-checkbox>
              <a-checkbox>位置信息</a-checkbox>
              <a-checkbox>经纬度</a-checkbox>
            </div>
          </div>

          <div class="setting-item">
            <div class="setting-label">不透明度</div>
            <div class="opacity-slider">
              <a-slider :default-value="42" />
              <span class="opacity-value">42%</span>
            </div>
          </div>

          <div class="watermark-preview">
            <div class="preview-label">水印预览</div>
            <div class="preview-image">
              <div class="watermark-text">水印文字</div>
              <div class="watermark-info">
                <div>执行人：孙亮</div>
                <div>日期：2025-04-24 11:36:23</div>
                <div>地址：南京市栖霞区五棵松128号</div>
                <div>经纬度：31.8599°N，117.2842°E</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 底部操作按钮 -->
      <div class="footer-actions">
        <a-button type="primary">保存</a-button>
        <a-button type="outline">保存为草稿</a-button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "InspectionTemplate",
  data() {
    return {
      // 表单数据
      form: {
        modelName: "",
        recognitionModel: "",
        modelDescription: "",
      },
      // 巡检项数据
      inspectionItems: [
        {
          id: 1,
          name: "烟感报警器",
          standard: "外观无异常",
          suggestion: "即时更换，并测试无误",
        },
      ],
      // 报告设置
      reportSettings: {
        inspectionTable: true,
        summaryReport: true,
        instantRecord: false,
        globalVideo: false,
        imageWatermark: false,
      },
      // 水印设置
      watermarkSettings: {
        text: "",
        includeExecutor: true,
        includeDateTime: true,
        includeLocation: false,
        includeCoordinates: false,
        opacity: 42,
      },
    };
  },
  methods: {
    // 添加巡检项
    addInspectionItem() {
      // 实现添加逻辑
    },
    // 删除巡检项
    deleteItem(id) {
      // 实现删除逻辑
    },
    // 保存模板
    saveTemplate() {
      // 实现保存逻辑
    },
    // 保存为草稿
    saveAsDraft() {
      // 实现草稿保存逻辑
    },
  },
};
</script>

<style scoped>
.inspection-template-container {
  padding: 20px;
}

.template-body {
  background: #ffffff;
  border-radius: 4px;
  padding: 20px;
}

.header {
  margin-bottom: 20px;
}

.header .title {
  font-size: 16px;
  font-weight: 500;
  color: #1d2129;
  margin: 10px 0;
}

.form-section {
  margin-bottom: 30px;
}

.form-item {
  margin-bottom: 20px;
}

.form-item .label {
  font-size: 14px;
  color: #31373d;
  margin-bottom: 8px;
}

.ai-tag {
  margin-top: 10px;
}

.config-section,
.report-section {
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e5e6eb;
}

.section-title {
  font-size: 16px;
  font-weight: 500;
  color: #31373d;
  margin-bottom: 16px;
}

.hot-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
}

.search-box {
  margin-bottom: 20px;
  width: 232px;
}

.inspection-items {
  margin-bottom: 20px;
}

.item-header,
.item-row {
  display: flex;
  border-bottom: 1px solid #e5e6eb;
  padding: 12px 0;
}

.header-col,
.item-col {
  flex: 1;
  font-size: 14px;
  color: #000000;
}

.actions {
  display: flex;
  gap: 10px;
}

.add-item-btn {
  margin-top: 20px;
}

.report-options {
  margin-bottom: 30px;
}

.option-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 16px;
}

.option-label {
  font-size: 14px;
  font-weight: 500;
  color: #31373d;
  width: 80px;
  margin-right: 20px;
}

.option-desc {
  flex: 1;
  font-size: 12px;
  color: #000000;
}

.watermark-settings {
  margin-top: 30px;
}

.setting-item {
  margin-bottom: 20px;
}

.setting-label {
  font-size: 14px;
  color: #31373d;
  margin-bottom: 8px;
}

.info-options {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.opacity-slider {
  display: flex;
  align-items: center;
  gap: 10px;
}

.opacity-value {
  font-size: 14px;
  color: #777777;
}

.watermark-preview {
  margin-top: 30px;
}

.preview-label {
  font-size: 14px;
  color: #000000;
  margin-bottom: 12px;
}

.preview-image {
  position: relative;
  width: 100%;
  height: 200px;
  background: #f2f3f5;
  border-radius: 4px;
  overflow: hidden;
}

.watermark-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 48px;
  color: rgba(255, 255, 255, 0.83);
  opacity: 0.42;
}

.watermark-info {
  position: absolute;
  bottom: 10px;
  left: 10px;
  font-size: 12px;
  color: #ffffff;
  background: rgba(0, 0, 0, 0.7);
  padding: 5px 10px;
  border-radius: 2px;
}

.footer-actions {
  display: flex;
  gap: 12px;
  margin-top: 30px;
}
</style>
