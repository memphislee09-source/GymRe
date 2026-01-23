# GYMRe Android APK 构建指南

本项目的代码已经生成完毕，并配置好了 Android 原生工程。
要将项目编译为可以在安卓手机上安装的 `.apk` 文件，请按照以下步骤操作：

## 1. 准备工作

确保你的电脑上安装了以下软件：
- **Android Studio** (最新版)
- **Node.js** (已安装)

## 2. 打开 Android 工程

1. 打开 **Android Studio**。
2. 选择 **Open** (打开项目)。
3. 导航到本项目目录下的 `android` 文件夹并选择打开：
   `D:\Soft\opencode\gymre\android`

   > **注意**: 第一次打开时，Android Studio 会自动下载 Gradle 和相关依赖，这可能需要几分钟时间，请耐心等待底部的进度条完成。

## 3. 运行/打包 APK

### 方式 A: 真机调试 (推荐)
1. 用 USB 数据线将安卓手机连接到电脑。
2. 在手机上开启 **开发者模式** 和 **USB 调试**。
3. 在 Android Studio 顶部工具栏的设备列表中选择你的手机。
4. 点击绿色的 ▶️ **Run** 按钮。
5. APP 将自动安装并运行在你的手机上。

### 方式 B: 生成 APK 安装包
1. 在 Android Studio 菜单栏，点击 **Build** > **Build Bundle(s) / APK(s)** > **Build APK(s)**。
2. 等待构建完成。
3. 构建成功后，右下角会弹出提示，点击 **locate** 即可找到生成的 `app-debug.apk` 文件。
4. 将该文件发送到手机上即可安装。

## 4. 后续更新代码

如果你修改了 React 代码 (例如修改了页面或样式)，请在终端运行以下命令来同步更改到 Android 工程：

```bash
# 1. 重新构建 Web 资源
npm run build

# 2. 同步资源到 Android
npx cap sync
```

然后回到 Android Studio 再次点击运行即可。

## 常见问题

- **构建慢**: 首次构建需要下载大量 Gradle 依赖，受网络影响可能较慢。
- **图标更换**: 如需修改 APP 图标，请替换 `android/app/src/main/res` 下的相关图片资源，或使用 Android Studio 的 Image Asset Studio 工具。
