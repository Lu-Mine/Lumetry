"use client";

import * as React from "react";
import { motion } from "motion/react";
import {
  Bookmark,
  Copy,
  Home,
  LayoutGrid,
  Pin,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  Share2,
  Star,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  DynamicWordSlot,
  ElasticCursor,
  FloatingDock,
  MotionProvider,
  OverlayScrollbar,
  RadialMenu,
  RadialMenuArea,
  SlidingNumber,
  Switch,
  useMotionPreference,
  type FloatingDockItem,
  type MotionMode,
  type RadialMenuItem,
} from "@lumetry/react";
import {
  ComponentShowcaseCard,
  ControlGroup,
  ControlPills,
  type ControlOption,
} from "../component-card";
import { type AccentPresetId } from "../../lib/catalog";

export interface MotionDemosProps {
  accent: AccentPresetId;
  visibleIds: ReadonlySet<string>;
}

type DecimalOption = "auto" | "0" | "2";
type PadStartOption = "off" | "2" | "3" | "4";
type RadialRadiusOption = "76" | "92" | "108";
type RadialDeadZoneOption = "14" | "22" | "32";
type CursorDiameterOption = "40" | "50" | "64";
type ScrollbarDelayOption = "600" | "1100" | "2000";
type WordIntervalOption = "3200" | "2200" | "1200";

const WORD_INTERVAL_OPTIONS: readonly ControlOption<WordIntervalOption>[] = [
  { value: "3200", label: "慢速" },
  { value: "2200", label: "标准" },
  { value: "1200", label: "快速" },
];

const DECIMAL_OPTIONS: readonly ControlOption<DecimalOption>[] = [
  { value: "auto", label: "自动" },
  { value: "0", label: "整数" },
  { value: "2", label: "两位小数" },
];

const PAD_START_OPTIONS: readonly ControlOption<PadStartOption>[] = [
  { value: "off", label: "关闭" },
  { value: "2", label: "2 位" },
  { value: "3", label: "3 位" },
  { value: "4", label: "4 位" },
];

const DYNAMIC_WORDS = [
  "极简",
  "Accessible",
  "正反对称可打断",
  "OKLCH",
  "开箱即用",
  "Zero-Slop UI",
] as const;

const RADIAL_RADIUS_OPTIONS: readonly ControlOption<RadialRadiusOption>[] = [
  { value: "76", label: "紧凑" },
  { value: "92", label: "标准" },
  { value: "108", label: "宽阔" },
];

const RADIAL_DEAD_ZONE_OPTIONS: readonly ControlOption<RadialDeadZoneOption>[] =
  [
    { value: "14", label: "小" },
    { value: "22", label: "中" },
    { value: "32", label: "大" },
  ];

const CURSOR_DIAMETER_OPTIONS: readonly ControlOption<CursorDiameterOption>[] =
  [
    { value: "40", label: "小" },
    { value: "50", label: "中" },
    { value: "64", label: "大" },
  ];

const SCROLLBAR_DELAY_OPTIONS: readonly ControlOption<ScrollbarDelayOption>[] =
  [
    { value: "600", label: "快速" },
    { value: "1100", label: "标准" },
    { value: "2000", label: "较慢" },
  ];

const MOTION_MODE_OPTIONS: readonly ControlOption<MotionMode>[] = [
  { value: "system", label: "跟随系统" },
  { value: "on", label: "始终开启" },
  { value: "off", label: "减弱动效" },
];

const MOTION_MODE_LABELS: Record<MotionMode, string> = {
  system: "跟随系统",
  on: "始终开启",
  off: "减弱动效",
};

const RADIAL_ITEMS: readonly RadialMenuItem[] = [
  {
    id: "copy",
    label: "复制",
    icon: <Copy className="size-4" aria-hidden="true" />,
  },
  {
    id: "pin",
    label: "置顶",
    icon: <Pin className="size-4" aria-hidden="true" />,
  },
  {
    id: "share",
    label: "分享",
    icon: <Share2 className="size-4" aria-hidden="true" />,
  },
  {
    id: "bookmark",
    label: "收藏",
    icon: <Bookmark className="size-4" aria-hidden="true" />,
  },
];

