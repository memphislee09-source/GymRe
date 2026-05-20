# 本轮私有/公开同步规则
- [x] 将公开库与私有库的主从关系写成一份简短说明
- [x] 明确 `GymRe-internal` 为主库、`GymRe` 为公开镜像
- [x] 确认后续默认先在私有库开发，再筛选公开提交到公开库

## Review
- 私有库现在作为主库，公开库只承接公开安全的提交。
- 同步规则已写入 `tasks/public-private-sync.md`，后续可直接按这份说明执行。

# 本轮公开库准备
- [x] 将 README 收口为中英文公开首页，只保留必要信息
- [x] 在关于页加入版权与许可证说明
- [x] 将仓库许可证改为 Apache-2.0 并同步 README 说明
- [x] 生成并验证 Google / China release APK

## Review
- README 已改成中英文公开首页，只保留了简介、功能、下载、隐私和许可证。
- 关于页新增了版权与 Apache-2.0 说明，不改变原有页面结构。
- `LICENSE` 已切换为 Apache License 2.0，README 也同步指向根许可证文件。
- 已完成 `npm run build`、`npx cap sync android` 和 `./gradlew :app:assembleGoogleRelease :app:assembleChinaRelease --no-daemon`，输出文件位于 `android/app/build/outputs/apk/google/release/app-google-release.apk` 与 `android/app/build/outputs/apk/china/release/app-china-release.apk`。

# 本轮配色对齐
- [x] 保持现有功能、布局、交互不变，仅调整颜色
- [x] 将全站配色收敛到 1.0 版本的浅色基线
- [x] 拉起本地网页供检查
- [x] 将 `Plan` 动作组编辑页回收回 2026-05-12 11:30 左右的白底 / sky 基线
- [x] 在 Codex App 浏览器里复核 `Plan` 页面视觉效果
- [x] 通过 `npm run build`

## Review
- 本轮只动了颜色相关样式和少量主题变量，没有改页面结构、交互流程或业务逻辑。
- `Plan` 页已收回到更接近 2026-05-12 11:30 左右提交的浅色基线，动作组编辑页不再保留 cyan/emerald/amber-heavy 的新配色。
- 本地预览仍在 `http://127.0.0.1:5174/`，并已在 Codex App 浏览器中复核。
- 当前支线已作为后续开发基线回并到 `main`，README 也已补充说明。

# 本轮首页文案修正
- [x] 将首页完成弹层中间卡片标题改为“总消耗”
- [x] 更新文档，明确 `main` 作为后续开发基线
- [x] 重新构建并准备同步到 GitHub

## Review
- 首页完成弹层中间卡片此前误显示了翻译键名，已改回 `stats.totalCalories` 对应的“总消耗”。
- 文档现在明确写明后续开发以 `main` 为基线。
- 本轮会继续把当前 `main` 同步到 GitHub。

# 本轮安卓重建
- [x] 先运行最新 web 构建
- [x] 重新执行 `npx cap sync android`，把最新 `dist` 同步进原生工程
- [x] 重新打包 release APK
- [x] 卸载模拟器旧包并安装新 APK

## Review
- 这次 Android 包不是沿用旧产物，而是按最新 web 重新同步后重建的。
- 模拟器里安装的包更新时间已刷新到本次构建后的时间。

# 本轮动作库删除弹窗收口
- [x] 将设置页动作库删除自定义动作的确认弹窗改成动作组删除同款风格
- [x] 补齐中英文确认文案
- [ ] 通过构建和必要的预览检查确认没有回归

## Review
- 这次把原生 `confirm()` 替换成了和动作组删除一致的自定义弹窗，避免不同删除入口风格不一致。

# 本轮版本发布
- [x] 将应用版本统一更新为 `1.2.0`
- [x] 更新设置页和导出数据中的版本文案
- [ ] 生成 release APK 并提供真机测试地址
- [ ] 同步到 GitHub

## Review
- 本轮按小版本发布处理，版本号和文案一起收口，避免 Android、设置页、导出数据三个地方版本不一致。

# 本轮数字输入统一
- [x] 定位所有数字输入入口，确认原生 `number` 框与回零逻辑来源
- [x] 将训练、计划、动作组弹窗中的数字输入切换到统一编辑组件
- [x] 构建并在浏览器里复核点击全选与清空输入体验

## Review
- 数字输入的共用规则已开始收敛到 `EditableNumberInput`，避免不同页面各自实现一套不一致的回填行为。
- 这轮重点是把“点入即全选”和“清空后可重新输入”统一起来，不改业务保存逻辑。
- 已通过 `npm run build` 和本地浏览器复核，编辑页数字框现在可以点入全选、删除后保持空白并直接重输。

# 本轮中文名称调整
- [x] 将应用中文名称从“健身记”统一改为“健身计”
- [x] 构建并在浏览器里复核中文标题显示

## Review
- 这轮只改中文可见名称，不动英文名和仓库名。
- 浏览器标题已显示为“健身计”，构建也已通过。

# 本轮界面重构计划
- [x] 明确本轮以“先 Stitch 定方向、后代码重构”为基本策略
- [x] 写出界面重构执行计划，覆盖设计输入、接入准备、系统重构、逐页落地、验证收尾
- [x] 将计划保存到 `docs/superpowers/plans/` 供后续按步骤执行

