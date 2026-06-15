# Style Guide — 个人学业成长管理系统

> 版本：1.0  
> 日期：2026-06-14  
> 风格方向：Soft Pastel Editorial（柔和粉彩编辑风）  
> 灵感来源：Margins / reading app 杂志式交互

---

## 1. 设计哲学

本产品不是冰冷的数据管理工具，而是一本关于用户学业成长的个人杂志。视觉语言的核心目标是：**让记录成长变成一件愉悦的事**。

设计遵循以下原则：

- **温暖优先于效率** —— 配色和排版传递情感温度，而非追求信息密度最大化
- **留白是内容的一部分** —— 大量空白区域让信息有呼吸感，降低认知负担
- **手绘感传递人的痕迹** —— 图标和装饰元素保留不完美的人工质感，区别于机器生成的精确
- **克制使用色彩** —— 整个界面只用 3-4 种颜色，通过明度层次而非色相变化建立层级

---

## 2. 色彩系统

### 2.1 主色板

| 角色 | 色值 | 用途 |
|------|------|------|
| **Background** | `#FAF8F5` | 页面主背景，温暖奶油白 |
| **Surface** | `#F5F3F0` | 卡片、表单、列表项背景 |
| **Surface Elevated** | `#FFFFFF` | 弹窗、下拉菜单、悬浮卡片 |
| **Ink Primary** | `#2A2A2A` | 标题、正文主文字 |
| **Ink Secondary** | `#6B6560` | 副标题、辅助说明文字 |
| **Ink Tertiary** | `#9A948E` | 占位符、禁用状态、时间戳 |
| **Accent Sage** | `#A8B5A0` | 主强调色，用于按钮、进度条、成功状态 |
| **Accent Rose** | `#C9A9A6` | 次强调色，用于标签、高亮、警告状态 |
| **Accent Warm** | `#D4C4B0` | 中性强调，用于分割线、边框、hover 背景 |
| **Border** | `#E5E0DA` | 卡片边框、分割线、输入框边框 |

### 2.2 色彩使用规则

- **背景层级**：Background → Surface → Surface Elevated，形成 3 层深度
- **文字层级**：Ink Primary 用于标题和正文 / Ink Secondary 用于副标题和说明 / Ink Tertiary 用于占位符和禁用
- **强调色使用**：Accent Sage 用于主要操作（提交按钮、进度条、选中状态）/ Accent Rose 用于次要操作（标签、徽章、删除确认）/ Accent Warm 仅用于装饰性元素
- **禁止**：不使用纯黑 `#000000` 和纯白 `#FFFFFF` 作为主色；不使用饱和度高的颜色（如纯红、纯蓝）；不使用渐变

### 2.3 暗色模式（可选扩展）

| 角色 | 色值 |
|------|------|
| Background Dark | `#2A2826` |
| Surface Dark | `#363432` |
| Ink Primary Dark | `#F5F3F0` |
| Ink Secondary Dark | `#B5B0AA` |
| Accent Sage Dark | `#8FA088` |
| Accent Rose Dark | `#B89390` |

---

## 3. 字体系统

### 3.1 字体选择

| 用途 | 字体 | 备选 |
|------|------|------|
| **Display / 标题** | Crimson Pro | Georgia, Times New Roman |
| **Body / 正文** | Instrument Sans | Helvetica Neue, Arial, system-ui |
| **Mono / 数据** | JetBrains Mono | Consolas, monospace |

### 3.2 字号规范

