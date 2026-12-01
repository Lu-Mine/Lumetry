# AGENTS.md — Lumetry 设计与代码约束（Anti-AI-Slop Rules）

任何 AI Agent 在本仓库或消费 Lumetry 的新项目中编写 UI 时，必须遵守以下硬性约束。

## 1. 禁止写死裸颜色与默认 Tailwind 调色板

- **禁止** 直接使用 `bg-white`、`text-gray-500`、`border-slate-200`、`bg-indigo-600`、`#3b82f6` 等硬编码色值。
- **必须** 使用 Lumetry 语义颜色槽位：
  - 画布与表面：`bg-bg`、`bg-bg-subtle`、`bg-surface`、`bg-surface-hover`、`bg-popover`
  - 文本层级：`text-ink`、`text-ink-secondary`、`text-muted`
  - 结构线条：`border-line`、`border-line-strong`
  - 交互主色：`bg-accent`、`hover:bg-accent-hover`、`text-accent-ink`、`bg-accent-soft`
  - 状态色：`danger`、`success`、`warning`

## 2. 动效必须走 Lumetry 语义节奏，禁止随手 `duration-300 ease-in-out`

- **必须** 使用统一时长与曲线变量：
  - 时长：`--lm-dur-instant` (120ms)、`--lm-dur-1` (180ms)、`--lm-dur-2` (280ms)、`--lm-dur-3` (360ms)、`--lm-dur-4` (440ms)
  - 缓动：`--lm-ease-out`（默认入场）、`--lm-ease-snappy`（微交互切换）、`--lm-ease-in-out`（对称过渡）
- **必须** 尊重全局降级开关：`html[data-motion="off"]` 与 `@media (prefers-reduced-motion: reduce)` 会自动折叠过渡时间；新增 JS 动画必须同步检查当前运动偏好，禁止无视降级设置强行播放动画。

## 3. 正常、干净的排版秩序

- 保持正常中文与英文自然排版，不要在正文中强行插入额外的自定义混排 margin。
- 任何倒计时、计数器、表格数字、指标读数**必须**加上 `.lm-tabular`（`font-variant-numeric: tabular-nums`），避免数字跳动。
- 正文默认行高遵循 `--lm-leading-body` (1.6)，长文阅读区遵循 `--lm-leading-reading` (1.75)。

## 4. 结构与配色严格解耦

- 不要把特定项目的品牌色彩写死到可复用组件的内部结构或状态逻辑里。
- 组件只消费语义变量（`--lm-*`）；业务项目换肤只需覆盖 `theme` 层变量，不得修改基础几何与动效曲线。