## Review
- 本轮先产出执行计划，不直接进入界面代码改造，避免在视觉方向未定前把现有样式固化。
- 正式计划已写入 `docs/superpowers/plans/2026-05-14-stitch-ui-refactor.md`，后续执行顺序为：先准备 Stitch 输入与导出，再落共享 UI 基座，最后按 `Home -> Plan/Modal -> Stats/Settings/Welcome` 推进。
- 当前仓库验证基线以 `node --test` 和 `npm run build` 为主；`npm run lint` 本身已有预存失败，不应作为本轮界面重构的完成门槛。

# 本轮图标扁平化
- [x] 创建界面重构讨论分支 `codex/ui-refactor-exploration`
- [x] 阅读项目文档与近期 UI 计划，梳理现有界面约束
- [x] 阅读主要页面与公共组件，归纳当前信息架构与视觉问题
- [x] 在不改变功能的前提下提出可执行的界面重构建议

## Review
- 本轮目标限定为界面层重构讨论，不改功能边界、不调整业务流程。
- 当前问题更像“视觉规则散落在各页”，不是缺新主题；后续应先统一界面骨架与组件语义，再做局部润色。

# 本轮图标扁平化
- [x] 将首页热身/放松/更换本次动作组卡片高度压缩约 30%
- [x] 去掉首页、计划页、设置页、动作组弹窗中的装饰性图标底框
- [x] 保留功能按钮点击区域，只去除图标外套
- [x] 重新构建并检查页面是否仍可正常打开

## Review
- 首页卡片高度已收紧，视觉节奏比之前更轻。
- 图标底框已在主要内容页和弹窗中扁平化，剩余只保留必要的交互按钮外观。
- 本轮 `npm run build` 已通过，当前改动可编译。

# 本轮训练页与弹窗收口
- [x] 把训练页动作名称区域向右挪开，避免拖拽手柄遮挡文字
- [x] 将删除动作组改为自定义弹窗，并统一所有相关弹窗宽度到 `400px`
- [x] `npm run build` 通过

## Review
- 训练页的动作标题现在有更大的左侧留白，拖拽手柄不再压字。
- 删除动作组确认不再依赖浏览器原生 `confirm()`，宽度可以和其他弹窗统一控制。
- 训练页列表项右侧的上下箭头已移除，只保留拖拽排序和删除。

# 本轮首页动作卡统一
- [x] 把“调整训练”和“更换本次动作组”改成同一套卡片样式
- [x] 统一两张卡的高度和 hover 反馈
- [x] `npm run build` 通过

## Review
- 两个入口现在和上方动作卡的视觉节奏更接近。
- 鼠标悬停反馈已经统一，不再是一个虚线按钮、一个实心卡片。

# 本轮拖拽手柄收边
- [x] 将拖拽手柄向左收紧
- [x] 将训练页动作名称整体左移，紧贴手柄但不重叠
- [x] 将动作组编辑页列表项名称左移并同步收边
- [x] `npm run build` 通过

## Review
- 现在拖拽手柄和动作标题都更靠左，视觉上更紧凑。
- 标题仍保留了最小安全间距，不会压住手柄。

# 本轮拖拽手柄简化
- [x] 去掉所有拖拽手柄外层圆圈，只保留直接可拖拽图标
- [x] 将首页训练区的“调整训练”和“更换本次动作组”统一为同一套卡片样式
- [x] 再次收紧训练页和动作组编辑页的左侧留白，避免标题压住手柄
- [x] `npm run build` 通过

## Review
- 现在拖拽手柄更简洁，视觉负担更低。
- 首页两个动作入口的节奏和 hover 反馈已经对齐。

# 本轮首页微调
- [x] 将首页卡片的最小高度统一，避免“更换本次动作组”单独显得偏短
- [x] 将“更换本次动作组”弹窗宽度压回 app shell 以内
- [x] 补齐弹窗底部圆角
- [x] `npm run build` 通过

## Review
- 首页的卡片高度现在更一致了，视觉重心不会再被单独一张短卡打断。
- 动作组弹窗现在更窄，且底边圆角已恢复。

# 本轮首页调整
- [x] 阅读首页布局与相关文案入口，确认“放松”区块和“更换本次动作组”的挂载点
- [x] 将“更换本次动作组”移动到首页“放松”tab 下方
- [x] 统一“更换本次动作组”的卡片风格，使其与首页其他 tab 保持一致的视觉语言
- [x] `npm run build` 通过

## Review
- 这次只改了首页布局入口和对应样式，没有动训练流程逻辑。
- “更换本次动作组”现在在首页 idle 视图里位于“放松”卡片之后，样式也改成了更接近 tab 的卡片形态。

# 本轮训练弹窗 UI 收口
- [x] 让训练弹窗中的动作名称跟随设置中的当前语言
- [x] 去掉“更换本次动作组”
- [x] 将添加动作改成水平居中的 `+` 按钮，并把保存改成同尺寸按钮
- [x] `npm run build` 通过