| 层级 | 字体 | 字号 | 字重 | 行高 | 字间距 | 用途 |
|------|------|------|------|------|--------|------|
| **H1** | Crimson Pro | 32px | 700 | 1.2 | -0.02em | 页面大标题 |
| **H2** | Crimson Pro | 24px | 700 | 1.3 | -0.01em | 区块标题 |
| **H3** | Crimson Pro | 20px | 600 | 1.3 | 0 | 卡片标题 |
| **H4** | Instrument Sans | 16px | 700 | 1.4 | 0.01em | 小标题、标签 |
| **Body** | Instrument Sans | 14px | 400 | 1.7 | 0.01em | 正文段落 |
| **Body Small** | Instrument Sans | 13px | 400 | 1.6 | 0.01em | 辅助说明 |
| **Caption** | Instrument Sans | 12px | 400 | 1.5 | 0.02em | 时间戳、元信息 |
| **Data Large** | Crimson Pro | 48px | 700 | 1.1 | -0.03em | GPA 大数字展示 |
| **Data Medium** | JetBrains Mono | 18px | 500 | 1.3 | 0 | 学分、百分比数据 |

### 3.3 字体使用规则

- **标题与正文混排**：Crimson Pro 用于所有标题和展示性数字，Instrument Sans 用于所有正文和 UI 标签。两者形成衬线/无衬线的经典杂志对比
- **大数字展示**：GPA、学分等核心数据使用 Crimson Pro 48px 加粗，营造杂志封面般的视觉冲击力
- **数据对齐**：所有数字使用 JetBrains Mono，保证等宽对齐（如成绩列表中的分数列）
- **禁止**：正文中不使用 Crimson Pro；标题中不使用 Instrument Sans；不使用斜体作为强调（改用字重变化）

---

## 4. 间距系统

### 4.1 基础单位

基础间距单位为 **8px**，所有间距值均为 8 的倍数。

### 4.2 间距规范

| 令牌 | 值 | 用途 |
|------|-----|------|
| **space-1** | 4px | 图标与文字间距、紧凑内边距 |
| **space-2** | 8px | 表单元素间距、按钮内边距 |
| **space-3** | 12px | 列表项间距、卡片内边距 |
| **space-4** | 16px | 标准组件间距、区块内边距 |
| **space-5** | 24px | 卡片之间间距、表单区块间距 |
| **space-6** | 32px | 页面区块间距 |
| **space-7** | 48px | 大区块分隔 |
| **space-8** | 64px | 页面顶部/底部留白 |

### 4.3 布局规则

- **页面边距**：左右 48px（space-8），上下 32px（space-6）
- **卡片内边距**：24px（space-5）
- **卡片间距**：24px（space-5）
- **表单字段间距**：16px（space-4）
- **信息密度**：每屏不超过 3 个主要信息区块，保持大量留白

---

## 5. 圆角系统

| 令牌 | 值 | 用途 |
|------|-----|------|
| **radius-sm** | 6px | 按钮、输入框、小标签 |
| **radius-md** | 10px | 卡片、列表项、弹窗 |
| **radius-lg** | 16px | 大卡片、模态框 |
| **radius-full** | 9999px | 圆形按钮、头像、徽章 |

**规则**：卡片使用 radius-md（10px），按钮使用 radius-sm（6px），避免直角和过大圆角。

---

## 6. 阴影系统

本产品**不使用阴影**建立层级。层级通过背景色差异（Background → Surface → Surface Elevated）和边框（Border）来表达。

如需在特殊场景使用阴影（如悬浮提示），使用极轻微的阴影：

```
box-shadow: 0 2px 8px rgba(42, 42, 42, 0.06);
```

---

## 7. 组件规范

### 7.1 按钮

**Primary Button（主按钮）**
- 背景：Accent Sage `#A8B5A0`
- 文字：Surface Elevated `#FFFFFF`
- 字体：Instrument Sans 14px / 700
- 内边距：12px 24px
- 圆角：radius-sm（6px）
- Hover：背景色加深至 `#96A58E`
- Active：背景色加深至 `#84947C`

**Secondary Button（次按钮）**
- 背景：Surface `#F5F3F0`
- 文字：Ink Primary `#2A2A2A`
- 边框：1px solid Border `#E5E0DA`
- 其余同 Primary

