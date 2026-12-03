# Lumetry 开发计划与源码审判单

> 统一收口原则：**不堆杂糅代码、不跨栈复制包袱、未过源码审判与浏览器实景验收不算完成。**

---

## 一、架构收口决策（A0 拍板项）

1. **无头 UI 底座统一为 `@base-ui/react`**：不再混用 `@radix-ui` 与 `vaul`；组件样式只用 Tailwind 原生属性选择器（如 `data-[orientation=horizontal]:`、`data-[active]:`），不依赖自定义变体插件。
2. **动效分层**：常规状态过渡与折叠**纯 CSS 变量（`--lm-dur-*` / `--lm-ease-*`）**完成；仅弹簧物理与手势使用 `motion/react`，统一受 `MotionConfig` + `html[data-motion="off"]` 控制。`GSAP` / `Three.js` / `Sass` 留在 `xLumi` 原项目。
3. **结构与配色解耦**：几何、字体与动效归 `base.css`；色彩只定义 `--lm-*` 语义槽位，业务项目可独立换肤。
4. **验收门禁**：每次 UI 改动必须通过 `pnpm typecheck`、`pnpm lint`，并在浏览器实拍检查桌面端（1280px）与移动端（390px）及暗色、`Motion: Off` 状态。

---

## 二、A0 候选资产源码审判表

| 资产 | 来源 | 现状问题（耦合 / 效率 / 视觉） | 裁决与改法 |
|---|---|---|---|
| **Button** | `Polumix` vs `xLumi` | `xLumi` 用 `Children.map + cloneElement` 递归改子元素且带业务类名 `cursor-can-hover`；`Polumix` 版更干净但带 `in-data-[slot=button-group]` 假设 | **`[轻量重构]`** 以 `Polumix` `@base-ui/react/button` + CSS `[&_svg]:pointer-events-none` 为准，接 `--lm-*` |
| **Tabs** | `Polumix` | 依赖 `tailwind.config.ts` 的 `data-horizontal` / `data-active` 自定义插件，在 Tailwind v4 退化成左右横排 | **`[轻量重构]`** 改用标准属性选择器 `data-[orientation=horizontal]:flex-col`、`data-[active]:` |
| **SlidingNumber** | `xLumi` | 写死 `fontSize = 16` 导致大字号重叠成乱码；单数字挂 10 个 `motion.span`；render 期读 `ref.current` | **`[重写替代]`** 改为 `1em` / 百分比偏移的双槽轻量滚筒，适应任意字号 |
| **AnimatedCollapsibleCard** | `Polumix` | 手写 `ResizeObserver` 测高 + inline `style` + 写死 `border-l-4` 教材风 | **`[重写替代]`** 改用 `@base-ui/react/collapsible` + 纯 CSS 高度过渡，视觉对齐统一 `Card` |
| **OtpInput** | `Polumix` | 绑死 `useUserFontClass()`、`neutral` 裸色、固定 6 位、屏蔽左右方向键、非激活格禁点 | **`[重写替代]`** 剥离业务 hook，支持可变长度、点击跳转与方向键移动 |
| **ResponsiveDialog** | `xLumi` | 混用 Radix Dialog + `vaul` Drawer，靠 `useMediaQuery` 切换双树易水合闪烁 | **`[待审重写]`** 基于 `@base-ui/react/dialog` 用响应式 CSS 切换桌面弹窗与底部抽屉 |
| **FloatingDock** | `xLumi` | 绑死 `usePerfProfile()` 与裸黑白；`mousemove` 时每个子项重复调 `getBoundingClientRect()` | **`[轻量重构]`** 缓存坐标避免 layout thrashing，剥离业务 hook 并接 `--lm-*` |
| **RadialMenu** | `xLumi` | 深度杂糅 `SocketContext`、`useSounds`、`canvas-confetti` 与硬编码表情包 | **`[暂缓提取]`** 后续仅抽纯极坐标计算与受控容器，特效通过回调注入 |
| **motion.js** | `Synconym` | 算法干净，仅硬编码了游戏房间阶段与路由名（`profile`/`lvIntro`），缺单测 | **`[轻量重构]`** 抽成零依赖工厂函数 `createSceneMotion` / `createNavHistory` + 单测 |
| **Select** | `Polumix` | 用 `data-open:`/`data-closed:`/`animate-in`/`duration-100` 与 `!bg-primary/10`，缺 `Select.Portal` 容易被裁剪 | **`[轻量重构]`** 保留 `@base-ui/react/select`，补齐 Portal 与标准 `data-[starting-style]` 动效，接 `--lm-*` |
| **Input / Textarea** | `Polumix` + `xLumi` | `xLumi` 版的 `ace-input`/`ace-textarea` 含裸灰阶颜色、`any` 参数与 `--theme-core`，无视 `Motion: Off` | **`[重构融合]`** `@base-ui/react/input` + 零 `motion` 依赖 CSS 变量 Spotlight 开关，受 `@lumetry/motion-core` 降级控制 |
| **Field / InlineMessage** | `@base-ui` + `xLumi-ID` | `xLumi-ID` `InlineError` 用硬编码颜色变量与 `duration-300 ease-out`；缺少统一字段语义容器 | **`[重构融合]`** `@base-ui/react/field` + 纯 CSS `grid-template-rows` 折叠提示，消费 `--lm-dur-2` 与状态色 |
| **Switch** | `Polumix` | 使用 Tailwind v3 `data-checked:`/`data-unchecked:` 与 `--input` 色板 | **`[轻量重构]`** 统一 `data-[checked]:`/`data-[unchecked]:` 与 `transition-[translate]` |
| **Popover / Tooltip** | `Polumix` / `Orrery` | 仍使用 `@radix-ui/react-popover`、`@radix-ui/react-tooltip` 或硬编码十六进制配色；`PendingTooltip` 绑死“未开发”文案 | **`[重写替代]`** 全面切换至 `@base-ui/react/popover` 与 `@base-ui/react/tooltip` |
| **PhoneInput** | `xLumi-ID` | 手写 `mousedown` 下拉无键盘导航；强耦合 `shared/validation.js` 与 `--theme-core` / `#hex` 旗帜色值 | **`[脱债重写]`** 自包含规则/掩码函数、Popover 键盘可选区号、SVG 改用 `rgb()` 避开硬编码 hex |
| **PasswordChecklist** | `xLumi-ID` | 规则数组写死在组件内部，颜色引用 `--success-text`/`--danger-text` | **`[轻量重构]`** 支持自定义 `rules` 注入，语义角色 `data-status` 对齐 `--lm-*` |
| **Toast / ToastProvider** | `xLumi-ID` | `useEffect` 内直接 `setState`、硬编码 `z-[100]` 与全局 CSS `@keyframes` | **`[轻量重构]`** `useSyncExternalStore` 状态库 + 去重/悬停暂停 + 降级模式瞬时关闭 |
| **DynamicWordSlot** | `xLumi-ID` | 依赖全局 `.xlumi-word-*` keyframes 且未接入 `MotionProvider` 上下文降级 | **`[重写替代]`** `ResizeObserver` 宽度过渡 + `motion/react` `AnimatePresence` + `useReducedMotionConfig()` |
| **ElasticCursor** | `xLumi` | 强绑 `gsap`、`usePreloader`、`usePathname`、裸黑白边框，render 期读写 `ref.current` 且无视降级开关 | **`[脱债重写]`** 零 GSAP 纯 `rAF` 阻尼弹簧物理、保留 hover `invert(100%)` 与磁吸回弹，支持局部 `containerRef` 与自动降级 |

