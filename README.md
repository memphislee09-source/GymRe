# 健身记 (GymRe) - 极简主义健身追踪器

**健身记 (GymRe)** 是一款基于 React 和 Capacitor 构建的移动优先（Mobile-First）健身记录应用。它专为 Android 平台设计，旨在提供极简、无干扰的训练记录体验，同时具备强大的计划管理和数据统计功能。

> **核心理念：** 数据本地存储，隐私安全，无广告，启动即用。

---

## ✨ 核心功能 (Key Features)

### 1. 📅 动作组周计划 (Weekly Planning)
*   **动作组复用**：先创建可复用的动作组，再分配到周一至周日。
*   **动作组编辑**：为动作组设置名称、目标肌群、热身、训练动作和放松内容。
*   **动作组删除**：动作组编辑页支持删除当前动作组，会自动清空被引用的周计划。
*   **动作顺序调整**：动作组编辑页支持拖拽调整训练动作顺序。
*   **周计划分配**：在周计划页把动作组指派到每天，未分配日期直接显示为休息日。
*   **周计划清除**：在某天的动作组列表页可直接清除当天已选动作组。
*   **可视化概览**：直观查看一周的训练安排、动作组归属和休息日。
*   **计划页提示**：周计划页面底部会随机显示一条 tips，动作组列表页底部会展示“计划制定指南”。

### 2. ⏱️ 沉浸式训练记录 (Immersive Workout)
*   **今日看板**：自动加载当天的训练计划，一键开始训练。
*   **默认负荷回填**：训练开始时自动沿用上一次同动作的已完成负荷，动作组模板负荷保持不变。
*   **本次动作组切换**：首页可更换本次动作组，开始训练后自动消费一次，不改周计划。
*   **本次动作组切换**：训练中可更换本次动作组，仅影响本次 session。
*   **动作重排**：训练中可拖拽调整当前 session 的动作顺序，只影响本次训练。
*   **实时交互**：
    *   支持按组记录（Reps/Load）。
    *   **计时器**：自动计算训练总时长。
    *   **打卡机制**：每组完成后点击打卡，会有视觉反馈。
    *   **折叠/展开**：手风琴式 UI，聚焦当前进行的动作。
    *   **动作内跳转**：训练进行中可点击任意动作，直接切换到该动作继续训练。
*   **休息日模式**：自动识别无计划的日期，提供休息建议。

### 3. 📊 数据可视化 (Statistics)
*   **多维度统计**：支持按 **周 / 月 / 季度 / 年** 查看数据。
*   **核心指标**：
    *   🔥 **热量消耗 (Calories)**：基于 MET 值和用户体重估算。
    *   ⏱️ **训练时长 (Duration)**。
    *   🏋️ **训练容量 (Volume)**：总组数与总次数。
*   **图表分析**：
    *   **趋势图**：使用 Recharts 绘制的动态柱状图，展示训练频率和强度变化。
    *   **部位分布**：饼图展示各肌群的训练占比，帮助发现训练平衡性。

### 4. ⚙️ 个性化设置 (Settings)
*   **用户档案**：管理身高、体重、性别等基础数据（用于热量计算）。
*   **动作库管理**：
    *   内置常用训练动作。
*   **自定义动作**：支持用户添加新的动作，并设定 MET 值和肌群分类。
    *   **清空输入**：数字输入框编辑时可以先清空，再重新输入更方便。
*   **搜索与筛选**：快速查找特定部位的动作。
    *   **动作教程 GIF**：部分动作卡片带有播放按钮，可直接查看对应教程 GIF。

### 5. 🎬 动作教程 GIF (Exercise Media)
*   **视频导入**：从教程视频库导入单动作讲解内容，自动生成 GIF 预览。
*   **动作扩充**：根据视频标题新增缺失的动作条目，保留原有动作库不变。
*   **多入口预览**：训练页、动作组编辑页、动作库页都能直接播放有 GIF 的动作。

---

## 🛠️ 技术栈 (Tech Stack)

本项目采用现代前端技术栈构建，确保高性能和良好的开发体验：

