# The Scribe's Ghost · 笔墨之灵

> AI 文本去机械化工坊 —— 让 AI 生成的内容，重新流淌出人类的笔墨温度。

---

## ✨ 项目简介

**笔墨之灵** 是一款基于 Google Gemini 大模型的中文 AI 文本人化工具。它能自动识别并剥离文本中的 AI 机械腔调（套话、排比、树状结构），注入节奏落差、主观温度与意识流叙事，让输出在任何 AI 检测工具面前都能呈现高度人类创作特征。

---

## 🎯 核心功能

| 功能 | 说明 |
|------|------|
| **去机械化重构** | 消除 AI 套话（"毋庸置疑"、"深入探讨"等），重组句式节奏 |
| **三档强度调控** | 微温重组 / 深度洗练 / 极致重设，按需选择改写力度 |
| **五种文风切换** | 老辣文笔 / 优雅散文 / 地道口语 / 辛辣评论 / 学术无噪 |
| **自定义指令** | 支持追加个人风格要求，如"仿鲁迅笔意"、"多用倒装句" |
| **人味评分仪表** | 重构完成后显示人类创作度估分（0–100%） |
| **套话捕获清单** | 列出本次识别并清除的所有 AI 机械词汇 |
| **调校历史记录** | 最多保存 20 条历史，随时一键回溯加载 |

---<img width="1364" height="733" alt="image" src="https://github.com/user-attachments/assets/3776f81e-122f-4cea-a807-a3c9fa079abd" />


## 🛠 技术栈

| 层级 | 技术 |
|------|------|
| 前端框架 | React 18 + TypeScript |
| 构建工具 | Vite |
| 后端服务 | Node.js + Express + tsx |
| AI 模型 | Google Gemini API（`gemini-3.5-flash`） |
| 动画库 | Motion (Framer Motion) |
| 图标库 | Lucide React |
| 数据持久化 | localStorage（无需数据库） |

---

## 🚀 安装与运行

### 1. 克隆项目

```bash
git clone https://github.com/yaohaoliang141-max/-ai-AI-Text-Humanizer.git
cd -ai-AI-Text-Humanizer
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置 API Key

复制示例环境变量文件：

```bash
cp .env.example .env.local
```

编辑 `.env.local`，填入你的 Gemini API Key：

```env
GEMINI_API_KEY="你的密钥填这里"
APP_URL="http://localhost:3000"
```

> 获取 API Key：访问 [Google AI Studio](https://aistudio.google.com/app/apikey) 免费申请

### 4. 启动开发服务器

```bash
npm run dev
```

打开浏览器访问 **http://localhost:3000**

---

## 📖 使用方法

1. **粘贴文本**：将 AI 生成的文章/段落粘贴到左侧输入区，或点击快速预设一键加载示例
2. **调校参数**：
   - 选择**去机械化强度**（微温 / 深度 / 极致）
   - 选择**文风偏向**（老辣 / 散文 / 口语 / 评论 / 学术）
   - 可选填写**自定义指令**（如"加入讽刺色彩"）
3. **点击重构**：点击「重构人声 · 滤除机械感手稿」按钮，等待大模型推理
4. **查看结果**：右侧呈现重构后的文本、人味评分、已清除套话列表及作者评注
5. **复制使用**：点击「一键复制手稿」，直接粘贴到目标平台

---

## ⚙️ 环境变量说明

| 变量名 | 是否必填 | 说明 |
|--------|----------|------|
| `GEMINI_API_KEY` | ✅ 必填 | Google Gemini API 密钥 |
| `APP_URL` | 可选 | 应用访问地址，默认 `http://localhost:3000` |

---

## 📁 项目结构

```
ai-text-humanizer/
├── src/
│   ├── App.tsx          # 主界面组件
│   ├── components/      # ScoreGauge、PromptTips 等子组件
│   ├── data.ts          # 预设示例文本
│   ├── types.ts         # TypeScript 类型定义
│   └── index.css        # 全局样式
├── server.ts            # Express 后端 + Gemini API 调用
├── vite.config.ts       # Vite 构建配置
├── .env.example         # 环境变量模板
└── package.json
```

---

## 📄 License

Apache-2.0
