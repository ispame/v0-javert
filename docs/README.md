# Javert 股票分析工具 - 项目文档

## 📚 文档导航

欢迎查阅 Javert 股票分析工具的项目文档。

### 核心文档

- **[API接口文档](./API.md)** - 完整的后端API接口规范
  - OCR图片识别接口
  - 股票数据查询接口
  - 估值分析接口
  - 新闻与事件追踪接口
  - 风险预测接口
  - 推荐的数据源和开发建议

- **[功能路线图](./ROADMAP.md)** - 产品开发计划和优先级
  - 已完成功能清单
  - 待实现功能规划
  - 开发里程碑
  - 资源需求评估

---

## 🎯 项目概述

**Javert** 是一个智能股票分析工具，支持多种数据导入方式，提供专业的估值分析、新闻追踪和风险预测功能。

### 核心特性

**V1 功能**:
- 多种数据导入方式（文件上传、手动输入、图片识别）
- 智能解析股票名称和代码
- 支持A股和港股市场
- JSON格式数据导出

**V2 功能**:
- 估值分析与风险评估
- 未来30天事件追踪
- 最近3天新闻摘要
- 异动风险预测

---

## 🚀 快速开始

### 环境要求

- Node.js 18+
- npm 或 pnpm
- Next.js 16.0.0

### 安装依赖

\`\`\`bash
npm install
\`\`\`

### 开发模式

\`\`\`bash
npm run dev
\`\`\`

访问 `http://localhost:3000` 查看应用。

### 构建生产版本

\`\`\`bash
npm run build
npm start
\`\`\`

---

## 🏗️ 项目结构

\`\`\`
javert/
├── app/                    # Next.js App Router
│   ├── page.tsx           # 主页面
│   ├── layout.tsx         # 布局文件
│   └── globals.css        # 全局样式
├── components/            # React组件
│   ├── ui/               # shadcn/ui基础组件
│   ├── file-uploader.tsx  # 文件上传组件
│   ├── manual-input.tsx   # 手动输入组件
│   ├── image-uploader.tsx # 图片上传组件
│   ├── stock-result-table.tsx # 股票列表表格
│   └── stock-analysis-panel.tsx # 分析面板
├── lib/                   # 工具函数
│   ├── types.ts          # TypeScript类型定义
│   ├── stock-parser.ts   # 股票数据解析
│   ├── stock-analysis.ts # 分析逻辑（模拟）
│   └── utils.ts          # 通用工具
├── docs/                  # 项目文档
│   ├── README.md         # 文档导航（本文件）
│   ├── API.md            # API接口文档
│   └── ROADMAP.md        # 功能路线图
└── public/               # 静态资源
\`\`\`

---

## 🔌 技术栈

### 前端框架
- **Next.js 16** - React框架
- **React 19.2** - UI库
- **TypeScript** - 类型安全

### UI组件库
- **shadcn/ui** - 基础组件
- **Radix UI** - 无障碍组件
- **Lucide React** - 图标库
- **Tailwind CSS v4** - 样式框架

### 数据管理
- **SWR** - 数据获取和缓存（可选）
- **React Hook Form** - 表单管理（已安装）
- **Zod** - 数据验证（已安装）

---

## 📊 数据流程

### 当前状态（模拟数据）

\`\`\`mermaid
graph LR
A[用户输入] --> B[前端解析]
B --> C[模拟数据生成]
C --> D[结果展示]
\`\`\`

### 目标架构（真实数据）

\`\`\`mermaid
graph LR
A[用户输入] --> B[前端解析]
B --> C[后端API]
C --> D[数据源]
D --> E[数据处理]
E --> F[前端展示]
\`\`\`

---

## 🔐 环境变量

需要配置的环境变量（待实现）：

\`\`\`env
# 股票数据API
STOCK_API_KEY=your_api_key
STOCK_API_URL=https://api.tushare.pro

# OCR服务
FAL_KEY=your_fal_key
# 或
ALIYUN_OCR_KEY=your_aliyun_key

# 新闻数据API
NEWS_API_KEY=your_news_api_key

# 数据库（可选）
DATABASE_URL=your_database_url

# Vercel配置
NEXT_PUBLIC_VERCEL_URL=your_vercel_url
\`\`\`

---

## 🧪 测试

### 运行测试（待实现）

\`\`\`bash
# 单元测试
npm run test

# E2E测试
npm run test:e2e

# 测试覆盖率
npm run test:coverage
\`\`\`

---

## 📦 部署

### Vercel部署（推荐）

1. 连接GitHub仓库
2. 配置环境变量
3. 自动部署

### 手动部署

\`\`\`bash
npm run build
npm start
\`\`\`

---

## 🤝 贡献指南

### 开发流程

1. Fork项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建Pull Request

### 代码规范

- 遵循ESLint规则
- 使用TypeScript类型
- 编写清晰的注释
- 保持代码简洁

---

## 📝 许可证

待定

---

## 📞 联系方式

- 项目主页: [GitHub仓库地址]
- 问题反馈: [GitHub Issues]
- 邮件: your-email@example.com

---

## 📈 版本历史

### v1.0.0 (2025-01-11)
- ✅ 基础数据导入功能
- ✅ 股票列表展示
- ✅ 估值分析模块（模拟数据）
- ✅ 新闻追踪功能（模拟数据）
- ✅ 风险预测系统（模拟数据）

---

**最后更新**: 2025-01-11  
**文档版本**: v1.0
