"use client";

import * as React from "react";
import { ArrowLeft, Check, Copy, Play, RotateCcw } from "lucide-react";
import {
  COLOR_SLOTS,
  MOTION_TOKENS,
  TYPOGRAPHY_TOKENS,
  type ColorSlotSpec,
} from "@lumetry/tokens/metadata";
import {
  createNavHistory,
  createSceneMotion,
  type MotionDecision,
  type MotionTarget,
} from "@lumetry/motion-core";
import {
  Badge,
  Button,
  Card,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  cn,
  toast,
  useMotionPreference,
} from "@lumetry/react";
import {
  ACCENT_PRESETS,
  buildFullTokensCss,
  copyToClipboard,
  type AccentPresetId,
} from "../../lib/catalog";
import {
  ComponentShowcaseCard,
  ControlGroup,
  ControlPills,
  type ControlOption,
} from "../component-card";

type ColorFilterGroup = "all" | "surface" | "text" | "accent" | "status";
type PlaybackSpeedOption = "0.25" | "0.5" | "1" | "2";

const PLAYBACK_SPEED_OPTIONS: readonly ControlOption<PlaybackSpeedOption>[] = [
  { value: "0.25", label: "0.25×" },
  { value: "0.5", label: "0.5×" },
  { value: "1", label: "1×" },
  { value: "2", label: "2×" },
];

const COLOR_FILTER_OPTIONS: readonly ControlOption<ColorFilterGroup>[] = [
  { value: "all", label: "全部" },
  { value: "surface", label: "画布与表面" },
  { value: "text", label: "文字与线条" },
  { value: "accent", label: "交互强调" },
  { value: "status", label: "状态色" },
];

const COLOR_GROUP_LABELS: Record<ColorSlotSpec["group"], string> = {
  surface: "画布与表面",
  ink: "文字",
  line: "线条",
  accent: "交互强调",
  status: "状态色",
};

const MOTION_TYPOGRAPHY_CSS_TOKENS: readonly string[] = [
  "--lm-dur-instant",
  "--lm-dur-1",
  "--lm-dur-2",
  "--lm-dur-3",
  "--lm-dur-4",
  "--lm-ease-out",
  "--lm-ease-in-out",
  "--lm-ease-snappy",
  "--lm-font-sans",
  "--lm-font-display",
  "--lm-font-serif",
  "--lm-font-mono",
  "--lm-leading-tight",
  "--lm-leading-body",
  "--lm-leading-reading",
  "--lm-track-tight",
  "--lm-radius-xs",
  "--lm-radius-sm",
  "--lm-radius-md",
  "--lm-radius-lg",
  "--lm-radius-xl",
  "--lm-radius-pill",
  "--lm-shadow-sm",
  "--lm-shadow-md",
  "--lm-shadow-lg",
  "--lm-shadow-inset-hairline",
];

const RADIUS_TOKENS: ReadonlyArray<{
  key: string;
  label: string;
  token: string;
  value: string;
}> = [
  { key: "xs", label: "极小", token: "--lm-radius-xs", value: "4px" },
  { key: "sm", label: "小", token: "--lm-radius-sm", value: "8px" },
  { key: "md", label: "中", token: "--lm-radius-md", value: "12px" },
  { key: "lg", label: "大", token: "--lm-radius-lg", value: "16px" },
  { key: "xl", label: "超大", token: "--lm-radius-xl", value: "22px" },
  { key: "pill", label: "胶囊", token: "--lm-radius-pill", value: "9999px" },
];

const EASING_LABELS: Record<string, string> = {
  "--lm-ease-out": "自然入场",
  "--lm-ease-in-out": "对称过渡",
  "--lm-ease-snappy": "轻快回弹",
};

const MOTION_USAGE_CODE = `/* Tailwind v4 语义时长、曲线与等宽数字 */
<div className="rounded-[var(--lm-radius-md)] transition-transform duration-[var(--lm-dur-2)] ease-[var(--lm-ease-out)]">
  <span className="lm-tabular font-mono text-sm">02:45.80</span>
</div>

/* 正文与阅读区行高 */
<article className="leading-[var(--lm-leading-reading)] text-ink">
  ...
</article>`;

function matchesColorGroup(
  slot: ColorSlotSpec,
  group: ColorFilterGroup,
): boolean {
  if (group === "all") return true;
  if (group === "text") {
    return slot.group === "ink" || slot.group === "line";
  }
  return slot.group === group;
}

