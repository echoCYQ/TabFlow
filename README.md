# TabFlow - 智能标签管理器

> 一款功能强大的 Chrome 标签页管理扩展，替代 Chrome 默认新标签页，集标签管理、快速切换、待办事项、日历、天气、代理管理于一体。

![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-blue) ![Manifest](https://img.shields.io/badge/Manifest-V3-green) ![License](https://img.shields.io/badge/License-MIT-yellow)
<img width="2056" height="1172" alt="image" src="https://github.com/user-attachments/assets/8a835c61-7f1a-4551-8871-341f1cad6faa" />

---



## 功能特性

### 1. 新标签页仪表盘

打开新标签页即可进入 TabFlow 仪表盘，全面掌控浏览器状态：

- **实时时钟与问候语** — 右上角显示当前时间、日期，根据时段智能问候
- **标签统计** — 实时显示当前打开的标签数、窗口数、域名数
- **实时搜索** — 支持按标题、URL、域名搜索标签页和收藏夹
- **时间段筛选** — 按 5分钟 / 10分钟 / 30分钟 / 1小时 / 今天 快速过滤标签

### 2. 多维度标签视图

左侧边栏提供多种标签分组视图，一键切换：

| 视图 | 说明 |
|------|------|
| 首页 | 综合仪表盘：天气、今日统计、音频控制、待办、日历 |
| 全部标签 | 平铺展示所有打开的标签页 |
| 按域名 | 按网站域名自动分组，侧边栏显示域名列表 |
| 按时间 | 按打开时间分组（5分钟/10分钟/30分钟/1小时/更早） |
| 按窗口 | 按浏览器窗口分组显示 |
| 按标签组 | 与 Chrome 原生标签组同步显示 |
| 收藏夹 | 浏览和管理 Chrome 书签，支持按文件夹/域名查看 |

### 3. 快速切换（快捷键唤起）

类似系统 Alt+Tab 的标签页快速切换器：

- 按下快捷键（默认 `Alt+1`）弹出页面内覆盖层，无独立窗口
- **缩略图预览** — 后台自动截图缓存，每个标签显示页面缩略图
- **键盘导航** — ↑↓ 选择、Enter 切换、Esc 关闭、数字键 1-9 快速跳转
- 松开修饰键自动关闭并切换（可在设置中关闭此行为）
- 支持搜索过滤标签

<img width="1250" height="652" alt="image" src="https://github.com/user-attachments/assets/70a9957b-535d-48d0-aa81-836e7383ac1f" />


### 4. 待办事项

内置功能完整的待办清单：

- 添加、编辑、删除、完成待办
- **优先级** — 高 / 中 / 低三级优先级，彩色标记
- **分类** — 工作、生活、学习、其他，支持自定义分类
- **重复任务** — 支持每天/每周/每两周/每月/每年重复
- **子任务** — 支持父子任务层级结构
- **筛选与排序** — 按状态、分类、时间、优先级、颜色多维筛选
- **批量操作** — 批量选择、批量完成/删除
- 首页待办小组件 + 侧边栏待办计数徽章
<img width="312" height="707" alt="image" src="https://github.com/user-attachments/assets/8d4d9c73-edc4-46e1-bff0-c604543ec4ac" />
<img width="2054" height="1164" alt="image" src="https://github.com/user-attachments/assets/3edf3e8c-82a0-4e67-9e6f-ad1205c74f5e" />



### 5. 日历与日程

内置日历系统，管理你的时间安排：

- 月视图 / 周视图切换
- **本地日程** — 创建带颜色、时间、备注的日程事件
- **iCal 订阅** — 支持订阅外部 .ics 日历链接，自动同步事件
- 首页日程摘要小组件（可设置显示 1/3/7/14 天）
- 待办事项与日历联动显示
  <img width="2055" height="1168" alt="image" src="https://github.com/user-attachments/assets/150be959-0df6-4266-b3a4-4492d206effc" />
<img width="2056" height="1167" alt="image" src="https://github.com/user-attachments/assets/00b2dcce-6741-4b9a-951e-276859125c9a" />

### 6. 天气模块

- 设置城市后自动获取实时天气（温度、湿度、风速、体感温度）
- 日出日落时间、未来天气预报
- 可配置刷新间隔（15分钟/30分钟/1小时/3小时）
- 首页天气卡片，可开关显示
<img width="2056" height="1171" alt="image" src="https://github.com/user-attachments/assets/3bc0bc5b-4f0d-415e-b4ad-9ffeabf9c4ea" />
<img width="2056" height="1167" alt="image" src="https://github.com/user-attachments/assets/dd5c974b-c601-4130-a3e9-49d59e3c0ea1" />


### 7. 音频控制面板

- 检测浏览器中正在播放音频的标签页
- 显示正在播放的媒体信息
- 播放/暂停、上一个/下一个控制
- 顶栏音频播放指示器（动态均衡器动画）

### 8. 今日浏览统计

- 今日浏览页面数、打开标签数
- 最常访问网站排行
- 基于 Chrome History API 实时统计

### 9. 代理管理

内置轻量级代理管理器（类似 SwitchyOmega）：

- 添加 HTTP / HTTPS / SOCKS4 / SOCKS5 代理配置
- 支持 PAC 脚本和规则切换模式
- **一键切换** — 工具栏弹窗快速切换代理
- **自动匹配** — 按域名规则自动选择代理（通配符匹配）
- 导入 SwitchyOmega 配置、导出配置备份
- 代理状态实时显示

### 10. 个性化外观

- **22 套主题配色** — 深色/浅色/炫彩风格任选（靛蓝紫、赛博蓝、潮流粉、森林绿、极地蓝、猫眼紫、落日橙、纯白、纯黑等）
- **圆角风格** — 圆角 / 胶囊 / 直角三种卡片风格
- **布局调节** — 卡片大小（紧凑/标准/宽松）、间距、每行列数
- **背景粒子** — 可开关的动态粒子背景效果
- 中英文双语界面

### 11. 标签操作

- 点击卡片切换标签、悬浮显示关闭按钮
- **拖拽移动** — 拖拽标签跨窗口移动、调整顺序
- **重复标签检测** — 自动高亮标记重复打开的标签页
- 关闭全部 / 关闭该组 / 关闭窗口
- 收藏夹一键打开全部

### 12. 数据备份

- 一键导出全部数据（待办、设置、自定义分类等）为 JSON 文件
- 从备份文件还原全部数据
- 每日自动备份（保存至下载目录）

---

## 安装方法

### 第一步：下载

点击本页面右上角的 **「Code」** 按钮 → 选择 **「Download ZIP」**，下载项目压缩包。

> 或者使用 git 克隆：
> ```bash
> git clone https://github.com/你的用户名/TabTools.git
> ```

### 第二步：解压

将下载的 `TabTools-main.zip` 解压到任意目录，例如：

- Windows: `D:\Extensions\TabTools`
- macOS: `/Users/你的用户名/Downloads/TabTools`

### 第三步：打开 Chrome 扩展管理页面

在 Google Chrome 浏览器地址栏输入：

```
chrome://extensions/
```

按回车打开扩展程序管理页面。
<img width="590" height="296" alt="image" src="https://github.com/user-attachments/assets/8b10b320-af77-4a92-8d5e-18923e06d90e" />


### 第四步：开启开发者模式

点击页面 **右上角** 的 **「开发者模式」** 开关，将其打开。

### 第五步：加载扩展

点击左上角出现的 **「加载已解压的扩展程序」** 按钮，在弹出的文件选择器中选择刚才解压的 **TabTools 文件夹**（包含 `manifest.json` 的那个目录），点击「选择文件夹」。
<img width="2051" height="553" alt="image" src="https://github.com/user-attachments/assets/1aa0a6dd-5c16-44bc-80ab-35c85b3b0c48" />


### 第六步：完成

- 扩展卡片出现在扩展列表中，工具栏出现 TabFlow 图标
- 打开任意 **新标签页** 即可看到 TabFlow 仪表盘

> 如果工具栏没有显示图标，点击工具栏的拼图按钮，将 TabFlow 固定到工具栏。
<img width="351" height="583" alt="image" src="https://github.com/user-attachments/assets/60db2d61-86f9-43bf-aa30-7da7cb0d193d" />


---

## 更新扩展

下载新版本并解压覆盖原文件夹后：

1. 打开 `chrome://extensions/`
2. 找到 **TabFlow** 卡片
3. 点击卡片上的 **刷新按钮**（圆形箭头图标）
4. 重新打开新标签页即可生效

---

## 快捷键设置

默认快捷键为 **Alt+1**（快速切换标签页），可自定义修改：

1. 打开 `chrome://extensions/shortcuts`
2. 找到 **TabFlow → 快速切换标签页**
3. 点击输入框，按下想要的快捷键组合

也可以在 TabFlow 设置面板中点击 **「修改快捷键」** 按钮直接跳转。

> **注意**：`Ctrl+Tab`、`Alt+Tab` 等系统级快捷键无法被扩展覆盖。推荐使用 `Alt+S`、`Ctrl+Shift+Space` 等未被占用的组合键。

---

## 操作说明

| 操作 | 方式 |
|------|------|
| 切换到标签 | 点击标签卡片 |
| 关闭标签 | 悬浮后点击 × 按钮 |
| 跨窗口移动标签 | 拖拽标签到目标窗口分组 |
| 调整标签顺序 | 拖拽标签到目标位置 |
| 搜索标签 | 在搜索框中输入关键词 |
| 筛选时间段 | 点击顶部时间按钮 |
| 切换视图 | 点击左侧边栏按钮 |
| 打开设置 | 点击左侧边栏底部「设置」 |
| 快速切换标签 | 按 Alt+1（默认快捷键） |
| 切换代理 | 点击工具栏 TabFlow 图标 |

---

## 项目结构

```
TabTools/
├── manifest.json            # 扩展配置（Manifest V3）
├── newtab.html              # 新标签页主页面
├── popup.html               # 工具栏弹窗（代理快切）
├── switcher.html            # 快速切换器（降级弹窗模式）
├── css/
│   ├── newtab.css           # 新标签页样式（含主题系统）
│   ├── popup.css            # 弹窗样式
│   └── switcher-inject.css  # 切换覆盖层样式
├── js/
│   ├── background.js        # 后台服务（截图缓存、代理、消息通信）
│   ├── newtab.js            # 新标签页主逻辑
│   ├── todo.js              # 待办事项模块
│   ├── calendar.js          # 日历模块
│   ├── popup.js             # 弹窗逻辑
│   ├── switcher.js          # 快速切换器逻辑
│   └── switcher-overlay.js  # 注入式覆盖层
├── icons/                   # 扩展图标
└── images/                  # 收款码图片
```

---

## 技术栈

- Chrome Extension **Manifest V3**
- 原生 JavaScript（零框架依赖，轻量高效）
- CSS Grid + CSS 自定义属性（主题系统）
- `chrome.scripting` API（覆盖层注入）
- `chrome.tabs.captureVisibleTab`（标签缩略图截取）
- `chrome.proxy` API（代理管理）
- IndexedDB（待办数据持久化）

---

## 请作者喝咖啡

如果 TabFlow 对你有帮助，欢迎扫码支持作者~

| 微信支付 | 支付宝 |
|:---:|:---:|
| ![微信支付](images/wechat-pay.jpg) | ![支付宝](images/alipay.jpg) |

> 感谢大家的支持，是我源源不断的动力！你的每一份鼓励，都会让我更有精力为大家带来更好的体验与功能~

---

## 许可证

[MIT](LICENSE)

---

## 反馈与贡献

- 遇到问题或有功能建议，欢迎提交 **Issue**
- 欢迎提交 **Pull Request** 参与共建