---

## 三、分阶段任务清单

### M0 — 修复 Showcase 半成品缺陷（A0 确认后立刻执行）
- [x] 修改 `apps/showcase/src/components/ui/tabs.tsx`：替换 `data-horizontal` / `data-active` 为标准属性选择器。
- [x] 重写 `apps/showcase/src/components/ui/sliding-number.tsx`：消除 `fontSize = 16` 硬编码，改用 `1em` 相对偏移。
- [x] 按 A0 裁决重写 `animated-collapsible-card.tsx`（改用 `@base-ui/react/collapsible` + 纯 CSS）。
- [x] 执行 `typecheck`、`lint`，并用浏览器实拍验证桌面/移动端、明暗主题与 `Motion: Off`。

### M1 — `@lumetry/tokens` 契约冻结与验证
- [x] 核查 `base.css` / `theme-default.css` 100% 为纯标准 CSS（无 `@theme` 等构建器指令），校验 Light/Dark 语义对比度与变量一致性。
- [x] 用最小原生 HTML 页实测直接 `@import` `base.css` + `theme-default.css`（模拟 `Synconym` 消费方式）。

### M2 — 抽离零依赖行为内核 `@lumetry/motion-core`
- [x] 从 `Synconym/public/motion.js` 抽离 `createSceneMotion` 与 `createNavHistory`（纯 ESM，Zero-dependency）。
- [x] 抽离统一 `motionPreference` 解析器（`html[data-motion]` 优先于 `prefers-reduced-motion`）。
- [x] 用 `node --test` 编写与 `Synconym` 原行为 100% 等价的回归单元测试；Showcase 接入该包。

### M3 — 提取 `@lumetry/react` 与 Copy-Paste Registry
- [x] **Batch A**：`Button`、`Badge`、`Card`、`Tabs`、`CollapsibleCard`、`MotionProvider`、`ThemeToggle`、`SlidingNumber`、`Dialog`。
- [x] **Batch B**：`OtpInput`、`FloatingDock`、`SelectionPopover`、`RadialMenu`（提取前逐文件核对 `xLumi` 上游 MIT 版权并更新 `NOTICE.md`）。
- [x] **Batch C**：`Select`、`Input`、`Textarea`、`Field`、`Switch`、`Popover`、`PhoneInput`、`PasswordChecklist`、`Tooltip`、`Toast`、`DynamicWordSlot`、`ElasticCursor`（+ 增强 `OtpInput` 支持邀请码大写与校验态）。
- [x] 提供源码 Registry 清单，支持包引入与源码拷贝两种消费方式；每个组件均需通过单元交互测试与浏览器实拍。

### M4 — 源项目回迁验证（Dogfooding）
- [x] **`Synconym`**：保留 AGPL-3.0 与原视觉，接入 `@lumetry/tokens/base.css` 与 `@lumetry/motion-core`，跑通 `npm test`。
- [x] **`xLumi`**：升级 Tailwind v4，保留深空暖金主题变量，接入 `@lumetry/tokens` 与 `@lumetry/react` 并跑通 E2E。
- [x] **`Polumix`**：先通过 CSS 变量桥接复用规范与兼容组件；后续随框架升级再全量切换。
- [x] **延伸站点落地（`ETScaper` / `Orrery` / `xLumi-ID`）**：三站均已完成 Lumetry 设计语言与交互升级、Playwright 实测验证并上线生产环境。