function buildColorUsageCode(accent: AccentPresetId): string {
  const preset =
    ACCENT_PRESETS.find((item) => item.id === accent) ?? ACCENT_PRESETS[0]!;
  const lightEntries = Object.entries(preset.light)
    .map(([token, value]) => `  ${token}: ${value};`)
    .join("\n");
  const darkEntries = Object.entries(preset.dark)
    .map(([token, value]) => `  ${token}: ${value};`)
    .join("\n");

  return `@import "@lumetry/tokens";

/* 主题主色覆盖示例：${preset.label} */
:root,
[data-theme="light"] {
${lightEntries}
}

.dark,
[data-theme="dark"] {
${darkEntries}
}`;
}

type AppScreen =
  | "home"
  | "library"
  | "library-item"
  | "settings"
  | "billing"
  | "draft"
  | "review"
  | "published";

const { motionTarget, sceneMotion } = createSceneMotion<AppScreen>({
  rootScreen: "home",
  secondaryScreens: ["library", "settings", "billing"],
  phases: ["draft", "review", "published"],
  detailScreens: ["library"],
});

interface RouteOption {
  id: string;
  label: string;
  role: string;
  historyScreen: AppScreen;
  target: MotionTarget<AppScreen>;
}

const ROUTE_OPTIONS: readonly RouteOption[] = [
  {
    id: "home",
    label: "首页",
    role: "根页面",
    historyScreen: "home",
    target: motionTarget("home"),
  },
  {
    id: "library",
    label: "资料库",
    role: "一级目录",
    historyScreen: "library",
    target: motionTarget("library", { page: 1 }),
  },
  {
    id: "library#item-1",
    label: "资料详情",
    role: "二级详情",
    historyScreen: "library-item",
    target: motionTarget("library", { detail: "item-1" }),
  },
  {
    id: "library?page=2",
    label: "资料第 2 页",
    role: "横向分页",
    historyScreen: "library",
    target: motionTarget("library", { page: 2 }),
  },
  {
    id: "settings",
    label: "设置",
    role: "同级模块",
    historyScreen: "settings",
    target: motionTarget("settings"),
  },
  {
    id: "billing",
    label: "账单",
    role: "同级模块",
    historyScreen: "billing",
    target: motionTarget("billing"),
  },
  {
    id: "draft",
    label: "草稿",
    role: "流程 1",
    historyScreen: "draft",
    target: motionTarget("draft"),
  },
  {
    id: "review",
    label: "审核",
    role: "流程 2",
    historyScreen: "review",
    target: motionTarget("review"),
  },
  {
    id: "published",
    label: "已发布",
    role: "流程 3",
    historyScreen: "published",
    target: motionTarget("published"),
  },
];

const DECISION_KIND_LABELS: Record<MotionDecision["kind"], string> = {
  depth: "层级纵深",
  lateral: "同级横滑",
  phase: "流程推进",
};

function createAppNavHistory() {
  return createNavHistory<AppScreen>({
    initialScreen: "home",
    rootScreen: "home",
    collapseChildren: { library: ["library-item"] },
    preserveAncestors: ["library-item"],
  });
}

const MOTION_CORE_USAGE_CODE = `import { createNavHistory, createSceneMotion } from "@lumetry/motion-core";

type AppScreen =
  | "home"
  | "library"
  | "library-item"
  | "settings"
  | "billing"
  | "draft"
  | "review"
  | "published";

const { motionTarget, sceneMotion } = createSceneMotion<AppScreen>({
  rootScreen: "home",
  secondaryScreens: ["library", "settings", "billing"],
  phases: ["draft", "review", "published"],
  detailScreens: ["library"],
});

const nav = createNavHistory<AppScreen>({
  initialScreen: "home",
  rootScreen: "home",
  collapseChildren: { library: ["library-item"] },
  preserveAncestors: ["library-item"],
});

const prev = motionTarget("library", { page: 1 });
const next = motionTarget("library", { detail: "item-1" });
const decision = sceneMotion(prev, next); // { kind: "depth", direction: 1 }

nav.push("library");
nav.push("library-item");
const delta = nav.backDelta(); // -1`;

const DURATION_TOKENS = MOTION_TOKENS.filter((t) => t.kind === "duration");
const EASING_TOKENS = MOTION_TOKENS.filter((t) => t.kind === "easing");