## Review
- 动作名称现在统一跟随当前语言，不再只看固定语言键。
- 弹窗列表页只保留保存和添加两个核心动作。
- 保存和添加按钮已收敛成同规格圆形按钮。

# 本轮计划页恢复
- [x] 将“添加动作”区域恢复为本轮更改前的卡片式按钮
- [x] `npm run build` 通过

## Review
- 训练计划页的动作添加入口已恢复原先视觉样式。

# 本轮收尾
- [x] 将训练完成页下半部加入与其他页面一致的 tip
- [x] 将纯操作按钮继续收口为透明无底框风格
- [x] `npm run build` 通过

## Review
- 完成页现在有了居中的提示语，和其它页面的 tip 风格统一。
- 纯操作按钮继续保持透明无底框，视觉更轻。

# 当前驾驶舱

## 本轮主干同步
- [x] 明确同步顺序：先备份 `main`，再合并 `codex/public-ui-monochrome-cyan`，最后确认后清理多余分支
- [x] 写入执行计划文档，收敛当前操作步骤
- [ ] 将当前 `main` 作为 GitHub 备份基线同步
- [ ] 把 `codex/public-ui-monochrome-cyan` 合并进 `main` 并重建预览
- [ ] 用户确认后清理其余本地 worktree / 分支，再推送最终 `main`

## 本轮训练页拖拽修复
- [x] 定位训练页拖拽手柄与动作图标重叠的来源
- [x] 去掉训练页动作图标，给拖拽手柄留出干净空间
- [x] 去掉拖拽时当前动作卡片的放大效果
- [x] 重启 `127.0.0.1:5173` 的 Vite 服务，确保浏览器拿到最新源码
- [ ] 本地预览确认修复后的训练页样式

## 本轮配色调整
- [x] 阅读项目文档并确认启动方式
- [x] 拉起本地开发服务，提供预览给用户测试
- [ ] 继续检查当前主题变量与关键页面配色入口

## 本轮训练弹窗高度自适应
- [x] 定位训练弹窗底部留白的来源
- [x] 去掉训练弹窗固定高度，让它按内容自适应
- [x] 检查其他弹窗是否也有同类固定高度问题
- [ ] 重新构建并拉起本地 web 预览

## 本轮统计页三列收口
- [x] 确认统计页 summary 区当前还是 2 列布局
- [x] 改成 3 列等宽卡片布局，去掉 `总训练容量` 的跨列
- [x] 在 Codex 浏览器里复核移动端显示不挤压下方图表

## Review
- 统计页 summary 卡片已改成 3 列等宽，不再有跨列卡片。
- `总训练容量` 现在和其他指标一样占单格，页面下方图表布局未被挤坏。

## 本轮统计页方块化
- [x] 确认 summary 卡片仍是 3 列等宽布局
- [x] 将 summary 卡片统一改成正方形
- [x] 在 Codex 浏览器里复核方块化后的移动端排版

# 本轮 Remotion 竖版介绍视频
- [ ] 从零设计 9:16 介绍片，强调本地、计划-训练-统计循环、动作组、可随时调整动作内容
- [ ] 在隔离 worktree 里搭建 Remotion 入口和渲染流程
- [ ] 用新截图和新配乐完成视频主版本
- [ ] 预览、导出、验证后清理 worktree / 分支

## Review
- 这轮不复用旧的 `public/gymre-intro/` 成果，按从零创作处理。
- 需要的新截图和音频会在后续步骤按镜头清单补齐。

## Review
- summary 区现在是 3 个正方形卡片一行，第二行继续按同样规则排列。
- 这次只收了卡片外形，图表和其它统计模块没有改。

## 本轮净时长统计
- [x] 确认净时长口径：只统计已完成且有开始/结束时间的 set，未结束组直接忽略
- [x] 写出实现设计并让用户确认
- [x] 再按设计把净时长接入统计面板和趋势图

## Review
- 净时长现在已经接到共享计算逻辑、训练页、首页完成卡、庆祝弹层和统计页。
- 训练中显示用更细粒度的时长格式，完成卡和统计页保持分钟汇总，口径一致但展示层级不同。

## 当前驾驶舱
- [x] 完成净时长分层显示的实现与浏览器验证
- [x] 保留未完成 set 忽略的口径
- [ ] 若后续再改训练时长展示，继续沿用 `src/utils/stats.ts` 的共享 helper

## 本轮训练页净时长收边
- [x] 把当前训练中的动作标题区加宽
- [x] 将净时长挪到组数同一行右对齐
- [x] 保持净时长字号与组数一致
- [x] 让“当前训练中”贴着动作名称左侧显示

## Review
- 训练页当前卡片顶部现在更宽，净时长已和组数并列显示在同一行。
- 动作完成后的净时长仍保留在 set 右侧，不影响原有完成流程。

## 本轮文案与发行版
- [x] 将首页与训练页的“临时”动作组入口统一改为“更换本次动作组”
- [x] 同步更新中英文说明文案与 README / s.md
- [x] 重新构建 release APK 并确认签名状态
- [x] 推送到 GitHub

## 本轮拖拽修复
- [x] 确认网页端拖拽本身可用，问题更像移动端触摸手势
- [x] 为共享拖拽把手补上触摸兼容和 activator ref
- [x] 通过本地构建验证改动可编译