**Ghost Button（幽灵按钮）**
- 背景：transparent
- 文字：Ink Secondary `#6B6560`
- Hover：背景变为 Surface `#F5F3F0`

### 7.2 输入框

- 背景：Surface Elevated `#FFFFFF`
- 边框：1px solid Border `#E5E0DA`
- 圆角：radius-sm（6px）
- 内边距：12px 16px
- 字体：Instrument Sans 14px / 400
- 占位符颜色：Ink Tertiary `#9A948E`
- Focus：边框变为 Accent Sage `#A8B5A0`，外框 2px 浅色描边 `rgba(168, 181, 160, 0.2)`
- 错误：边框变为 Accent Rose `#C9A9A6`

### 7.3 卡片

- 背景：Surface `#F5F3F0`
- 边框：1px solid Border `#E5E0DA`
- 圆角：radius-md（10px）
- 内边距：24px（space-5）
- Hover：背景微变为 `#F0EEEB`，过渡 200ms ease

### 7.4 标签/徽章

- 背景：Accent Sage 15% 透明度 `rgba(168, 181, 160, 0.15)`
- 文字：Accent Sage `#A8B5A0`
- 字体：Instrument Sans 12px / 600
- 内边距：4px 10px
- 圆角：radius-full

**Rose 变体（用于警告/特殊标签）**
- 背景：Accent Rose 15% 透明度
- 文字：Accent Rose `#C9A9A6`

### 7.5 进度条

- 轨道背景：Border `#E5E0DA`
- 填充色：Accent Sage `#A8B5A0`
- 圆角：radius-full
- 高度：8px

### 7.6 列表项

- 背景：transparent
- 内边距：12px 16px
- 边框底部：1px solid Border `#E5E0DA`
- Hover：背景变为 Surface `#F5F3F0`
- 最后一项无底部边框

---

## 8. 图标风格

### 8.1 风格定义

- **线条风格**：2px 描边，无填充，圆角线帽
- **视觉质感**：手绘感线条（轻微的不规则感），非完美的几何矢量
- **尺寸**：标准 24x24px，小尺寸 20x20px，大尺寸 32x32px
- **颜色**：默认 Ink Secondary `#6B6560`，Hover 时变为 Ink Primary `#2A2A2A`

### 8.2 图标使用场景

| 场景 | 尺寸 | 颜色 |
|------|------|------|
| 导航 Tab 图标 | 24px | Ink Secondary，选中为 Accent Sage |
| 按钮内图标 | 20px | 与按钮文字同色 |
| 列表项图标 | 20px | Ink Secondary |
| 空状态装饰图标 | 48px | Accent Warm `#D4C4B0` |

### 8.3 图标来源