const SCROLL_PREVIEW_ITEMS = [
  {
    title: "01. 语义表面层级",
    detail: "画布、表面与浮层各司其职，避免高饱和边框抢占视线。",
  },
  {
    title: "02. 零占宽悬浮轨道",
    detail: "滚轮滚动或指针靠近右缘时自动浮现，停止交互后平滑淡出。",
  },
  {
    title: "03. 精确拖拽与点击跳转",
    detail: "支持拖动滑块或点击轨道任意位置快速定位内容。",
  },
  {
    title: "04. 局部与全局双模式",
    detail: "传入容器引用即可绑定到指定滚动区域，不干扰外层页面。",
  },
  {
    title: "05. 触控设备自动退让",
    detail: "在粗指针或无悬停设备上自动交还原生系统滚动体验。",
  },
  {
    title: "06. 减弱动效遵循",
    detail: "开启减弱动效后点击轨道自动使用瞬时跳转，避免晕动不适。",
  },
  {
    title: "07. 深浅主题对比一致",
    detail: "滑块与轨道描边全部消费语义变量，自动适配浅色与深色模式。",
  },
  {
    title: "08. 容器尺寸自适应",
    detail: "内容高度动态增减时通过 ResizeObserver 自动重新计算滑块比例。",
  },
] as const;

const OVERLAY_SCROLLBAR_EXTRA_CSS =
  '/* 绑定全页视口时，在 <html className="lm-overlay-scroll"> 上添加类名可避免挂载前出现原生滚动条 */';

function ScopedMotionPreviewContent() {
  const { mode, osReduced, effectiveReduced } = useMotionPreference();
  const [shifted, setShifted] = React.useState(false);
  const [counter, setCounter] = React.useState(12);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-line bg-surface p-4">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-ink">局部动效沙盒</span>
            <SlidingNumber
              number={counter}
              className="lm-tabular font-mono text-sm font-semibold text-accent"
            />
          </div>
          <div className="h-7 overflow-hidden rounded-sm border border-line bg-bg-subtle p-1">
            <div className="relative h-full w-full @container">
              {effectiveReduced ? (
                <motion.div
                  key={shifted ? "reduced-end" : "reduced-start"}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.16, ease: [0.4, 0, 0.2, 1] }}
                  className="h-full w-16 rounded-xs bg-accent"
                  style={{
                    transform: shifted
                      ? "translateX(calc(100cqi - 100%))"
                      : "translateX(0)",
                  }}
                />
              ) : (
                <div
                  className="h-full w-16 rounded-xs bg-accent transition-transform duration-[var(--lm-dur-4)] ease-[var(--lm-ease-out)]"
                  style={{
                    transform: shifted
                      ? "translateX(calc(100cqi - 100%))"
                      : "translateX(0)",
                  }}
                />
              )}
            </div>
          </div>
        </div>

        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setShifted((prev) => !prev);
            setCounter((prev) => prev + 7);
          }}
        >
          {shifted ? (
            <>
              <RotateCcw className="size-3.5" aria-hidden="true" />
              复位预览
            </>
          ) : (
            <>
              <Play className="size-3.5" aria-hidden="true" />
              触发过渡
            </>
          )}
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="px-4 py-3">
          <div className="text-xs text-muted">当前模式</div>
          <div className="mt-1 text-sm font-semibold text-ink">
            {MOTION_MODE_LABELS[mode]}
          </div>
        </Card>

        <Card className="px-4 py-3">
          <div className="text-xs text-muted">系统减弱偏好</div>
          <div className="mt-1 text-sm font-semibold text-ink">
            {osReduced ? "已开启" : "未开启"}
          </div>
        </Card>

        <Card className="px-4 py-3">
          <div className="text-xs text-muted">实际生效状态</div>
          <div className="mt-1">
            <Badge variant={effectiveReduced ? "warning" : "success"}>
              {effectiveReduced ? "减弱动效（柔和渐隐）" : "完整对称动效"}
            </Badge>
          </div>
        </Card>
      </div>
    </div>
  );
}