## 本轮检查
- [x] 阅读 `README.md`、`s.md`、`CLAUDE.md`
- [x] 检查 `git status`、`HEAD` 和 `origin/main`
- [x] 用 GitHub 页面确认仓库 `https://github.com/memppp/GYMRe` 的可访问性

## 本轮任务
- [x] 确认本机 Android / Node 构建环境可用
- [x] 执行 Web 构建与 Capacitor 同步
- [x] 编译并安装 debug 包到模拟器
- [x] 启动应用并确认首页可见
- [x] 记录验证结果到 `tasks/todo.md`

## 新仓库任务
- [x] 确认当前 GitHub 账号可创建私有仓库
- [x] 准备基线提交
- [x] 创建私有仓库 `GymRe`
- [x] 推送当前基线到新仓库
- [x] 记录新远端信息

## 本轮任务
- [x] 创建新的功能分支
- [x] 增加动作组数据模型与存储接口
- [x] 拆分周计划页为动作组列表、编辑、分配三个视图
- [x] 补齐中英文文案与测试
- [x] 编译验证并记录结果

## 结论
- 本地 `HEAD` 与 `origin/main` 当前都指向 `b67de4b`
- 工作区并不干净，存在大量未提交改动与未跟踪文件
- GitHub 侧仓库当前返回 404，暂时无法进一步确认远端是否与本地完全同步
- 本轮已将当前项目成功编译并安装到 `GymRe_API_36`，首页可正常打开
- 当前首页落在休息日状态，说明应用已经按现有数据启动并加载完成
- 新私有仓库已创建为 `memphislee09-source/GymRe`
- 远端 `origin` 已切换到 `https://github.com/memphislee09-source/GymRe.git`
- 原来的远端已保留为 `legacy-origin`
- 本轮动作组改造已按 `actionGroups + weeklyPlans` 归一化，旧“未制定计划”独立页面已移除
- 已将未分配日期显示为“休息日”，并移除了动作组列表页顶部的重复摘要块

## 当前目标
- [x] 让 `gymre` 适配当前 mac 开发机的 Android 构建环境
- [x] 成功编译 Android debug 包并安装到模拟器
- [x] 把已验证的 Android / Java / Emulator 环境固化为可复用的 shell 环境变量
- [x] 让训练中的动作列表支持直接跳转到任意动作开始训练
- [x] 编译 release APK 并同步更新项目文档
- [x] 训练页默认加载上次同动作的历史负荷，不改动作组默认值
- [x] 训练中可临时更换动作组，且只影响当前 session
- [x] 修改历史数据并在模拟器里复核默认负荷回填
- [x] 依据权威资料重写训练结束时的卡路里估算公式
- [x] 把体重和训练体积负荷纳入热量计算
- [x] 补齐热量估算回归测试并验证构建
- [x] 为动作库新增动作窗口补齐输入项提示文案
- [x] 版本统一升级到 1.2.0
- [x] 生成并验证可安装的 signed release APK
- [x] 更新 release 文档并准备同步到 GitHub
- [x] 动作组编辑页支持删除动作组
- [x] 动作组选择页支持清除当天动作组
- [x] 动作组选择页底部提示改为首页同款无框样式

## 已确认现状
- [x] 已阅读 `s.md` 和 `README.md`
- [x] 项目实际栈为 `React 19 + Vite 7 + Capacitor 8 + Android Gradle Plugin 8.13.0`
- [x] 本机已有 `node` / `npm` / `java` / `adb` / `sdkmanager` / `avdmanager`
- [x] `android/local.properties` 已存在，`sdk.dir=/opt/homebrew/share/android-commandlinetools`
- [x] `emulator` 二进制已可直接调用

## 执行计划
- [x] 校验 Android SDK 目录内容，确认 `platforms` / `build-tools` / `platform-tools` / `emulator` 是否齐备
- [x] 确认现有系统镜像与 `GymRe_API_36` AVD 可直接复用，无需新建模拟器
- [x] 检查 Node 依赖与 Capacitor 原生工程是否存在跨平台残留或版本漂移
- [x] 运行 `npm run build`
- [x] 运行 `npx cap sync android`
- [x] 让 Gradle 使用 Java 21 并重新运行 debug 构建
- [x] 发现或创建一个可启动的 AVD
- [x] 启动 Android Emulator 并等待设备上线
- [x] 安装构建产物并启动 App
- [x] 记录验证结果、阻塞和需要补充的文档修正
- [x] 抽取 Android / Java 21 / Emulator 变量到共享 shell env 文件
- [x] 让 `zsh` 的登录壳与交互壳都自动加载该 env 文件
- [x] 用全新 shell 验证 `JAVA_HOME`、`adb`、`emulator`、AVD 名称都能直接复用
- [x] 确认“直接进入动作训练”的交互边界与当前会话模型是否保持一致
- [x] 为训练页写出最小回归验证，先证明当前不能直接跳转动作
- [x] 修改训练页，让 workout 阶段可将任意动作设为当前动作
- [x] 补齐文案和视觉提示，明确当前动作与可跳转动作
- [x] 跑构建验证并同步到 Android 工程，确认安装链路正常
- [x] 编译 `googleRelease` / `chinaRelease` release APK
- [x] 确认 release 产物路径与签名状态
- [x] 更新 `README.md` / `s.md`，同步真实技术栈与 release 构建说明