推荐使用以下图标库，按本风格进行统一调整：
- [Phosphor Icons](https://phosphoricons.com/)（选择 "Thin" 或 "Light" 权重）
- [Feather Icons](https://feathericons.com/)
- 自定义手绘风格图标（用于成长树、勋章等特殊元素）

---

## 9. 插画与装饰元素

### 9.1 风格定义

- **线条风格**：手绘铅笔/钢笔线条，1-2px 描边
- **无填充色**：纯轮廓线稿，或极淡的单色填充
- **颜色**：Ink Primary `#2A2A2A` 或 Accent Warm `#D4C4B0`
- **质感**：轻微的不规则感，模拟人手绘制而非机器生成

### 9.2 使用场景

| 元素 | 位置 | 尺寸 |
|------|------|------|
| 封面插画 | 登录页/欢迎页 | 视口宽度的 40-60% |
| 成长树 | 页面 2 中心区域 | 自适应容器，最小 200px |
| 勋章图标 | 页面 2 底部 | 48x48px |
| 空状态插画 | 各页面无数据时 | 120x120px |
| 装饰线条 | 标题下方、区块分隔 | 40-80px 宽，2px 高 |

---

## 10. 动效规范

### 10.1 缓动函数

| 名称 | 值 | 用途 |
|------|-----|------|
| **ease-default** | `cubic-bezier(0.4, 0, 0.2, 1)` | 通用过渡 |
| **ease-in** | `cubic-bezier(0.4, 0, 1, 1)` | 元素退出 |
| **ease-out** | `cubic-bezier(0, 0, 0.2, 1)` | 元素进入 |
| **ease-spring** | `cubic-bezier(0.34, 1.56, 0.64, 1)` | 弹性效果（勋章解锁） |

### 10.2 时长规范

| 场景 | 时长 |
|------|------|
| 按钮 Hover | 150ms |
| 卡片 Hover | 200ms |
| 页面切换 | 300ms |
| 弹窗出现/消失 | 250ms |
| 勋章解锁动画 | 600ms |
| 成长树生长动画 | 800ms |

### 10.3 动效原则

- **克制使用**：每个页面不超过 2 种动效类型
- **有目的性**：动效必须传达状态变化（如数据更新、页面切换），而非纯装饰
- **可关闭**：所有动效应支持通过系统设置关闭（`prefers-reduced-motion`）

---

## 11. 页面布局规范

### 11.1 页面 1：学业 GPA 与学分可视化

```
+------------------------------------------+
|  [Tab: 学业管理] [成长记录] [简历导出]    |
+------------------------------------------+
|                                          |
|  +------------------+  +----------------+|
|  | 课程录入表单      |  | GPA 大数字展示 ||
|  |                  |  |                ||
|  | 名称 [______]     |  |    3.72       ||
|  | 学分 [______]     |  |  基于 12 门课  ||
|  | 成绩 [______]     |  |                ||
|  | [+ 添加课程]      |  +----------------+|
|  +------------------+  +----------------+|
|  | 课程列表          |  | GPA 预测模拟   ||
|  | - 高等数学 4.0    |  | 假设分数 [___] ||
|  | - 线性代数 3.7    |  | 预测 GPA: 3.75||
|  +------------------+  +----------------+|
|                                          |
|  +------------------------------------+  |
|  | 学分进度 [=========>    ] 62.5%    |  |
|  | 已修 100 学分 / 共 160 学分         |  |
|  +------------------------------------+  |
+------------------------------------------+
```

### 11.2 页面 2：成长记录与激励

```
+------------------------------------------+
|  [Tab: 学业管理] [成长记录] [简历导出]    |
+------------------------------------------+
|  [竞赛] [实习] [科研]                     |
+------------------------------------------+
|  +-----------+  +--------------------+   |
|  | 录入表单   |  |                    |   |
|  | 名称 [__] |  |     成长树插画      |   |
|  | 时间 [__] |  |     (中心区域)      |   |
|  | 角色 [__] |  |                    |   |
|  | [+ 添加]  |  +--------------------+   |
|  +-----------+                            |
|  | 记录列表                              |
|  | - 数学建模竞赛 2025.06               |
|  +------------------------------------+  |
|  [勋章区] [全勤达人] [竞赛先锋] ...      |
+------------------------------------------+
```

### 11.3 页面 3：简历导出与智能评价

```
+------------------------------------------+
|  [Tab: 学业管理] [成长记录] [简历导出]    |
+------------------------------------------+
|  +--------------------+  +-------------+ |
|  | 简历预览            |  | 智能评价     | |
|  |                     |  |             | |
|  | 张三                |  | [学霸]       | |
|  | GPA: 3.72           |  | [实践达人]   | |
|  |                     |  |             | |
|  | 教育背景            |  | 综合评价     | |
|  | - 高等数学 95       |  | 你是一位...  | |
|  |                     |  +-------------+ |
|  | 实践经历            |                |
|  | - 数学建模竞赛      |                |
|  +--------------------+                |
|                                          |
|  [导出为 PDF]                            |
+------------------------------------------+
```

---

## 12. Qt 实现参考

### 12.1 QSS 样式表示例

```css
/* 全局背景 */
QMainWindow, QWidget {
    background-color: #FAF8F5;
    font-family: "Instrument Sans", "Helvetica Neue", sans-serif;
    color: #2A2A2A;
}

/* 主按钮 */
QPushButton#primary {
    background-color: #A8B5A0;
    color: #FFFFFF;
    font-size: 14px;
    font-weight: 700;
    padding: 12px 24px;
    border-radius: 6px;
    border: none;
}
QPushButton#primary:hover {
    background-color: #96A58E;
}
QPushButton#primary:pressed {
    background-color: #84947C;
}

/* 卡片 */
QFrame#card {
    background-color: #F5F3F0;
    border: 1px solid #E5E0DA;
    border-radius: 10px;
    padding: 24px;
}

/* 输入框 */
QLineEdit {
    background-color: #FFFFFF;
    border: 1px solid #E5E0DA;
    border-radius: 6px;
    padding: 12px 16px;
    font-size: 14px;
    color: #2A2A2A;
}
QLineEdit:focus {
    border: 1px solid #A8B5A0;
}
QLineEdit::placeholder {
    color: #9A948E;
}

/* 标签 */
QLabel#badge {
    background-color: rgba(168, 181, 160, 0.15);
    color: #A8B5A0;
    font-size: 12px;
    font-weight: 600;
    padding: 4px 10px;
    border-radius: 9999px;
}

/* 进度条 */
QProgressBar {
    border: none;
    border-radius: 9999px;
    background-color: #E5E0DA;
    height: 8px;
    text-align: center;
}
QProgressBar::chunk {
    background-color: #A8B5A0;
    border-radius: 9999px;
}
```

### 12.2 字体加载

```cpp
// 在 main.cpp 或应用初始化时加载自定义字体
QFontDatabase::addApplicationFont(":/fonts/CrimsonPro-Regular.ttf");
QFontDatabase::addApplicationFont(":/fonts/CrimsonPro-Bold.ttf");
QFontDatabase::addApplicationFont(":/fonts/InstrumentSans-Regular.ttf");
QFontDatabase::addApplicationFont(":/fonts/InstrumentSans-Bold.ttf");
```

### 12.3 颜色常量定义（C++）

```cpp
namespace Style {
    constexpr QColor Background("#FAF8F5");
    constexpr QColor Surface("#F5F3F0");
    constexpr QColor SurfaceElevated("#FFFFFF");
    constexpr QColor InkPrimary("#2A2A2A");
    constexpr QColor InkSecondary("#6B6560");
    constexpr QColor InkTertiary("#9A948E");
    constexpr QColor AccentSage("#A8B5A0");
    constexpr QColor AccentRose("#C9A9A6");
    constexpr QColor AccentWarm("#D4C4B0");
    constexpr QColor Border("#E5E0DA");
}
```

---

## 13. 文件清单

本 Style Guide 配套的设计资产：

| 文件 | 说明 |
|------|------|
| `assets/hero_cover.jpg` | 封面插画 |
| `assets/prototype_page1.jpg` | 页面 1 原始原型 |
| `assets/prototype_page2.jpg` | 页面 2 原始原型 |
| `assets/prototype_page3.jpg` | 页面 3 原始原型 |
| `assets/variation_page1_pastel.jpg` | 页面 1 粉彩风格变体 |
| `assets/variation_page2_pastel.jpg` | 页面 2 粉彩风格变体 |
| `assets/variation_page3_pastel.jpg` | 页面 3 粉彩风格变体 |
| `assets/architecture_diagram.png` | 系统架构图 |
| `assets/nav_flow_diagram.png` | 导航流程图 |

---

## 14. 变更日志

| 版本 | 日期 | 变更内容 |
|------|------|----------|
| 1.0 | 2026-06-14 | 初始版本，基于 Soft Pastel Editorial 风格定义 |