export function MotionDemos({ accent, visibleIds }: MotionDemosProps) {
  const { effectiveReduced } = useMotionPreference();

  // 1. SlidingNumber state
  const [slidingValue, setSlidingValue] = React.useState(8);
  const [padStartOption, setPadStartOption] =
    React.useState<PadStartOption>("off");
  const [decimalOption, setDecimalOption] =
    React.useState<DecimalOption>("auto");
  const padStartValue =
    padStartOption === "off" ? false : Number(padStartOption);
  const decimalPlaces =
    decimalOption === "auto" ? undefined : Number(decimalOption);

  // 2. DynamicWordSlot state
  const [wordIndex, setWordIndex] = React.useState(0);
  const [autoPlayWords, setAutoPlayWords] = React.useState(false);
  const [wordIntervalOption, setWordIntervalOption] =
    React.useState<WordIntervalOption>("2200");
  const wordIntervalMs = Number(wordIntervalOption);
  const activeWord = DYNAMIC_WORDS[wordIndex] ?? DYNAMIC_WORDS[0];

  React.useEffect(() => {
    if (!autoPlayWords) return;
    const timer = window.setInterval(() => {
      setWordIndex((prev) => (prev + 1) % DYNAMIC_WORDS.length);
    }, wordIntervalMs);
    return () => window.clearInterval(timer);
  }, [autoPlayWords, wordIntervalMs]);

  // 3. FloatingDock state
  const [activeDockId, setActiveDockId] = React.useState("home");

  const dockItems = React.useMemo<readonly FloatingDockItem[]>(
    () => [
      {
        id: "home",
        title: "首页",
        icon: <Home aria-hidden="true" />,
        active: activeDockId === "home",
        onClick: () => setActiveDockId("home"),
      },
      {
        id: "components",
        title: "组件",
        icon: <LayoutGrid aria-hidden="true" />,
        active: activeDockId === "components",
        onClick: () => setActiveDockId("components"),
      },
      {
        id: "search",
        title: "搜索",
        icon: <Search aria-hidden="true" />,
        active: activeDockId === "search",
        onClick: () => setActiveDockId("search"),
      },
      {
        id: "settings",
        title: "设置",
        icon: <Settings aria-hidden="true" />,
        active: activeDockId === "settings",
        onClick: () => setActiveDockId("settings"),
      },
      {
        id: "favorites",
        title: "收藏",
        icon: <Star aria-hidden="true" />,
        active: activeDockId === "favorites",
        onClick: () => setActiveDockId("favorites"),
      },
    ],
    [activeDockId],
  );

  const activeDockTitle =
    dockItems.find((item) => item.id === activeDockId)?.title ?? "首页";

  // 4. RadialMenu state
  const [radialRadiusOption, setRadialRadiusOption] =
    React.useState<RadialRadiusOption>("92");
  const [radialDeadZoneOption, setRadialDeadZoneOption] =
    React.useState<RadialDeadZoneOption>("22");
  const [radialSelection, setRadialSelection] = React.useState<{
    label: string;
    intensity: number;
  } | null>(null);
  const [radialPreviewOpen, setRadialPreviewOpen] = React.useState(false);
  const [radialPreviewIndex, setRadialPreviewIndex] = React.useState<
    number | null
  >(0);
  const [radialPreviewPos, setRadialPreviewPos] = React.useState({
    x: 240,
    y: 320,
  });
  const radialPadRef = React.useRef<HTMLDivElement>(null);

  const radialRadius = Number(radialRadiusOption);
  const radialDeadZone = Number(radialDeadZoneOption);

  // 5. ElasticCursor state (strictly scoped to sandbox preview)
  const [cursorEnabled, setCursorEnabled] = React.useState(true);
  const [cursorInvert, setCursorInvert] = React.useState(true);
  const [cursorWrapsTarget, setCursorWrapsTarget] = React.useState(true);
  const [cursorMovesTarget, setCursorMovesTarget] = React.useState(true);
  const [cursorDiameterOption, setCursorDiameterOption] =
    React.useState<CursorDiameterOption>("50");
  const cursorSandboxRef = React.useRef<HTMLDivElement>(null);

  const cursorDiameter = Number(cursorDiameterOption);

  // 6. OverlayScrollbar state (strictly scoped to preview scroll container)
  const [scrollbarEnabled, setScrollbarEnabled] = React.useState(true);
  const [scrollbarAlwaysVisible, setScrollbarAlwaysVisible] =
    React.useState(false);
  const [scrollbarDelayOption, setScrollbarDelayOption] =
    React.useState<ScrollbarDelayOption>("1100");
  const scrollbarPreviewRef = React.useRef<HTMLDivElement>(null);

  const scrollbarAutoHideDelay = Number(scrollbarDelayOption);

  // 7. MotionProvider state (strictly scoped to preview subtree)
  const [previewMotionMode, setPreviewMotionMode] =
    React.useState<MotionMode>("system");

  // Dynamic usageCode generators
  const slidingNumberUsageCode = React.useMemo(() => {
    const propsLines = ["number={value}"];
    if (padStartValue !== false) propsLines.push(`padStart={${padStartValue}}`);
    if (decimalPlaces !== undefined) {
      propsLines.push(`decimalPlaces={${decimalPlaces}}`);
    }
    propsLines.push('className="text-4xl font-semibold"');

    return [
      'import { useState } from "react";',
      'import { SlidingNumber } from "@lumetry/react";',
      "",
      "export function CounterDemo() {",
      `  const [value, setValue] = useState(${slidingValue});`,
      "",
      "  return (",
      "    <SlidingNumber",
      ...propsLines.map((line) => `      ${line}`),
      "    />",
      "  );",
      "}",
    ].join("\n");
  }, [decimalPlaces, padStartValue, slidingValue]);

  const dynamicWordUsageCode = React.useMemo(() => {
    const wordsArrayLiteral =
      'const WORDS = ["极简", "Accessible", "正反对称可打断", "OKLCH", "开箱即用", "Zero-Slop UI"] as const;';
    if (autoPlayWords) {
      return [
        'import { useEffect, useState } from "react";',
        'import { DynamicWordSlot } from "@lumetry/react";',
        "",
        wordsArrayLiteral,
        "",
        "export function HeadlineDemo() {",
        "  const [index, setIndex] = useState(0);",
        "",
        "  useEffect(() => {",
        "    const id = window.setInterval(() => {",
        "      setIndex((i) => (i + 1) % WORDS.length);",
        `    }, ${wordIntervalMs});`,
        "    return () => window.clearInterval(id);",
        "  }, []);",
        "",
        "  return (",
        "    <p>",
        "      构建 <DynamicWordSlot text={WORDS[index]} /> 的界面组件",
        "    </p>",
        "  );",
        "}",
      ].join("\n");
    }

    return [
      'import { useState } from "react";',
      'import { DynamicWordSlot } from "@lumetry/react";',
      "",
      wordsArrayLiteral,
      "",
      "export function HeadlineDemo() {",
      "  const [index, setIndex] = useState(0);",
      "  const word = WORDS[index];",
      "",
      "  return (",
      "    <p>",
      "      构建 <DynamicWordSlot text={word} /> 的界面组件",
      "    </p>",
      "  );",
      "}",
    ].join("\n");
  }, [autoPlayWords, wordIntervalMs]);

  const floatingDockUsageCode = React.useMemo(
    () =>
      [
        'import { useState } from "react";',
        'import { Home, LayoutGrid, Search, Settings, Star } from "lucide-react";',
        'import { FloatingDock, type FloatingDockItem } from "@lumetry/react";',
        "",
        "export function DockDemo() {",
        `  const [activeId, setActiveId] = useState("${activeDockId}");`,
        "",
        "  const items: FloatingDockItem[] = [",
        '    { id: "home", title: "首页", icon: <Home />, active: activeId === "home", onClick: () => setActiveId("home") },',
        '    { id: "components", title: "组件", icon: <LayoutGrid />, active: activeId === "components", onClick: () => setActiveId("components") },',
        '    { id: "search", title: "搜索", icon: <Search />, active: activeId === "search", onClick: () => setActiveId("search") },',
        '    { id: "settings", title: "设置", icon: <Settings />, active: activeId === "settings", onClick: () => setActiveId("settings") },',
        '    { id: "favorites", title: "收藏", icon: <Star />, active: activeId === "favorites", onClick: () => setActiveId("favorites") },',
        "  ];",
        "",
        "  return <FloatingDock items={items} />;",
        "}",
      ].join("\n"),
    [activeDockId],
  );

  const radialMenuUsageCode = React.useMemo(
    () =>
      [
        'import { Bookmark, Copy, Pin, Share2 } from "lucide-react";',
        'import { RadialMenuArea, type RadialMenuItem } from "@lumetry/react";',
        "",
        "const ITEMS: RadialMenuItem[] = [",
        '  { id: "copy", label: "复制", icon: <Copy className="size-4" /> },',
        '  { id: "pin", label: "置顶", icon: <Pin className="size-4" /> },',
        '  { id: "share", label: "分享", icon: <Share2 className="size-4" /> },',
        '  { id: "bookmark", label: "收藏", icon: <Bookmark className="size-4" /> },',
        "];",
        "",
        "export function RadialDemo() {",
        "  return (",
        "    <RadialMenuArea",
        "      items={ITEMS}",
        `      radius={${radialRadius}}`,
        `      deadZone={${radialDeadZone}}`,
        "      onSelect={(item) => console.log(item.id)}",
        "    >",
        '      <div className="min-h-44 rounded-lg border border-dashed border-line-strong p-6">',
        "        右键按下并拖拽展开轮盘",
        "      </div>",
        "    </RadialMenuArea>",
        "  );",
        "}",
      ].join("\n"),
    [radialDeadZone, radialRadius],
  );

  const elasticCursorUsageCode = React.useMemo(() => {
    const propsLines = [
      "containerRef={sandboxRef}",
      `enabled={${cursorEnabled}}`,
      `invert={${cursorInvert}}`,
      `wrapsTarget={${cursorWrapsTarget}}`,
      `movesTarget={${cursorMovesTarget}}`,
      `diameter={${cursorDiameter}}`,
    ];

    return [
      'import { useRef } from "react";',
      'import { Button, ElasticCursor } from "@lumetry/react";',
      "",
      "export function CursorSandboxDemo() {",
      "  const sandboxRef = useRef<HTMLDivElement>(null);",
      "",
      "  return (",
      '    <div ref={sandboxRef} className="relative min-h-[220px]">',
      "      {/* 省略 containerRef 可切换为全页光标 */}",
      "      <ElasticCursor",
      ...propsLines.map((line) => `        ${line}`),
      "      />",
      '      <Button data-magnetic="true">执行操作</Button>',
      '      <div data-no-custom-cursor="true">原生光标区</div>',
      "    </div>",
      "  );",
      "}",
    ].join("\n");
  }, [
    cursorDiameter,
    cursorEnabled,
    cursorInvert,
    cursorMovesTarget,
    cursorWrapsTarget,
  ]);

  const overlayScrollbarUsageCode = React.useMemo(
    () =>
      [
        'import { useRef } from "react";',
        'import { OverlayScrollbar } from "@lumetry/react";',
        "",
        "export function ScrollPanel({ children }: { children: React.ReactNode }) {",
        "  const scrollRef = useRef<HTMLDivElement>(null);",
        "",
        "  return (",
        '    <div className="relative">',
        '      <div ref={scrollRef} className="h-56 overflow-y-auto">',
        "        {children}",
        "      </div>",
        "      {/* 省略 containerRef 即绑定全页视口 */}",
        "      <OverlayScrollbar",
        "        containerRef={scrollRef}",
        `        enabled={${scrollbarEnabled}}`,
        `        alwaysVisible={${scrollbarAlwaysVisible}}`,
        `        autoHideDelay={${scrollbarAutoHideDelay}}`,
        "      />",
        "    </div>",
        "  );",
        "}",
      ].join("\n"),
    [scrollbarAlwaysVisible, scrollbarAutoHideDelay, scrollbarEnabled],
  );

  const motionProviderUsageCode = React.useMemo(
    () =>
      [
        'import { MotionProvider, useMotionPreference } from "@lumetry/react";',
        "",
        "export function RootLayout({ children }: { children: React.ReactNode }) {",
        "  return (",
        `    <MotionProvider defaultMode="${previewMotionMode}">`,
        "      {children}",
        "    </MotionProvider>",
        "  );",
        "}",
        "",
        "export function MotionStatus() {",
        "  const { mode, setMode, effectiveReduced } = useMotionPreference();",
        "  return (",
        '    <button type="button" onClick={() => setMode(mode === "off" ? "on" : "off")}>',
        '      {effectiveReduced ? "已减弱动效" : "正常播放"}',
        "    </button>",
        "  );",
        "}",
      ].join("\n"),
    [previewMotionMode],
  );

  const handleToggleRadialPreview = () => {
    const rect = radialPadRef.current?.getBoundingClientRect();
    if (rect) {
      setRadialPreviewPos({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
    }
    setRadialPreviewOpen((open) => !open);
  };

  return (
    <>
      {visibleIds.has("sliding-number") ? (
        <ComponentShowcaseCard
          id="sliding-number"
          name="SlidingNumber"
          label="滚动数字"
          note="自适应任意字号的等宽滚筒数字"
          accent={accent}
          registryKey="sliding-number"
          usageCode={slidingNumberUsageCode}
          controls={
            <>
              <ControlGroup label="高位补零">
                <ControlPills
                  value={padStartOption}
                  options={PAD_START_OPTIONS}
                  onChange={setPadStartOption}
                  ariaLabel="高位补零位数"
                />
              </ControlGroup>
              <ControlGroup label="小数位数">
                <ControlPills
                  value={decimalOption}
                  options={DECIMAL_OPTIONS}
                  onChange={setDecimalOption}
                  ariaLabel="小数位数"
                />
              </ControlGroup>
            </>
          }
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <SlidingNumber
              number={slidingValue}
              padStart={padStartValue}
              decimalPlaces={decimalPlaces}
              className="lm-tabular font-display text-4xl font-semibold text-ink"
            />

            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                className="lm-tabular"
                onClick={() =>
                  setSlidingValue((v) => Math.round((v - 17) * 100) / 100)
                }
              >
                -17
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="lm-tabular"
                onClick={() =>
                  setSlidingValue((v) => Math.round((v + 1) * 100) / 100)
                }
              >
                +1
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="lm-tabular"
                onClick={() =>
                  setSlidingValue((v) => Math.round((v + 29) * 100) / 100)
                }
              >
                +29
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  const roll = Math.random();
                  const raw = Math.random() * 240 - 40;
                  if (roll < 0.45) {
                    setSlidingValue(Math.round(raw));
                  } else if (roll < 0.7) {
                    setSlidingValue(Math.round(raw * 10) / 10);
                  } else {
                    setSlidingValue(Math.round(raw * 100) / 100);
                  }
                }}
              >
                随机
              </Button>
            </div>
          </div>
        </ComponentShowcaseCard>
      ) : null}

      {visibleIds.has("dynamic-word-slot") ? (
        <ComponentShowcaseCard
          id="dynamic-word-slot"
          name="DynamicWordSlot"
          label="动态词槽"
          note="行内词组平滑过渡宽度与淡入淡出"
          accent={accent}
          registryKey="dynamic-word-slot"
          usageCode={dynamicWordUsageCode}
          controls={
            <>
              <ControlGroup label="自动轮播">
                <Switch
                  size="sm"
                  checked={autoPlayWords}
                  onCheckedChange={setAutoPlayWords}
                  aria-label="切换自动轮播"
                />
              </ControlGroup>
              <ControlGroup label="轮播速度">
                <ControlPills
                  value={wordIntervalOption}
                  options={WORD_INTERVAL_OPTIONS}
                  onChange={setWordIntervalOption}
                  ariaLabel="动态词槽轮播速度"
                />
              </ControlGroup>
            </>
          }
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="font-display text-lg font-medium text-ink sm:text-xl">
                构建{" "}
                <DynamicWordSlot
                  text={activeWord}
                  className="rounded-sm bg-accent-soft px-2 py-0.5 font-semibold text-accent"
                />{" "}
                的界面组件
              </p>
              {effectiveReduced ? (
                <Badge variant="soft">柔和渐隐切换</Badge>
              ) : null}
            </div>

            <Button
              size="sm"
              variant="outline"
              disabled={autoPlayWords}
              onClick={() =>
                setWordIndex((prev) => (prev + 1) % DYNAMIC_WORDS.length)
              }
            >
              <RefreshCw className="size-3.5" aria-hidden="true" />
              {autoPlayWords ? "轮播中" : "切换词组"}
            </Button>
          </div>
        </ComponentShowcaseCard>
      ) : null}

      {visibleIds.has("floating-dock") ? (
        <ComponentShowcaseCard
          id="floating-dock"
          name="FloatingDock"
          label="磁吸停靠栏"
          note="指针靠近时弹簧放大相邻图标"
          accent={accent}
          registryKey="floating-dock"
          usageCode={floatingDockUsageCode}
        >
          <div className="flex flex-col items-center gap-4">
            <FloatingDock items={dockItems} />
            <div className="flex items-center gap-2 text-xs text-muted">
              <span>当前选中</span>
              <Badge variant="soft">{activeDockTitle}</Badge>
            </div>
          </div>
        </ComponentShowcaseCard>
      ) : null}

      {visibleIds.has("radial-menu") ? (
        <ComponentShowcaseCard
          id="radial-menu"
          name="RadialMenu"
          label="径向菜单"
          note="右键拖拽展开的极坐标快捷轮盘"
          accent={accent}
          registryKey="radial-menu"
          usageCode={radialMenuUsageCode}
          controls={
            <>
              <ControlGroup label="展开半径">
                <ControlPills
                  value={radialRadiusOption}
                  options={RADIAL_RADIUS_OPTIONS}
                  onChange={setRadialRadiusOption}
                  ariaLabel="轮盘展开半径"
                />
              </ControlGroup>
              <ControlGroup label="中心死区">
                <ControlPills
                  value={radialDeadZoneOption}
                  options={RADIAL_DEAD_ZONE_OPTIONS}
                  onChange={setRadialDeadZoneOption}
                  ariaLabel="中心死区半径"
                />
              </ControlGroup>
            </>
          }
        >
          <div className="space-y-4">
            <RadialMenuArea
              items={RADIAL_ITEMS}
              radius={radialRadius}
              deadZone={radialDeadZone}
              onSelect={(item, _index, intensity) => {
                setRadialSelection({
                  label: item.label,
                  intensity: Math.round(intensity * 100),
                });
              }}
            >
              <div
                ref={radialPadRef}
                className="flex min-h-44 flex-col items-center justify-center rounded-lg border border-dashed border-line-strong bg-surface px-4 py-6 text-center select-none"
              >
                <p className="text-sm font-medium text-ink">
                  在画布内右键按下并拖拽
                </p>
                <p className="mt-1 text-xs leading-[var(--lm-leading-body)] text-muted">
                  移出死区半径后松开触发选中，触控或单键设备可切换受控预览
                </p>
              </div>
            </RadialMenuArea>

            <RadialMenu
              open={radialPreviewOpen}
              position={radialPreviewPos}
              items={RADIAL_ITEMS}
              radius={radialRadius}
              activeIndex={radialPreviewIndex}
              intensity={0.65}
              onActiveIndexChange={setRadialPreviewIndex}
              onSelect={(item, _index, intensity) => {
                setRadialSelection({
                  label: item.label,
                  intensity: Math.round(intensity * 100),
                });
                setRadialPreviewOpen(false);
              }}
              onClose={() => setRadialPreviewOpen(false)}
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-muted">
                <span>最近选择</span>
                {radialSelection ? (
                  <Badge variant="soft" className="lm-tabular">
                    {radialSelection.label} · {radialSelection.intensity}%
                  </Badge>
                ) : (
                  <span className="text-ink-secondary">未选择</span>
                )}
              </div>

              <Button
                size="sm"
                variant={radialPreviewOpen ? "secondary" : "outline"}
                onClick={handleToggleRadialPreview}
                aria-expanded={radialPreviewOpen}
              >
                {radialPreviewOpen ? "收起预览" : "展开预览"}
              </Button>
            </div>
          </div>
        </ComponentShowcaseCard>
      ) : null}

      {visibleIds.has("elastic-cursor") ? (
        <ComponentShowcaseCard
          id="elastic-cursor"
          name="ElasticCursor"
          label="弹性光标"
          note="弹性形变、光学反色与磁吸包裹目标"
          accent={accent}
          registryKey="elastic-cursor"
          usageCode={elasticCursorUsageCode}
          controls={
            <>
              <ControlGroup label="启用光标">
                <Switch
                  size="sm"
                  checked={cursorEnabled}
                  onCheckedChange={setCursorEnabled}
                  aria-label="切换弹性光标"
                />
              </ControlGroup>
              <ControlGroup label="光学反色">
                <Switch
                  size="sm"
                  checked={cursorInvert}
                  onCheckedChange={setCursorInvert}
                  aria-label="切换光学反色"
                />
              </ControlGroup>
              <ControlGroup label="磁吸包裹">
                <Switch
                  size="sm"
                  checked={cursorWrapsTarget}
                  onCheckedChange={setCursorWrapsTarget}
                  aria-label="切换目标包裹"
                />
              </ControlGroup>
              <ControlGroup label="目标微移">
                <Switch
                  size="sm"
                  checked={cursorMovesTarget}
                  onCheckedChange={setCursorMovesTarget}
                  aria-label="切换磁吸位移"
                />
              </ControlGroup>
              <ControlGroup label="光标尺寸">
                <ControlPills
                  value={cursorDiameterOption}
                  options={CURSOR_DIAMETER_OPTIONS}
                  onChange={setCursorDiameterOption}
                  ariaLabel="光标尺寸"
                />
              </ControlGroup>
            </>
          }
        >
          <div className="space-y-3">
            <div
              ref={cursorSandboxRef}
              className="relative flex min-h-[220px] flex-col justify-between gap-6 rounded-lg border border-dashed border-line-strong bg-surface p-6"
            >
              <ElasticCursor
                containerRef={cursorSandboxRef}
                enabled={cursorEnabled}
                invert={cursorInvert}
                wrapsTarget={cursorWrapsTarget}
                movesTarget={cursorMovesTarget}
                diameter={cursorDiameter}
              />

              <div className="space-y-1">
                <div className="text-sm font-medium text-ink">交互沙盒</div>
                <p className="text-xs leading-[var(--lm-leading-body)] text-ink-secondary">
                  移入沙盒悬停磁吸目标，移入原生光标区自动隐身（仅作用于本预览区）
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button data-magnetic="true" size="sm">
                  执行操作
                </Button>
                <div
                  data-magnetic="true"
                  className="inline-flex h-8 items-center rounded-pill border border-line-strong bg-ink px-4 text-xs font-medium text-bg select-none"
                >
                  磁吸胶囊卡片
                </div>
                <Button
                  data-magnetic="true"
                  size="icon-sm"
                  variant="outline"
                  aria-label="收藏目标"
                >
                  <Star className="size-4" aria-hidden="true" />
                </Button>
                <div
                  data-no-custom-cursor="true"
                  className="inline-flex h-8 items-center rounded-md border border-line bg-bg-subtle px-3 text-xs text-muted select-none"
                >
                  原生光标区
                </div>
              </div>
            </div>

            <p className="text-xs text-muted">
              触控设备或开启减弱动效时自动释放光标层与元素位移
            </p>
          </div>
        </ComponentShowcaseCard>
      ) : null}

      {visibleIds.has("overlay-scrollbar") ? (
        <ComponentShowcaseCard
          id="overlay-scrollbar"
          name="OverlayScrollbar"
          label="悬浮滚动条"
          note="零占宽视口或容器滚动条，静止自动淡出"
          accent={accent}
          registryKey="overlay-scrollbar"
          usageCode={overlayScrollbarUsageCode}
          extraCss={OVERLAY_SCROLLBAR_EXTRA_CSS}
          controls={
            <>
              <ControlGroup label="启用滚动条">
                <Switch
                  size="sm"
                  checked={scrollbarEnabled}
                  onCheckedChange={setScrollbarEnabled}
                  aria-label="切换悬浮滚动条"
                />
              </ControlGroup>
              <ControlGroup label="常驻显示">
                <Switch
                  size="sm"
                  checked={scrollbarAlwaysVisible}
                  onCheckedChange={setScrollbarAlwaysVisible}
                  aria-label="切换常驻显示"
                />
              </ControlGroup>
              <ControlGroup label="淡出延迟">
                <ControlPills
                  value={scrollbarDelayOption}
                  options={SCROLLBAR_DELAY_OPTIONS}
                  onChange={setScrollbarDelayOption}
                  ariaLabel="悬浮滚动条淡出延迟"
                />
              </ControlGroup>
            </>
          }
        >
          <div className="space-y-2.5">
            <div className="relative overflow-hidden rounded-lg border border-line bg-surface">
              <div
                ref={scrollbarPreviewRef}
                className="h-56 divide-y divide-line overflow-y-auto px-4 pr-6"
              >
                {SCROLL_PREVIEW_ITEMS.map((item) => (
                  <div key={item.title} className="space-y-1 py-3">
                    <div className="text-sm font-medium text-ink">
                      {item.title}
                    </div>
                    <p className="text-xs leading-[var(--lm-leading-body)] text-ink-secondary">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
              <OverlayScrollbar
                containerRef={scrollbarPreviewRef}
                enabled={scrollbarEnabled}
                alwaysVisible={scrollbarAlwaysVisible}
                autoHideDelay={scrollbarAutoHideDelay}
              />
            </div>

            <p className="text-xs text-muted">
              在上方容器内滚动或拖动右侧滑块体验效果，配置仅作用于本预览容器
            </p>
          </div>
        </ComponentShowcaseCard>
      ) : null}

      {visibleIds.has("motion-provider") ? (
        <ComponentShowcaseCard
          id="motion-provider"
          name="MotionProvider"
          label="动效偏好控制"
          note="统一控制 CSS 与 JS 动效降级开关"
          accent={accent}
          registryKey="motion-provider"
          usageCode={motionProviderUsageCode}
          controls={
            <ControlGroup label="动效模式">
              <ControlPills
                value={previewMotionMode}
                options={MOTION_MODE_OPTIONS}
                onChange={setPreviewMotionMode}
                ariaLabel="局部动效模式"
              />
            </ControlGroup>
          }
        >
          <MotionProvider
            scoped
            mode={previewMotionMode}
            onModeChange={setPreviewMotionMode}
          >
            <ScopedMotionPreviewContent />
          </MotionProvider>
        </ComponentShowcaseCard>
      ) : null}
    </>
  );
}