## 当前判断
- 这是一个 Capacitor WebView 壳应用，mac 适配重点是本机 Android 工具链与原生工程同步，而不是原生 UI 迁移
- 文档存在版本漂移：`README.md` / `s.md` 仍写 `React 18 + Capacitor 7`，实际代码已经升到 `React 19 + Capacitor 8`
- 当前已证明 SDK、模拟器和 AVD 都可用；剩余硬阻塞是 Gradle/Capacitor 8 明确要求 `Java 21`，而本机当前默认 `JAVA_HOME` 仍是 `Java 17`
- 当前训练流程是：开始训练 -> 热身 -> 按 `activeSession.currentExerciseIndex` 顺序推进动作 -> 放松
- 这次需求更像“允许在 workout 阶段点任意动作卡片，直接把该动作切为当前训练动作”，而不是新开单动作 session
- 允许跳转后，旧的“按索引判断 past/future”视觉语义会误导用户，所以已改为“当前动作 / 已完成动作 / 普通动作”区分
- 当前 release 命令已能产出 `googleRelease` 与 `chinaRelease` APK，但因为没有 release keystore / signingConfig，产物是 `unsigned.apk`

## 验证清单
- [x] `adb devices` 可见模拟器
- [x] `npm run build` 成功
- [x] `npx cap sync android` 成功
- [x] `./gradlew :app:assembleGoogleDebug` 或等价 debug 任务成功
- [x] App 已安装到模拟器并可启动到首页

## Review
- 关键根因不是项目代码，而是 Capacitor 8 / 生成的 Android 工程要求 `Java 21`，而本机默认 `JAVA_HOME` 指向 `Java 17`
- 本机已经存在可复用的 `Java 21`：`/Users/memphis/.gradle/jdks/eclipse_adoptium-21-aarch64-os_x.2/jdk-21.0.7+6/Contents/Home`
- 通过该 JDK 成功完成 `./gradlew :app:assembleGoogleDebug --no-daemon`
- 通过该 JDK 成功完成 `./gradlew :app:installGoogleDebug --no-daemon`
- 模拟器复用 `GymRe_API_36`，`adb` 已识别设备，App 已能正常运行
- 文档仍有版本漂移：`README.md` / `s.md` 里还有 `React 18 + Capacitor 7`，但代码实际已是 `React 19 + Capacitor 8`
- 下一步把这些已验证路径固化到用户 shell 配置里，避免后续每次重新探测
- 已新增共享环境文件 `/Users/memphis/.config/shell/android-env.sh`
- `~/.zshrc` 与新建的 `~/.zprofile` 都已接入该环境文件，覆盖旧的 `openjdk@17` Android 配置
- 在干净的 `zsh -lc` 与 `zsh -ic` 进程里都已验证：`JAVA_HOME` 指向 Java 21，`adb` / `emulator` 可直接命中，`GYMRE_ANDROID_AVD_NAME=GymRe_API_36`
- 已输出 host 侧说明文档：`/Users/memphis/docs/android-env-mac.md`
- 新增了训练页动作切换 helper：`src/utils/workoutNavigation.ts`
- 新增了最小回归测试：`tests/workout-navigation.test.ts`
- `Home.tsx` 现在在 `workout` 阶段支持点击任意动作卡片，将其切换为当前训练动作
- 训练页新增“可点击任意动作直接切换训练”的提示，并为当前动作加了状态标识
- 已移除不适合该需求的“past/future 按索引置灰”逻辑，避免跳转后把未练动作误显示成已过去
- 本轮验证已完成：`node --test tests/workout-navigation.test.ts`、`npm run build`、`npx cap sync android`、`./gradlew :app:installGoogleDebug --no-daemon`
- 已完成 release 验证：`./gradlew :app:assembleGoogleRelease :app:assembleChinaRelease --no-daemon`
- 已确认 release 产物：
- `android/app/build/outputs/apk/google/release/app-google-release-unsigned.apk`
- `android/app/build/outputs/apk/china/release/app-china-release-unsigned.apk`
- 已确认两份 release APK 当前均未签名（`apksigner verify` 报 `DOES NOT VERIFY`）
- `README.md` 和 `s.md` 已更新为当前真实状态：React 19、Capacitor 8、Java 21、release flavor 命令、unsigned release 说明
- 用户已澄清“文本框”特指 `计划制定指南` 卡片，今后不要把这类术语误指到普通输入框上

## 归档链接
- 暂无

## 本轮结果
- [x] 训练 session 进入时会按最近一次同动作的历史负荷填充默认值，动作组模板负荷保持不变
- [x] 训练中新增了“临时更换动作组”入口，切换只作用于当前 session
- [x] 已在模拟器里用历史记录修改后的数据复核默认负荷回填

## 本轮微调
- [x] 删除训练页顶部“训练中可点击任意动作”的提醒
- [x] 周计划页底部增加随机 tips
- [x] 将“计划制定指南”从编辑页移到动作组列表页底部

