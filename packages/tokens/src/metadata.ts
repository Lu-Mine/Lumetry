export interface ColorSlotSpec {
  token: string;
  tailwindClass: string;
  role: string;
  group: "surface" | "ink" | "line" | "accent" | "status";
}

export interface MotionTokenSpec {
  token: string;
  value: string;
  kind: "duration" | "easing";
  origin: string;
  usage: string;
}

export interface TypographyTokenSpec {
  token: string;
  value: string;
  origin: string;
  usage: string;
}

export const COLOR_SLOTS: readonly ColorSlotSpec[] = [
  { token: "--lm-bg", tailwindClass: "bg-bg", role: "画布底色", group: "surface" },
  { token: "--lm-bg-subtle", tailwindClass: "bg-bg-subtle", role: "次级容器 / 槽底", group: "surface" },
  { token: "--lm-surface", tailwindClass: "bg-surface", role: "卡片与主面板表面", group: "surface" },
  { token: "--lm-surface-hover", tailwindClass: "bg-surface-hover", role: "表面悬浮态", group: "surface" },
  { token: "--lm-popover", tailwindClass: "bg-popover", role: "浮层 / 菜单", group: "surface" },
  { token: "--lm-scrim", tailwindClass: "bg-scrim", role: "模态框背景遮罩", group: "surface" },
  { token: "--lm-ink", tailwindClass: "text-ink", role: "主标题与正文", group: "ink" },
  { token: "--lm-ink-secondary", tailwindClass: "text-ink-secondary", role: "次级正文与说明", group: "ink" },
  { token: "--lm-muted", tailwindClass: "text-muted", role: "弱化标注 / 元信息", group: "ink" },
  { token: "--lm-line", tailwindClass: "border-line", role: "1px 分割线", group: "line" },
  { token: "--lm-line-strong", tailwindClass: "border-line-strong", role: "控件描边", group: "line" },
  { token: "--lm-accent", tailwindClass: "bg-accent / text-accent", role: "主交互色", group: "accent" },
  { token: "--lm-accent-hover", tailwindClass: "hover:bg-accent-hover", role: "主交互悬浮态", group: "accent" },
  { token: "--lm-accent-ink", tailwindClass: "text-accent-ink", role: "主色上的反色文字", group: "accent" },
  { token: "--lm-accent-soft", tailwindClass: "bg-accent-soft", role: "柔和选中态 / 徽章底", group: "accent" },
  { token: "--lm-ring", tailwindClass: "ring-ring", role: "聚焦高亮环", group: "accent" },
  { token: "--lm-danger", tailwindClass: "text-danger", role: "破坏性操作 / 错误", group: "status" },
  { token: "--lm-danger-soft", tailwindClass: "bg-danger-soft", role: "破坏性状态浅底", group: "status" },
  { token: "--lm-success", tailwindClass: "text-success", role: "完成 / 在线状态", group: "status" },
  { token: "--lm-success-soft", tailwindClass: "bg-success-soft", role: "完成状态浅底", group: "status" },
  { token: "--lm-warning", tailwindClass: "text-warning", role: "警示 / 注意状态", group: "status" },
  { token: "--lm-warning-soft", tailwindClass: "bg-warning-soft", role: "警示状态浅底", group: "status" },
];

export const MOTION_TOKENS: readonly MotionTokenSpec[] = [
  { token: "--lm-dur-instant", value: "120ms", kind: "duration", origin: "Lumetry", usage: "按压反馈、tooltip 出现" },
  { token: "--lm-dur-1", value: "180ms", kind: "duration", origin: "Synconym", usage: "按钮状态切换、小浮层展开" },
  { token: "--lm-dur-2", value: "280ms", kind: "duration", origin: "Synconym", usage: "卡片 hover、抽屉/横向切换" },
  { token: "--lm-dur-3", value: "360ms", kind: "duration", origin: "Synconym", usage: "页面深度转场、模态框进出" },
  { token: "--lm-dur-4", value: "440ms", kind: "duration", origin: "Synconym", usage: "阶段大转场、布局重排" },
  { token: "--lm-ease-out", value: "cubic-bezier(0.16, 1, 0.3, 1)", kind: "easing", origin: "Synconym / xLumi", usage: "默认入场与展开：初速干脆、收尾丝滑" },
  { token: "--lm-ease-snappy", value: "cubic-bezier(0.34, 1.48, 0.64, 1)", kind: "easing", origin: "Lumetry", usage: "轻过冲弹回：开关拨动、胶囊切换、微位移交互" },
  { token: "--lm-ease-in-out", value: "cubic-bezier(0.4, 0, 0.2, 1)", kind: "easing", origin: "Synconym", usage: "双向对称过渡与循环动画" },
];

export const TYPOGRAPHY_TOKENS: readonly TypographyTokenSpec[] = [
  { token: "--lm-track-tight", value: "-0.02em", origin: "Lumetry", usage: "大标题紧凑字距" },
  { token: "--lm-leading-tight", value: "1.25", origin: "Lumetry", usage: "标题行高" },
  { token: "--lm-leading-body", value: "1.6", origin: "Synconym / Polumix", usage: "常规 UI 与短文行高" },
  { token: "--lm-leading-reading", value: "1.75", origin: "Polumix", usage: "长文阅读排版行高" },
];