export function TokensAndCoreDemos({
  accent,
  visibleIds,
}: {
  accent: AccentPresetId;
  visibleIds: ReadonlySet<string>;
}) {
  const showColor = visibleIds.has("tokens-color");
  const showMotion = visibleIds.has("tokens-motion");
  const showCore = visibleIds.has("motion-core");

  const [colorGroup, setColorGroup] = React.useState<ColorFilterGroup>("all");
  const [copiedSlotKey, setCopiedSlotKey] = React.useState<string | null>(null);
  const copyTimerRef = React.useRef<number | null>(null);

  const [raceActive, setRaceActive] = React.useState(false);
  const [playbackSpeed, setPlaybackSpeed] =
    React.useState<PlaybackSpeedOption>("1");
  const { effectiveReduced } = useMotionPreference();

  const speedFactor = Number(playbackSpeed);

  const navRef = React.useRef(createAppNavHistory());
  const [activeRoute, setActiveRoute] = React.useState<RouteOption>(
    ROUTE_OPTIONS[0]!,
  );
  const [lastDecision, setLastDecision] =
    React.useState<MotionDecision | null>(null);
  const [backDelta, setBackDelta] = React.useState(0);
  const [stackDepth, setStackDepth] = React.useState(0);
  const [trail, setTrail] = React.useState<string[]>([ROUTE_OPTIONS[0]!.label]);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const fullTokensCss = React.useMemo(
    () => buildFullTokensCss(accent),
    [accent],
  );
  const colorUsageCode = React.useMemo(
    () => buildColorUsageCode(accent),
    [accent],
  );

  const filteredSlots = React.useMemo(
    () => COLOR_SLOTS.filter((slot) => matchesColorGroup(slot, colorGroup)),
    [colorGroup],
  );

  const handleCopySlot = React.useCallback(async (key: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (!ok) return;
    setCopiedSlotKey(key);
    toast.success(`已复制 ${text}`);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedSlotKey((prev) => (prev === key ? null : prev));
    }, 1500);
  }, []);

  const handleNavigate = (option: RouteOption) => {
    const decision = sceneMotion(activeRoute.target, option.target);
    const entry = navRef.current.push(option.historyScreen);
    setActiveRoute(option);
    setLastDecision(decision);
    setBackDelta(navRef.current.backDelta());
    setStackDepth(entry.backStack.length);
    setTrail((prev) => [...prev.slice(-5), option.label]);
  };

  const handleResetNav = () => {
    navRef.current = createAppNavHistory();
    setActiveRoute(ROUTE_OPTIONS[0]!);
    setLastDecision(null);
    setBackDelta(0);
    setStackDepth(0);
    setTrail([ROUTE_OPTIONS[0]!.label]);
  };

  if (!showColor && !showMotion && !showCore) {
    return null;
  }

  return (
    <>
      {showColor ? (
        <ComponentShowcaseCard
          id="tokens-color"
          name="Color Tokens"
          label="色彩槽位"
          note="明暗自适应语义色彩变量，点击色卡或类名即可复制"
          accent={accent}
          usageCode={colorUsageCode}
          cssTokens={[]}
          extraCss={fullTokensCss}
          controls={
            <ControlGroup label="分组">
              <ControlPills
                value={colorGroup}
                options={COLOR_FILTER_OPTIONS}
                onChange={setColorGroup}
                ariaLabel="色彩变量分组"
              />
            </ControlGroup>
          }
        >
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSlots.map((slot) => {
              const varKey = `var:${slot.token}`;
              const twKey = `tw:${slot.token}`;
              const varCopied = copiedSlotKey === varKey;
              const twCopied = copiedSlotKey === twKey;

              return (
                <Card
                  key={slot.token}
                  className="flex flex-col justify-between gap-2.5 p-3 transition-colors duration-[var(--lm-dur-instant)] ease-[var(--lm-ease-out)] hover:border-line-strong"
                >
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          variant="ghost"
                          onClick={() =>
                            void handleCopySlot(varKey, `var(${slot.token})`)
                          }
                          className="group h-auto w-full justify-start gap-3 p-0 text-left font-normal hover:bg-transparent"
                        />
                      }
                    >
                      <span
                        className="size-9 shrink-0 rounded-sm border border-line-strong"
                        style={{ backgroundColor: `var(${slot.token})` }}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-mono text-xs font-medium text-ink">
                          {slot.token}
                        </span>
                        <span className="block truncate text-xs text-muted">
                          {slot.role}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs">
                        {varCopied ? (
                          <Check
                            className="size-3.5 text-success"
                            aria-hidden="true"
                          />
                        ) : (
                          <Copy
                            className="size-3.5 text-muted opacity-0 transition-opacity duration-[var(--lm-dur-instant)] ease-[var(--lm-ease-out)] group-hover:opacity-100"
                            aria-hidden="true"
                          />
                        )}
                      </span>
                    </TooltipTrigger>
                    <TooltipContent side="top">
                      复制 var({slot.token})
                    </TooltipContent>
                  </Tooltip>

                  <div className="flex items-center justify-between gap-2 border-t border-line pt-2">
                    <span className="text-[11px] text-muted">
                      {COLOR_GROUP_LABELS[slot.group]}
                    </span>
                    <Button
                      size="xs"
                      variant={twCopied ? "secondary" : "outline"}
                      onClick={() =>
                        void handleCopySlot(twKey, slot.tailwindClass)
                      }
                      className={cn(
                        "h-6 max-w-full rounded-pill px-2 font-mono text-[11px]",
                        twCopied && "border-success bg-success-soft text-success",
                      )}
                    >
                      {twCopied ? (
                        <>
                          <Check
                            className="size-3 shrink-0"
                            aria-hidden="true"
                          />
                          已复制
                        </>
                      ) : (
                        <span className="truncate">{slot.tailwindClass}</span>
                      )}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </ComponentShowcaseCard>
      ) : null}

      {showMotion ? (
        <ComponentShowcaseCard
          id="tokens-motion"
          name="Motion & Typography"
          label="动效与排版变量"
          accent={accent}
          usageCode={MOTION_USAGE_CODE}
          cssTokens={MOTION_TYPOGRAPHY_CSS_TOKENS}
          cssHelpers={["lm-tabular"]}
          controls={
            <>
              <Button
                size="sm"
                variant={raceActive ? "outline" : "default"}
                onClick={() => setRaceActive((prev) => !prev)}
              >
                {raceActive ? (
                  <>
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                    复位
                  </>
                ) : (
                  <>
                    <Play className="size-3.5" aria-hidden="true" />
                    播放对比
                  </>
                )}
              </Button>
              <ControlGroup label="播放倍速">
                <ControlPills
                  value={playbackSpeed}
                  options={PLAYBACK_SPEED_OPTIONS}
                  onChange={setPlaybackSpeed}
                  ariaLabel="动效对比播放倍速"
                />
              </ControlGroup>
              <ControlGroup label="当前状态">
                <Badge
                  variant={effectiveReduced ? "warning" : "soft"}
                  className="lm-tabular"
                >
                  {effectiveReduced ? "已降级（0.001ms）" : "正常播放"}
                </Badge>
              </ControlGroup>
            </>
          }
        >
          <div className="space-y-6">
            <div className="grid gap-5 lg:grid-cols-2">
              {/* Duration Race */}
              <Card className="space-y-3 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ink">时长阶梯</span>
                  <span className="text-[11px] text-muted">统一使用自然入场曲线</span>
                </div>
                <div className="space-y-2.5">
                  {DURATION_TOKENS.map((item) => (
                    <div key={item.token} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono text-ink">{item.token}</span>
                        <span className="lm-tabular font-mono text-muted">
                          {speedFactor === 1
                            ? item.value
                            : `${item.value} → ${Math.round(Number.parseFloat(item.value) / speedFactor)}ms`}
                        </span>
                      </div>
                      <div className="h-6 overflow-hidden rounded-sm border border-line bg-bg-subtle p-1">
                        <div className="relative h-full w-full @container">
                          <div
                            className="h-full w-11 rounded-xs bg-accent"
                            style={{
                              transform: raceActive
                                ? "translateX(calc(100cqi - 100%))"
                                : "translateX(0)",
                              transitionProperty: "transform",
                              transitionDuration: `calc(var(${item.token}) / ${speedFactor})`,
                              transitionTimingFunction: "var(--lm-ease-out)",
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Easing Race */}
              <Card className="space-y-3 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ink">缓动曲线</span>
                  <span className="lm-tabular text-[11px] text-muted">
                    统一时长 {Math.round(440 / speedFactor)}ms
                    {speedFactor !== 1 ? ` (${playbackSpeed}×)` : ""}
                  </span>
                </div>
                <div className="space-y-3">
                  {EASING_TOKENS.map((item) => (
                    <div key={item.token} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono text-ink">{item.token}</span>
                        <span className="lm-tabular truncate font-mono text-[11px] text-muted">
                          {item.value}
                        </span>
                      </div>
                      <div className="h-7 overflow-visible rounded-sm border border-line bg-bg-subtle p-1">
                        <div className="relative h-full w-full @container">
                          <div
                            className="flex h-full w-20 items-center justify-center rounded-xs border border-accent bg-accent-soft text-[11px] font-medium text-accent"
                            style={{
                              transform: raceActive
                                ? "translateX(calc(100cqi - 100%))"
                                : "translateX(0)",
                              transitionProperty: "transform",
                              transitionDuration: `calc(var(--lm-dur-4) / ${speedFactor})`,
                              transitionTimingFunction: `var(${item.token})`,
                            }}
                          >
                            {EASING_LABELS[item.token] ?? item.token}
                          </div>
                        </div>
                      </div>
                      <p className="text-[11px] text-muted">{item.usage}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Typography & Radius Strip */}
            <div className="grid gap-4 lg:grid-cols-2">
              <Card className="p-4">
                <div className="mb-3 text-xs font-medium text-ink">
                  排版尺度
                </div>
                <div className="divide-y divide-line">
                  {TYPOGRAPHY_TOKENS.map((item) => (
                    <div
                      key={item.token}
                      className="flex items-center justify-between gap-3 py-2 text-xs first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <span className="font-mono text-ink">{item.token}</span>
                        <span className="ml-2 text-muted">{item.usage}</span>
                      </div>
                      <span className="lm-tabular shrink-0 font-mono text-ink-secondary">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-4">
                <div className="mb-3 text-xs font-medium text-ink">
                  圆角阶梯
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {RADIUS_TOKENS.map((item) => (
                    <div
                      key={item.key}
                      className="flex flex-col gap-2 rounded-sm border border-line bg-bg-subtle/60 p-2.5"
                    >
                      <div
                        className="h-14 w-full border border-accent bg-accent-soft"
                        style={{ borderRadius: `var(${item.token})` }}
                        aria-hidden="true"
                      />
                      <div className="flex items-baseline justify-between gap-1">
                        <span className="text-[11px] font-medium text-ink">
                          {item.label}
                        </span>
                        <span className="lm-tabular font-mono text-[10px] text-muted">
                          {item.value}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </ComponentShowcaseCard>
      ) : null}

      {showCore ? (
        <ComponentShowcaseCard
          id="motion-core"
          name="motion-core"
          label="路由转场与导航历史"
          note="零依赖纯脚本方向推导与返回栈"
          accent={accent}
          usageCode={MOTION_CORE_USAGE_CODE}
          controls={
            <>
              <ControlGroup label="返回栈">
                <Badge variant="outline" className="lm-tabular">
                  深度 {stackDepth}
                </Badge>
              </ControlGroup>
              <Button size="sm" variant="outline" onClick={handleResetNav}>
                <RotateCcw className="size-3.5" aria-hidden="true" />
                重置
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {ROUTE_OPTIONS.map((option) => {
                const isActive = activeRoute.id === option.id;
                return (
                  <Button
                    key={option.id}
                    size="sm"
                    variant={isActive ? "default" : "outline"}
                    onClick={() => handleNavigate(option)}
                    className="text-xs"
                  >
                    <span>{option.label}</span>
                    <span
                      className={cn(
                        "text-[11px]",
                        isActive ? "text-accent-ink/80" : "text-muted",
                      )}
                    >
                      {option.role}
                    </span>
                  </Button>
                );
              })}
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <Card className="p-3.5">
                <div className="text-xs text-muted">当前页面</div>
                <div className="mt-1 text-sm font-semibold text-ink">
                  {activeRoute.label}
                </div>
                <div className="mt-0.5 text-[11px] text-muted">
                  {activeRoute.role}
                </div>
              </Card>

              <Card className="p-3.5">
                <div className="text-xs text-muted">转场方向判定</div>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  {lastDecision ? (
                    <>
                      <Badge variant="soft">
                        {DECISION_KIND_LABELS[lastDecision.kind]}
                      </Badge>
                      <span className="lm-tabular text-sm font-semibold text-ink">
                        {lastDecision.direction > 0 ? "正向 (+1)" : "反向 (-1)"}
                      </span>
                    </>
                  ) : (
                    <Badge variant="secondary">不重播（同页）</Badge>
                  )}
                </div>
              </Card>

              <Card className="p-3.5">
                <div className="text-xs text-muted">返回历史步数</div>
                <div className="mt-1.5 flex items-center gap-2">
                  <ArrowLeft
                    className="size-3.5 text-muted"
                    aria-hidden="true"
                  />
                  <span className="lm-tabular font-mono text-sm font-semibold text-ink">
                    {backDelta}
                  </span>
                  <span className="lm-tabular text-xs text-muted">
                    栈深 {stackDepth}
                  </span>
                </div>
              </Card>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
              <span>近期路径</span>
              {trail.map((step, index) => (
                <span
                  key={`${step}-${index}`}
                  className="inline-flex items-center gap-1.5"
                >
                  {index > 0 ? <span aria-hidden="true">→</span> : null}
                  <Badge variant="outline">{step}</Badge>
                </span>
              ))}
            </div>
          </div>
        </ComponentShowcaseCard>
      ) : null}
    </>
  );
}