## 首页与训练页活化
- [x] 首页开始训练卡改为直接启动按钮，去掉重复的开始训练提示
- [x] 训练页在当前品牌色基础上增加阶段色与状态层次
- [x] 首页开始按钮外框收成正方形启动卡，按钮保留呼吸动效
- [x] 首页启动区去掉外框，改成宽区域内的常驻呼吸按钮

## 动作视频导入
- [x] 扫描 `/Volumes/Movies/video` 并筛出可对应单一动作的教程视频
- [x] 生成 GIF 资产并扩充动作库条目
- [x] 在训练页、动作组编辑页、动作库页添加 GIF 播放按钮
- [x] 补充导入 / 播放 / 设备验证

## 本轮结果
- [x] 导入了 31 个 GIF 预览
- [x] 新增了 16 个动作条目
- [x] 训练页、动作组编辑页、动作库页都已能对有 GIF 的动作展示播放按钮

## GIF 复筛目录
- [x] 将其余未导入视频全部转换为 GIF
- [x] 输出到 `public/exercise-gifs/manual-review/`
- [x] 生成 `manifest.csv` 供手工筛选
- [x] 本批次共生成 92 个 review GIF

## public/se 处理
- [x] 已检查 `public/se/` 目录
- [x] 其中动作均与现有动作重复，未新增动作条目
- [x] 重复动作的 GIF 已恢复到现有公开资源目录

## public/we 导入
- [x] 已检查 `public/we/` 目录
- [x] 跳过与现有动作重复的 GIF
- [x] 新增 4 个动作与对应 GIF
- [x] 资源已落到 `public/exercise-gifs/`

## 动作部位校正
- [x] 复核动作与训练部位对应关系
- [x] 修正明显错误的 `core` / `legs` / `shoulders` 标注
- [x] 保留权威资料支持的主训练部位

## GIF 复筛目录（剩余）
- [x] 对照源视频目录与当前项目已导入文件排除已用视频
- [x] 将剩余未加入视频全部转成 GIF
- [x] 输出到 `public/exercise-gifs/manual-review-remaining/`
- [x] 生成 `manifest.csv` 供手工筛选
- [x] 本批次共生成 92 个 review GIF

## 本轮结果
- [x] 首页临时动作组覆盖只生效一次，开始训练后自动消费
- [x] 所有数字输入改为可清空编辑态，并在失焦时归一化

## Review
- 临时计划已从周计划中解耦，只做当天一次性覆盖。
- 数字输入统一改为字符串草稿态，空值可以直接清空后再输入。

## 本轮规划
- [x] 已完成动作组编辑页与训练页拖拽排序的设计稿
- [x] 按 spec 完成动作组编辑页与训练页拖拽排序实现

## 拖拽排序
- [x] 实现拖拽排序基础 helper
- [x] 接入训练页的 session 顺序拖拽
- [x] 接入动作组编辑页的模板顺序拖拽
- [x] 更新文档并做模拟器验证

## Review
- 拖拽排序只用了一个共享 reorder helper，编辑页改模板，训练页只改当前 session。
- 训练页拖拽后的 currentExerciseIndex 已按当前对象重新定位，重复 exerciseId 也不会错位。

## 发行版
- [x] 已刷新 Web 构建产物

## 公开版 UI 预览
- [ ] 固化公开版基线，确保拖拽排序在公开分支中保持可用
- [x] 创建 3 个独立的 web-only 视觉工作区，分别对应 `Precision Cyan`、`Soft Studio`、`Monochrome Cyan`
- [ ] 在三套分支中分别优化静态页面、交互过场和统计图表展示
- [x] 启动本地预览并对比三种视觉结果
- [ ] 让用户选定一种后，再收敛为最终公开版
- [x] 已生成并校验 release APK

## 公开版 UI 预览 - 结果
- 三个预览已在 Chrome 中打开，端口分别是 `4173`、`4174`、`4175`

## 统计配色
- [x] 将统计页图表和统计卡改成更克制的彩色 palette，避免黑/灰主导
- [x] 重新构建 `public-ui-monochrome-cyan` 并在浏览器里复核 `stats` 页

## 统计配色 - 主线对照
- [x] 将 `public-ui-monochrome-cyan` 的 `stats` 回退到主线原始配色，方便对比效果

## Review
- `stats` 页的柱状图、折线图和圆环图现在都切到蓝绿暖色系，不再使用黑灰作为主视觉
- `stats` 页已按主线原始配色重新挂回去，当前预览用于比较这套原始品牌色在公开版 UI 中的实际效果

## 本轮首页净时长图标化
- [x] 将训练卡右侧净时长改为图标化展示
- [ ] 重新构建并在浏览器里复核右侧时间徽记的尺寸和右对齐

## 本轮首页净时长框内对齐
- [x] 将净时长放回训练卡框内并改成绝对定位右对齐
- [ ] 重新构建并在浏览器里复核其居中右对齐效果

## 本轮首页标题居中
- [x] 将“当前训练中”和动作名称在训练卡头部垂直居中对齐
- [ ] 重新构建并在浏览器里复核标题行视觉中心

