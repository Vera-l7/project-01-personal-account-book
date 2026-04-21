# 个人记账本 - Personal Account Book

一个简洁、现代的个人收支管理 Web 应用。

## 功能特性

- ✅ 收入/支出记录管理
- ✅ 多种分类支持（餐饮、交通、购物、工资等）
- ✅ 月度收支统计概览
- ✅ 收支趋势图表分析
- ✅ 支出分类饼图
- ✅ 数据导出（CSV格式）
- ✅ 本地存储（IndexedDB），无需后端
- ✅ 深色主题设计，视觉舒适

## 技术栈

- **React 19** + TypeScript
- **Vite** - 快速开发构建
- **Chart.js** + react-chartjs-2 - 数据可视化
- **IndexedDB** (idb) - 本地数据存储
- **Material Design 3** 风格

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

访问 http://localhost:5173

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 项目结构

```
src/
├── components/
│   ├── AddRecord.tsx       # 添加记录表单
│   ├── RecordList.tsx      # 记录列表展示
│   └── StatisticsPanel.tsx # 统计分析面板
├── db/
│   └ accountBookDB.ts      # IndexedDB 数据操作
├── types/
│   └ index.ts              # TypeScript 类型定义
├── App.tsx                 # 主应用组件
├── App.css                 # 应用样式
└── index.css               # 全局样式
```

## 使用说明

1. 点击「+ 记一笔」按钮添加新记录
2. 选择收入或支出类型
3. 输入金额、选择分类、填写备注
4. 查看记录列表和统计分析
5. 可导出数据为 CSV 文件

## 设计风格

基于 **Financial Editorial** 设计系统：
- 深色主题（#131313 背景）
- 蓝色主色调（收入、余额）
- 绿色指示收入（#7dffa2）
- 红色指示支出（#ffb3ae）
- 圆角卡片，无边框设计
- Manrope + Inter 字体组合

## 许可证

MIT License

---

**项目编号**: Project-01  
**创建日期**: 2026-04-22  
**作者**: Sisyphus AI Agent