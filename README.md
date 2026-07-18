# 2028 国考备考助手

宣纸笔记风格的国考备考辅助台 · Next.js + Supabase + Vercel

> 像一本摊开的宣纸笔记，数据是用毛笔写在纸上的痕迹。
> 全栈配色：暖米 `#f7f3ee` + 墨色 `#2c3e3b` + 暖褐强调 `#a0794c` + 朱红印章 `#c4704a`

## ✨ 功能特性

### 第一阶段（已实现）
- [x] 首页仿古罗盘四维指标（连续打卡 / 本周完成率 / 累计刷题 / 今日任务）
- [x] 打卡日历（朱红印章效果）
- [x] 卷轴条统计近四周刷题量
- [x] 山形图展示近 7 日正确率走势（水墨晕染）
- [x] 成语填空刷题（100+ 真题）
- [x] 逻辑填空刷题（含多空题）
- [x] 限时训练模式（40s 倒计时 + 超时判错）
- [x] 词库学习（Tinder 左右滑 + 间隔重复算法）
- [x] 词库测试（看释义选成语 / 看成语选释义 / 看拼音写成语）
- [x] 时政阅读（iframe 内嵌人民时评 / 半月谈 / 学习强国）
- [x] 素材卡录入（12 个专题分类）
- [x] 素材库浏览（按专题筛选）
- [x] 进度图表（KPI + 模块累计 + 词库掌握）
- [x] 成就徽章（8 枚，印章样式 SVG）
- [x] 每日打卡页
- [x] 设置页（同步码登录 + 数据导入导出）
- [x] 数据持久化：localStorage 默认 / Supabase 可选

### 第二阶段（规划中）
- [ ] 阅读理解题库 500 道
- [ ] 错题自动收录 + 3-7-21 复刷提醒
- [ ] 水墨动画微交互
- [ ] Service Worker 离线缓存

### 第三阶段
- [ ] 测试模式随机组卷
- [ ] 数据可视化高级图表

## 🏗 技术栈

- **框架**: Next.js 14 (App Router)
- **样式**: Tailwind CSS（自定义暖米色调色板）
- **状态**: Zustand + persist（localStorage）
- **数据库**: Supabase（可选）
- **部署**: Vercel
- **图标**: Lucide React

## 📁 目录结构

```
guokao-2028/
├── app/                    # Next.js App Router 页面
│   ├── page.tsx            # 首页（罗盘仪表板）
│   ├── practice/
│   │   ├── idiom/          # 成语填空刷题
│   │   ├── logic/          # 逻辑填空刷题
│   │   └── timed/          # 限时训练
│   ├── vocab/
│   │   ├── page.tsx        # 词库学习（左右滑）
│   │   └── test/           # 词库测试
│   ├── news/               # 时政阅读 + 素材录入
│   ├── materials/          # 素材库
│   ├── progress/           # 进度图表
│   ├── achievements/       # 成就徽章
│   ├── checkin/            # 每日打卡
│   └── settings/           # 同步 + 设置
├── components/             # 复用组件
│   ├── Sidebar.tsx         # 桌面侧边栏
│   ├── MobileNav.tsx       # 移动底部导航
│   ├── CompassDashboard.tsx# 仿古罗盘仪表板
│   ├── InkRing.tsx         # 水墨圆环
│   ├── MountainChart.tsx   # 山形图
│   ├── CheckinCalendar.tsx # 印章风打卡日历
│   ├── ScrollBar.tsx       # 卷轴条
│   ├── BadgeStamp.tsx      # 印章 SVG 徽章
│   ├── IdiomSwipe.tsx      # 左右滑学习卡
│   ├── VocabTest.tsx       # 测试模式
│   ├── PracticeRunner.tsx  # 通用练习器
│   ├── NewsPanel.tsx       # 时政 + 素材录入
│   ├── MaterialsPanel.tsx  # 素材库
│   ├── ProgressPanel.tsx   # 进度图表
│   ├── CheckinPanel.tsx    # 打卡详情
│   └── SettingsPanel.tsx   # 设置
├── lib/
│   ├── types.ts            # TypeScript 类型
│   ├── supabase.ts         # Supabase 客户端
│   ├── store.ts            # Zustand 全局状态
│   └── data/
│       ├── idioms-part1~6.ts  # 500+ 成语种子
│       └── questions.ts    # 100+ 填空题
├── supabase/
│   └── schema.sql          # 数据库结构
└── ...
```

## 🚀 本地开发

```bash
# 1. 安装依赖
npm install

# 2. （可选）配置环境变量
cp .env.example .env.local
# 在 .env.local 中填入 Supabase URL 和 anon key

# 3. 启动开发服务器
npm run dev
# 访问 http://localhost:3000
```

不配置 Supabase 也能用，数据保存在浏览器 localStorage。

## 🗄 配置 Supabase

1. 在 https://supabase.com 新建项目
2. 进入 SQL Editor，复制粘贴 `supabase/schema.sql` 全部内容并执行
3. 进入 Settings → API，复制 URL 和 anon key
4. 在项目根目录新建 `.env.local`：
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...
   ```
5. 重启 `npm run dev`，到设置页设置同步码即可同步数据

## 📦 部署到 Vercel

```bash
# 1. 推送到 GitHub
git init
git add .
git commit -m "init: 2028 国考备考助手"
git branch -M main
git remote add origin https://github.com/your/repo.git
git push -u origin main

# 2. 在 Vercel 新建项目，导入 GitHub 仓库
# 3. 设置环境变量（同 .env.local）
# 4. 点击部署
```

也可以用 Vercel CLI：

```bash
npm i -g vercel
vercel
```

## 🎨 设计要点

### 配色
- 背景底色 `#f7f3ee`（老纸张的暖白）
- 卡片底色 `#faf8f5`（略浅于背景）
- 主文字 `#2c3e3b`（墨色）
- 强调色 `#a0794c`（暖褐）
- 朱红印章 `#c4704a`

### 字体
- 标题 / 大数字：楷体（KaiTi / STKaiti）
- 正文 / 选项：系统无衬线（PingFang SC / Noto Sans SC）
- 数据数字：等宽 + 字距加宽

### 创意呈现
- 罗盘仪表板（中心打卡印章 + 四角指标）
- 水墨圆环（端点拖尾笔触）
- 山形图（水墨晕染面积图）
- 印章风打卡日历（朱红方章）
- 卷轴条统计刷题量
- 印章样式徽章（白文 / 朱文）

## 📝 数据同步说明

- **默认模式**：所有数据保存在浏览器 localStorage，换浏览器或清缓存会丢失
- **云端模式**：配置 Supabase 后，设置同步码即可在多设备同步
- **备份**：设置页 → 导出 JSON → 保存到网盘

## 🧠 间隔重复算法

词库学习采用简化版间隔重复：
- 第 1 次答对：1 天后复习
- 第 2 次答对：3 天后复习
- 第 3 次答对：7 天后复习
- 第 4 次答对：30 天 × ease 系数（默认 2.5）后复习
- 答错：重置为 1 天

## 📜 License

MIT