## 本轮净时长图标替换
- [x] 将净时长图标改成更简洁的时钟样式
- [ ] 重新构建并在浏览器里复核图标视觉重量

## 本轮 set 完成态切换
- [x] 完成后先显示勾，1 秒后自动切到净时间
- [ ] 重新构建并在浏览器里复核 set 状态切换节奏

## 本轮 set 最终态收口
- [x] 最终状态只保留净时间，不再显示勾符号
- [ ] 重新构建并在浏览器里复核最终态显示

## 本轮净时间字号对齐
- [x] 将 set 里的净时间字号提到和左侧负荷数字同级
- [ ] 重新构建并在浏览器里复核字号对齐效果

## 本轮净时间字体收口
- [x] 让净时间字体和左侧负荷数字一致，并去掉加粗
- [ ] 重新构建并在浏览器里复核字体一致性

## 本轮完成卡文案和排布
- [x] 将完成卡四个指标改成一行四列等宽分布
- [x] 将“总消耗”改成“消耗”
- [x] 重新构建并在浏览器里复核完成卡排布和文案

## 本轮总结卡收口
- [x] 将首页训练完成总结卡改成一行四列等宽分布
- [x] 将总结卡中的“总消耗”收成“消耗”
- [x] 重新构建并在浏览器里复核首页总结卡

## 本轮总结卡翻译修复
- [x] 补齐 `home.calories` 翻译键，避免页面露出原始 key
- [x] 重新构建并在浏览器里复核总结卡文案

## 本轮动作卡净时长行内化
- [x] 将今日训练动作卡里的净时长放到和最大负荷同一行
- [x] 重新构建并在浏览器里复核净时长居中与对齐

## 本轮统计页图表交互收口
- [x] 让趋势图、1RM 图、训练部位分布图的 tooltip 只显示数值和单位
- [x] 关闭三张图的 accessibility layer，去掉点击时的蓝色选中外框
- [x] 在浏览器里复核趋势图 tooltip、饼图 tooltip 和图表外框状态
- [x] 通过 `npm run build`

## Review
- 趋势图 tooltip 现在只显示 `104 kcal` 这种数值 + 单位，不再显示默认标题或多余字段。
- 饼图同样收口到只显示数值，不再出现默认 tooltip 文案。
- 三张图的 SVG root 已不再带 `role` / `tabIndex`，蓝色选中外框被去掉；上面的 6 个方形按钮没有改动。

# 本轮 Web 拉起与状态确认
- [x] 阅读项目 README、待办和净时长相关设计/实现文档
- [x] 拉起本地开发服务并固定到 `http://127.0.0.1:5173/`
- [x] 用内置浏览器打开首页与统计页，确认页面可访问
- [x] 开始调整统计界面
- [x] 给总消耗趋势图补上和力量进程一致的纵坐标
- [x] 通过 `npm run build`
- [x] 在内置浏览器里复核统计页趋势图

## Review
- 当前 Web 已正常运行在 `http://127.0.0.1:5173/`，首页和统计页都能打开。
- 统计页当前基线是 6 个 summary 卡片：总次数、总时长、净时长、总消耗、完成组数、总训练容量。
- 总消耗趋势卡现在有左侧纵坐标和浅色网格，刻度只显示数字，不带单位。

## 本轮统计页 summary 卡三行化
- [x] 将统计页顶部 6 个 summary 卡的内容拆成三行
- [x] 重新构建并在内置浏览器里复核三行布局

## Review
- 6 个 summary 卡现在统一为“标题 / 数值 / 单位”三行，单位不再和数值挤在同一行。
- `总次数` 和 `完成组数` 也补上了单位行，和其它卡保持一致。

## 本轮统计页 summary 卡竖直居中
- [x] 将统计页顶部 6 个 summary 卡的内容在卡片内竖直居中
- [x] 将 6 个 summary 卡的标题加粗
- [x] 重新构建并在内置浏览器里复核竖直居中样式

## Review
- 6 个 summary 卡现在在卡片内竖直居中，横向对齐保持原样。
- 标题字重已经加粗，和数值、单位形成更清晰的层级。

## 本轮统计页图表框线收口
- [x] 关闭统计页下方趋势、力量进程、训练部位分布三张图的焦点/选中框
- [x] 重新构建并在内置浏览器里复核三张图的点击状态

## Review
- 三张图现在点击后不会再冒出外框，保留了 tooltip / 选中数据表现。
- 这次只收口图表交互框线，没有改动图表数据或配色。

## 本轮力量进程下拉收口
- [x] 定位力量进程下拉的数据来源
- [x] 仅保留存在有效 1RM 数据的动作
- [x] 重新构建并在浏览器里复核下拉选项

## 本轮力量进程横向选择条
- [x] 将力量进程动作选择改为横向滑动 chips
- [x] 将选择条移动到力量进程卡片下部
- [x] 重新构建并在浏览器里复核横向选择条样式

## Review
- 力量进程动作选择现在放在卡片底部，视觉上和顶部时间范围选择一致，都是可横向滑动的 pill 条。
- 这个区域现在更适合移动端浏览，不再占用卡片标题右侧的空间。