*   **核心框架**: [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
*   **构建工具**: [Vite](https://vitejs.dev/)
*   **样式库**: [Tailwind CSS v4](https://tailwindcss.com/)
*   **状态管理**: [Zustand](https://github.com/pmndrs/zustand) (配合 Persist 中间件实现本地持久化)
*   **移动端运行时**: [Capacitor 8](https://capacitorjs.com/) (Android)
*   **Android 构建**: Android Gradle Plugin 8.13.0 + Gradle 8.14.3 + Java 21
*   **图表库**: [Recharts](https://recharts.org/)
*   **图标库**: [Lucide React](https://lucide.dev/)
*   **日期处理**: [date-fns](https://date-fns.org/)

---

## 📂 项目结构 (Project Structure)

```bash
src/
├── components/   # 公共组件 (Layout, BottomNav)
├── data/         # 静态数据 (默认动作库 exercises.ts)
├── pages/        # 页面视图
│   ├── Home.tsx      # 首页 (训练记录核心逻辑)
│   ├── Plan.tsx      # 计划页 (动作组管理 + 周计划分配)
│   ├── Stats.tsx     # 统计页 (图表分析)
│   ├── Settings.tsx  # 设置页 (用户与动作库)
│   └── Welcome.tsx   # 首次进入的欢迎页
├── store/        # 全局状态管理
│   └── useAppStore.ts # Zustand Store (包含所有业务逻辑)
├── types/        # TypeScript 类型定义
└── App.tsx       # 路由配置
```

---

## 🚀 快速开始 (Getting Started)

### 1. 环境准备
确保你的电脑已安装：
*   Node.js (推荐 v20+)
*   npm 或 yarn
*   Java 21（Android 构建必需）
*   Android Studio 或完整 Android SDK（如果需要编译 APK）

### 2. 安装依赖
```bash
npm install
```

### 3. 启动开发服务器
```bash
npm run dev
```
浏览器访问 `http://localhost:5173` 即可预览 Web 版本。

---

## 📱 构建 Android 版本 (Build for Android)

健身记 使用 Capacitor 将 Web 应用打包为 Android 应用。

### 1. 构建 Web 资源
首先生成生产环境的静态文件：
```bash
npm run build
```

### 2. 同步到 Android 项目
将构建产物同步到 `android/` 目录：
```bash
npx cap sync android
```

### 3. 编译 Debug APK

命令行方式：

```bash
cd android
./gradlew :app:assembleGoogleDebug --no-daemon
```

Debug APK 输出路径：

```bash
android/app/build/outputs/apk/google/debug/app-google-debug.apk
```

### 4. 编译 Release APK

本项目当前包含两个市场 flavor：

*   `googleRelease`
*   `chinaRelease`

命令行方式：

```bash
cd android
./gradlew :app:assembleGoogleRelease :app:assembleChinaRelease --no-daemon
```

如果本地存在 `android/keystore.properties`，release 构建会自动使用其中的签名信息并产出已签名 APK：

```properties
storeFile=/Users/memphis/.config/gymre/release.jks
storePassword=your-password
keyAlias=gymre-release
keyPassword=your-password
```

本地已验证可产出以下 signed release APK：

```bash
android/app/build/outputs/apk/google/release/app-google-release.apk
android/app/build/outputs/apk/china/release/app-china-release.apk
```

### 5. Release 签名说明

当前仓库里**没有提交 release keystore 本体**，但 `android/app/build.gradle` 会读取本地 `android/keystore.properties` 进行签名，因此命令行可以产出 **signed release APK**。

如需上架或分发，请额外配置：

*   release keystore (`.jks` / `.keystore`)
*   `android/keystore.properties`
*   对应 flavor 的 signed `release` 构建

### 6. Android Studio

打开 Android Studio：

```bash
npx cap open android
```

注意：

*   Build Variants 需要明确选择 `googleDebug` / `googleRelease` / `chinaDebug` / `chinaRelease`
*   当前 Android 构建要求 `JAVA_HOME` 指向 Java 21

---

## 💾 数据存储说明
本项目目前是一个 **纯本地 (Local-First)** 应用。
*   所有数据（用户、计划、记录）均存储在设备的 `localStorage` 中。
*   **优点**：无需联网，保护隐私，响应速度极快。
*   **注意**：卸载应用或清除应用数据会导致记录丢失（未来计划添加导出/备份功能）。

---

## 📝 待办计划 (To-Do)
- [ ] **数据导出/导入** (JSON 备份)
- [ ] **触感反馈** (Haptics)
- [ ] **深色模式** (Dark Mode)
- [ ] **多语言支持** (i18n)

---

**License**: MIT