## 本轮范围选择条下移
- [x] 将统计页时间范围选择条从第一个 summary 卡下移到趋势卡下部
- [x] 重新构建并在浏览器里复核新位置

## Review
- 时间范围选择条现在位于“总消耗(kcal)趋势”卡片底部，不再插在 summary 卡区里。
- 横向 pill 样式和前面的力量进程选择条保持一致，滚动条也已隐藏。

## 本轮范围选择条简化
- [x] 将时间范围选项改为水平等距分布
- [x] 取消外框，只保留轻量选中态
- [x] 重新构建并在浏览器里复核简化后的视觉效果

## Review
- 时间范围选项现在水平等距铺开，外层框已去掉，页面更干净。
- 选中态保留了轻量蓝色胶囊，不影响阅读，也不会再抢 summary 区的视觉重心。

## 本轮力量进程外框收口
- [x] 取消力量进程选择条外框
- [x] 保留横向滚动选择
- [x] 重新构建并在浏览器里复核无外框效果

## Review
- 力量进程选择条现在没有外框，只保留横向滚动的选项文本和轻量选中态。
- 选项数量变多时，用户可以左右滑动查看，不会被一个框限制住可视范围。

## 本轮 Android 安装
- [x] 编译 web 产物
- [x] 执行 `npx cap sync android`
- [x] 启动 `GymRe_API_36` 模拟器并安装 `app-google-debug.apk`
- [x] 通过 `am start` 拉起 `com.gymre.app/.MainActivity`

## Review
- 当前模拟器里已经是最新 web 内容，可直接测试统计页。
- 安装包是 `android/app/build/outputs/apk/google/debug/app-google-debug.apk`。

## 本轮庆祝弹窗收口
- [x] 将首页庆祝弹窗中间 4 个统计卡改成两行布局
- [x] 保持其他弹窗内容不变
- [x] 重新构建并复核该弹窗

## Review
- 首页庆祝弹窗的 4 个统计卡现在是两行布局，更适合窄屏查看。
- 只改了 `CelebrationOverlay` 的卡片栅格，弹窗其余文案和按钮都没动。

## 本轮首页完成页收口
- [x] 将首页完成页上方 4 个统计卡改成两行均布
- [x] 重新构建并复核完成页布局

## Review
- 首页完成页上方的 4 个统计卡现在是两行均布，和你发的参考一致。
- 这次只动了完成页蓝色总结卡，不影响首页庆祝弹窗和其它页面。

## 本轮 tips 翻译跟随
- [x] 将首页完成页提示语改成翻译键
- [x] 补齐中英文提示文案
- [x] 重新构建并复核英文提示语

## Review
- 首页完成页提示语已经从硬编码中文改成 `home.finishTip`，中英文文案都已补齐。
- 计划页 footer quote 仍然走翻译键，整体 tip 体系现在都在跟随语言选择。
- 设置页切换语言后，首页完成页和计划页的 tip 都会跟着变化。

# 本轮发行版 APK
- [x] 重新编译 Google 发行版 APK
- [x] 确认签名指纹与 `/Volumes/code/app-google-release1.2.0.apk` 一致
- [x] 复制到稳定路径并提供给真机测试

## Review
- 新的 Google release APK 已按现有 release keystore 重新编译，签名指纹与 `/Volumes/code/app-google-release1.2.0.apk` 完全一致。
- 产物已复制到 `/Volumes/code/app-google-release1.2.0-signed.apk`，可直接用于真机安装测试。

# 本轮训练弹窗居中
- [x] 定位手机端更换本次动作组弹窗贴底的原因
- [x] 将训练相关弹窗改为手机端也垂直居中
- [ ] 构建并同步到安卓模拟器
- [ ] 在模拟器里复核修改动作弹窗与更换动作组弹窗

## Review
- 待完成。

# 本轮发行版同步
- [ ] 重新编译发行版 APK
- [ ] 复制到稳定测试路径
- [ ] 提交并推送到 GitHub

## Review
- 待完成。

# 本轮 Remotion 竖版视频重新生成
- [x] 修复 `/Users/memphis/code/gymre/remotion/src/GymRePromo.tsx` 中断的损坏代码
- [x] 将用户提供的配乐 `/Users/memphis/Downloads/temp/ComfyUI_00004_.mp3` 拷贝并重命名为 `remotion/public/bgm.mp3`
- [x] 渲染中文版视频 `gymre-intro.mp4` 并放置于 `/Users/memphis/Downloads/video/`
- [x] 渲染英文版视频 `gymre-intro-en.mp4` 并放置于 `/Users/memphis/Downloads/video/`
- [x] 验证输出视频文件完整性

## Review
- 修复了 `GymRePromo.tsx` 页面源码中由于日志截断造成的代码残缺。
- 拷贝了用户提供的 ComfyUI 配乐 `ComfyUI_00004_.mp3` 到 Remotion 的 public 目录下作为 `bgm.mp3`。
- 以 `--concurrency=1` 及本地 Chrome 为执行参数，成功渲染并导出了 9:16 中英文两版竖版视频，文件已完整落盘在 `/Users/memphis/Downloads/video/`，体积分别为 5.9MB 与 5.8MB。
