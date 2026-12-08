"use client";

import * as React from "react";
import {
  Bell,
  Blocks,
  Layers,
  MousePointerClick,
  PanelTop,
  Sparkles,
  Tag,
  TextCursorInput,
} from "lucide-react";
import {
  AudioBar,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  CollapsibleCard,
  DirectoryNav,
  OverlayScrollbar,
  ShowcaseCard,
  ShowcaseControlGroup,
  Switch,
  TableOfContents,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  ThemeToggle,
  cn,
  toast,
  type BadgeProps,
  type ButtonProps,
  type DirectoryNavItem,
  type LumetryTheme,
} from "@lumetry/react";
import {
  ComponentShowcaseCard,
  ControlGroup,
  ControlPills,
  type ControlOption,
} from "../component-card";
import { CATALOG_ITEMS, type AccentPresetId } from "../../lib/catalog";

export interface BasicsDemosProps {
  accent: AccentPresetId;
  visibleIds: ReadonlySet<string>;
}

const META_BY_ID = new Map(CATALOG_ITEMS.map((item) => [item.id, item]));

function getMeta(id: string) {
  const item = META_BY_ID.get(id);
  return {
    id,
    name: item?.name ?? id,
    label: item?.label ?? "",
    note: item?.note,
    registryKey: item?.registryKey ?? id,
  };
}

type ButtonVariantOption =
  | "default"
  | "secondary"
  | "outline"
  | "ghost"
  | "destructive"
  | "link";

type ButtonSizeOption = "xs" | "sm" | "default" | "lg";

const BUTTON_VARIANT_OPTIONS: readonly ControlOption<ButtonVariantOption>[] = [
  { value: "default", label: "主按钮" },
  { value: "secondary", label: "次按钮" },
  { value: "outline", label: "描边" },
  { value: "ghost", label: "幽灵" },
  { value: "destructive", label: "危险" },
  { value: "link", label: "链接" },
];

const BUTTON_SIZE_OPTIONS: readonly ControlOption<ButtonSizeOption>[] = [
  { value: "xs", label: "超小" },
  { value: "sm", label: "小" },
  { value: "default", label: "默认" },
  { value: "lg", label: "大" },
];

const BUTTON_REFERENCE_LABELS: Record<ButtonVariantOption, string> = {
  default: "保存更改",
  secondary: "暂存草稿",
  outline: "导出配置",
  ghost: "重置筛选",
  destructive: "删除项目",
  link: "查看文档",
};

function ButtonDemo({ accent }: { accent: AccentPresetId }) {
  const meta = getMeta("button");
  const [variant, setVariant] = React.useState<ButtonVariantOption>("default");
  const [size, setSize] = React.useState<ButtonSizeOption>("default");
  const [disabled, setDisabled] = React.useState(false);

  const activeLabel = BUTTON_REFERENCE_LABELS[variant];

  const usageCode = React.useMemo(() => {
    const props: string[] = [];
    if (variant !== "default") props.push(`variant="${variant}"`);
    if (size !== "default") props.push(`size="${size}"`);
    if (disabled) props.push("disabled");
    const attrText = props.length > 0 ? ` ${props.join(" ")}` : "";
    return [
      'import { Button } from "@lumetry/react";',
      "",
      "export function Example() {",
      `  return <Button${attrText}>${activeLabel}</Button>;`,
      "}",
    ].join("\n");
  }, [activeLabel, disabled, size, variant]);

  return (
    <ComponentShowcaseCard
      {...meta}
      accent={accent}
      usageCode={usageCode}
      controls={
        <>
          <ControlGroup label="样式">
            <ControlPills
              value={variant}
              options={BUTTON_VARIANT_OPTIONS}
              onChange={setVariant}
              ariaLabel="按钮样式"
            />
          </ControlGroup>
          <ControlGroup label="尺寸">
            <ControlPills
              value={size}
              options={BUTTON_SIZE_OPTIONS}
              onChange={setSize}
              ariaLabel="按钮尺寸"
            />
          </ControlGroup>
          <ControlGroup label="禁用">
            <Switch
              size="sm"
              checked={disabled}
              onCheckedChange={setDisabled}
              aria-label="禁用按钮"
            />
          </ControlGroup>
        </>
      }
    >
      <div className="flex min-h-11 items-center">
        <Button
          variant={variant as ButtonProps["variant"]}
          size={size as ButtonProps["size"]}
          disabled={disabled}
        >
          {activeLabel}
        </Button>
      </div>
    </ComponentShowcaseCard>
  );
}

type BadgeVariantOption =
  | "default"
  | "soft"
  | "secondary"
  | "outline"
  | "success"
  | "warning"
  | "destructive";

const BADGE_VARIANT_OPTIONS: readonly ControlOption<BadgeVariantOption>[] = [
  { value: "default", label: "主色" },
  { value: "soft", label: "浅色" },
  { value: "secondary", label: "次级" },
  { value: "outline", label: "描边" },
  { value: "success", label: "成功" },
  { value: "warning", label: "警告" },
  { value: "destructive", label: "危险" },
];

const BADGE_LABELS: Record<BadgeVariantOption, string> = {
  default: "已发布",
  soft: "测试版",
  secondary: "草稿",
  outline: "只读",
  success: "运行正常",
  warning: "待审核",
  destructive: "已停用",
};

function BadgeDemo({ accent }: { accent: AccentPresetId }) {
  const meta = getMeta("badge");
  const [variant, setVariant] = React.useState<BadgeVariantOption>("default");

  const activeLabel = BADGE_LABELS[variant];

  const usageCode = React.useMemo(() => {
    const attrText = variant !== "default" ? ` variant="${variant}"` : "";
    return [
      'import { Badge } from "@lumetry/react";',
      "",
      "export function Example() {",
      `  return <Badge${attrText}>${activeLabel}</Badge>;`,
      "}",
    ].join("\n");
  }, [activeLabel, variant]);

  return (
    <ComponentShowcaseCard
      {...meta}
      accent={accent}
      usageCode={usageCode}
      controls={
        <ControlGroup label="样式">
          <ControlPills
            value={variant}
            options={BADGE_VARIANT_OPTIONS}
            onChange={setVariant}
            ariaLabel="徽章样式"
          />
        </ControlGroup>
      }
    >
      <div className="flex min-h-7 items-center">
        <Badge variant={variant as BadgeProps["variant"]}>{activeLabel}</Badge>
      </div>
    </ComponentShowcaseCard>
  );
}

function CardDemo({ accent }: { accent: AccentPresetId }) {
  const meta = getMeta("card");
  const [showFooter, setShowFooter] = React.useState(true);

  const usageCode = React.useMemo(() => {
    const imports = [
      ...(showFooter ? ["Button"] : []),
      "Card",
      "CardContent",
      "CardDescription",
      ...(showFooter ? ["CardFooter"] : []),
      "CardHeader",
      "CardTitle",
    ];
    const lines = [
      `import { ${imports.join(", ")} } from "@lumetry/react";`,
      "",
      "export function Example() {",
      "  return (",
      '    <Card className="max-w-md">',
      "      <CardHeader>",
      "        <CardTitle>工作区配额</CardTitle>",
      "        <CardDescription>当前周期的接口调用与存储占用</CardDescription>",
      "      </CardHeader>",
      '      <CardContent className="space-y-2 text-sm">',
      '        <div className="flex items-center justify-between">',
      '          <span className="text-muted">本月调用</span>',
      '          <span className="lm-tabular font-mono text-ink">12,480 / 50,000</span>',
      "        </div>",
      '        <div className="flex items-center justify-between">',
      '          <span className="text-muted">存储占用</span>',
      '          <span className="lm-tabular font-mono text-ink">1.8 GB</span>',
      "        </div>",
      "      </CardContent>",
    ];

    if (showFooter) {
      lines.push(
        '      <CardFooter className="justify-between">',
        '        <span className="lm-tabular text-xs text-muted">更新于 14:20</span>',
        '        <Button size="xs" variant="outline">调整限额</Button>',
        "      </CardFooter>",
      );
    }

    lines.push("    </Card>", "  );", "}");
    return lines.join("\n");
  }, [showFooter]);

  return (
    <ComponentShowcaseCard
      {...meta}
      accent={accent}
      usageCode={usageCode}
      controls={
        <ControlGroup label="底部操作栏">
          <Switch
            size="sm"
            checked={showFooter}
            onCheckedChange={setShowFooter}
            aria-label="显示卡片底栏"
          />
        </ControlGroup>
      }
    >
      <Card className="max-w-md">
        <CardHeader>
          <CardTitle>工作区配额</CardTitle>
          <CardDescription>当前周期的接口调用与存储占用</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted">本月调用</span>
            <span className="lm-tabular font-mono text-ink">
              12,480 / 50,000
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted">存储占用</span>
            <span className="lm-tabular font-mono text-ink">1.8 GB</span>
          </div>
        </CardContent>
        {showFooter ? (
          <CardFooter className="justify-between">
            <span className="lm-tabular text-xs text-muted">更新于 14:20</span>
            <Button size="sm" variant="outline">
              调整限额
            </Button>
          </CardFooter>
        ) : null}
      </Card>
    </ComponentShowcaseCard>
  );
}

type TabsVariantOption = "default" | "line";

const TABS_VARIANT_OPTIONS: readonly ControlOption<TabsVariantOption>[] = [
  { value: "default", label: "胶囊分段" },
  { value: "line", label: "底线切换" },
];

function TabsDemo({ accent }: { accent: AccentPresetId }) {
  const meta = getMeta("tabs");
  const [variant, setVariant] = React.useState<TabsVariantOption>("default");

  const usageCode = React.useMemo(() => {
    const listAttr = variant !== "default" ? ` variant="${variant}"` : "";
    return [
      'import { Tabs, TabsContent, TabsList, TabsTrigger } from "@lumetry/react";',
      "",
      "export function Example() {",
      "  return (",
      '    <Tabs defaultValue="overview">',
      `      <TabsList${listAttr}>`,
      '        <TabsTrigger value="overview">概览</TabsTrigger>',
      '        <TabsTrigger value="config">配置</TabsTrigger>',
      '        <TabsTrigger value="logs">日志</TabsTrigger>',
      "      </TabsList>",
      '      <TabsContent value="overview">服务运行状态与部署概览</TabsContent>',
      '      <TabsContent value="config">环境变量与缓存策略</TabsContent>',
      '      <TabsContent value="logs">最近发布记录</TabsContent>',
      "    </Tabs>",
      "  );",
      "}",
    ].join("\n");
  }, [variant]);

  return (
    <ComponentShowcaseCard
      {...meta}
      accent={accent}
      usageCode={usageCode}
      controls={
        <ControlGroup label="样式">
          <ControlPills
            value={variant}
            options={TABS_VARIANT_OPTIONS}
            onChange={setVariant}
            ariaLabel="标签页样式"
          />
        </ControlGroup>
      }
    >
      <Tabs defaultValue="overview" className="max-w-lg">
        <TabsList variant={variant}>
          <TabsTrigger value="overview">概览</TabsTrigger>
          <TabsTrigger value="config">配置</TabsTrigger>
          <TabsTrigger value="logs">日志</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <Card>
            <CardContent className="space-y-2 p-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted">服务状态</span>
                <Badge variant="success">运行正常</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">平均响应</span>
                <span className="lm-tabular font-mono text-ink">42 ms</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="config">
          <Card>
            <CardContent className="space-y-2 p-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted">超时阈值</span>
                <span className="lm-tabular font-mono text-ink">15 s</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">缓存策略</span>
                <span className="text-ink">后台刷新并复用缓存</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logs">
          <Card>
            <CardContent className="space-y-1.5 p-4 font-mono text-xs text-ink-secondary">
              <div className="lm-tabular">14:18:04  构建镜像完成</div>
              <div className="lm-tabular">14:18:19  健康检查通过</div>
              <div className="lm-tabular">14:18:22  流量切换至新版本</div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </ComponentShowcaseCard>
  );
}

function CollapsibleCardDemo({ accent }: { accent: AccentPresetId }) {
  const meta = getMeta("collapsible-card");
  const [defaultOpen, setDefaultOpen] = React.useState(true);

  const usageCode = React.useMemo(() => {
    const openProp = !defaultOpen ? "\n      defaultOpen={false}" : "";
    return [
      'import { CollapsibleCard } from "@lumetry/react";',
      "",
      "export function Example() {",
      "  return (",
      "    <CollapsibleCard",
      '      title="自动归档策略"',
      `      description="按周期清理过期构建产物与临时缓存"${openProp}`,
      "    >",
      "      保留最近 30 天记录，每日 03:00 执行清理。",
      "    </CollapsibleCard>",
      "  );",
      "}",
    ].join("\n");
  }, [defaultOpen]);

  return (
    <ComponentShowcaseCard
      {...meta}
      accent={accent}
      usageCode={usageCode}
      controls={
        <ControlGroup label="默认展开">
          <Switch
            size="sm"
            checked={defaultOpen}
            onCheckedChange={setDefaultOpen}
            aria-label="默认展开折叠卡片"
          />
        </ControlGroup>
      }
    >
      <CollapsibleCard
        key={String(defaultOpen)}
        defaultOpen={defaultOpen}
        title="自动归档策略"
        description="按周期清理过期构建产物与临时缓存"
        className="max-w-lg"
      >
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-muted">保留周期</span>
            <span className="lm-tabular font-mono text-ink">30 天</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted">执行时间</span>
            <span className="lm-tabular font-mono text-ink">每日 03:00</span>
          </div>
        </div>
      </CollapsibleCard>
    </ComponentShowcaseCard>
  );
}

type ThemeToggleVariantOption = "ghost" | "outline" | "secondary";

const THEME_TOGGLE_VARIANT_OPTIONS: readonly ControlOption<ThemeToggleVariantOption>[] =
  [
    { value: "ghost", label: "幽灵" },
    { value: "outline", label: "描边" },
    { value: "secondary", label: "次级" },
  ];

const THEME_TRANSITION_CSS = [
  "::view-transition-old(root),",
  "::view-transition-new(root) {",
  "  animation-duration: var(--lm-dur-4);",
  "  animation-timing-function: var(--lm-ease-in-out);",
  "}",
  "",
  'html[data-theme-transition="css"]:not([data-motion="off"]),',
  'html[data-theme-transition="css"]:not([data-motion="off"]) *,',
  'html[data-theme-transition="css"]:not([data-motion="off"]) *::before,',
  'html[data-theme-transition="css"]:not([data-motion="off"]) *::after {',
  "  transition-property: background-color, color, border-color, fill, stroke, box-shadow !important;",
  "  transition-duration: var(--lm-dur-4) !important;",
  "  transition-timing-function: var(--lm-ease-in-out) !important;",
  "}",
].join("\n");

function ThemeToggleDemo({ accent }: { accent: AccentPresetId }) {
  const meta = getMeta("theme-toggle");
  // Strictly isolated local theme preview — never mutates the outer page theme
  const [previewTheme, setPreviewTheme] = React.useState<LumetryTheme>("light");
  const [transition, setTransition] = React.useState(true);
  const [variant, setVariant] =
    React.useState<ThemeToggleVariantOption>("outline");

  const usageCode = React.useMemo(() => {
    const extraProps: string[] = [];
    if (variant !== "outline") {
      extraProps.push(`      variant="${variant}"`);
    }
    if (!transition) {
      extraProps.push("      transition={false}");
    }
    return [
      'import { useTheme } from "next-themes";',
      'import { ThemeToggle } from "@lumetry/react";',
      "",
      "export function Example() {",
      "  const { resolvedTheme, setTheme } = useTheme();",
      "",
      "  return (",
      "    <ThemeToggle",
      '      theme={resolvedTheme === "dark" ? "dark" : "light"}',
      "      onThemeChange={(next) => setTheme(next)}",
      ...extraProps,
      "    />",
      "  );",
      "}",
    ].join("\n");
  }, [transition, variant]);

  return (
    <ComponentShowcaseCard
      {...meta}
      accent={accent}
      usageCode={usageCode}
      extraCss={transition ? THEME_TRANSITION_CSS : undefined}
      controls={
        <>
          <ControlGroup label="过渡动画">
            <Switch
              size="sm"
              checked={transition}
              onCheckedChange={setTransition}
              aria-label="开启主题过渡动画"
            />
          </ControlGroup>
          <ControlGroup label="样式">
            <ControlPills
              value={variant}
              options={THEME_TOGGLE_VARIANT_OPTIONS}
              onChange={setVariant}
              ariaLabel="主题切换按钮样式"
            />
          </ControlGroup>
        </>
      }
    >
      <div
        data-theme={previewTheme}
        data-accent={accent === "default" ? undefined : accent}
        className={cn(
          previewTheme === "dark" && "dark",
          "flex max-w-md items-center justify-between gap-4 rounded-lg border border-line bg-bg p-4 text-ink transition-colors duration-[var(--lm-dur-2)] ease-[var(--lm-ease-in-out)]",
        )}
      >
        <div className="space-y-0.5">
          <div className="text-sm font-medium text-ink">预览画布</div>
          <div className="text-xs text-muted">
            当前为{previewTheme === "dark" ? "深色" : "浅色"}主题，仅作用于本预览区
          </div>
        </div>
        <ThemeToggle
          theme={previewTheme}
          onThemeChange={setPreviewTheme}
          transition={transition}
          variant={variant}
        />
      </div>
    </ComponentShowcaseCard>
  );
}

function DirectoryNavDemo({ accent }: { accent: AccentPresetId }) {
  const meta = getMeta("directory-nav");
  const [collapsible, setCollapsible] = React.useState(true);
  const [showIcons, setShowIcons] = React.useState(true);
  const [activeId, setActiveId] = React.useState("demo-button");

  const sampleItems = React.useMemo<DirectoryNavItem[]>(
    () => [
      {
        id: "group-basics",
        label: "基础控件",
        icon: showIcons ? <Blocks /> : undefined,
        children: [
          {
            id: "demo-button",
            label: "按钮",
            icon: showIcons ? <MousePointerClick /> : undefined,
          },
          {
            id: "demo-badge",
            label: "徽章",
            icon: showIcons ? <Tag /> : undefined,
          },
          {
            id: "demo-tabs",
            label: "标签页",
            icon: showIcons ? <PanelTop /> : undefined,
          },
        ],
      },
      {
        id: "group-feedback",
        label: "交互与反馈",
        icon: showIcons ? <Layers /> : undefined,
        children: [
          {
            id: "demo-input",
            label: "输入框",
            icon: showIcons ? <TextCursorInput /> : undefined,
          },
          {
            id: "demo-toast",
            label: "通知提示",
            icon: showIcons ? <Bell /> : undefined,
          },
          {
            id: "demo-motion",
            label: "动效节奏",
            icon: showIcons ? <Sparkles /> : undefined,
          },
        ],
      },
    ],
    [showIcons],
  );

  const activeLabel = React.useMemo(() => {
    for (const group of sampleItems) {
      const hit = group.children?.find((child) => child.id === activeId);
      if (hit) return hit.label;
    }
    return "按钮";
  }, [activeId, sampleItems]);

  const usageCode = React.useMemo(() => {
    const propsLines = ["items={items}", 'targetIdPrefix="item-"', "scrollSpy"];
    if (!collapsible) propsLines.push("collapsible={false}");
    return [
      'import { Blocks, MousePointerClick, Tag } from "lucide-react";',
      'import { DirectoryNav, type DirectoryNavItem } from "@lumetry/react";',
      "",
      "const items: DirectoryNavItem[] = [",
      "  {",
      '    id: "basics",',
      '    label: "基础控件",',
      ...(showIcons ? ["    icon: <Blocks />,"] : []),
      "    children: [",
      showIcons
        ? '      { id: "button", label: "按钮", icon: <MousePointerClick /> },'
        : '      { id: "button", label: "按钮" },',
      showIcons
        ? '      { id: "badge", label: "徽章", icon: <Tag /> },'
        : '      { id: "badge", label: "徽章" },',
      "    ],",
      "  },",
      "];",
      "",
      "export function Sidebar() {",
      "  return (",
      "    <DirectoryNav",
      ...propsLines.map((line) => `      ${line}`),
      "    />",
      "  );",
      "}",
    ].join("\n");
  }, [collapsible, showIcons]);

  return (
    <ComponentShowcaseCard
      {...meta}
      accent={accent}
      usageCode={usageCode}
      controls={
        <>
          <ControlGroup label="可折叠分组">
            <Switch
              size="sm"
              checked={collapsible}
              onCheckedChange={setCollapsible}
              aria-label="允许折叠分组"
            />
          </ControlGroup>
          <ControlGroup label="显示图标">
            <Switch
              size="sm"
              checked={showIcons}
              onCheckedChange={setShowIcons}
              aria-label="显示目录图标"
            />
          </ControlGroup>
        </>
      }
    >
      <div className="grid max-w-2xl gap-4 sm:grid-cols-[220px_1fr]">
        <Card className="p-3.5">
          <DirectoryNav
            items={sampleItems}
            activeId={activeId}
            onSelect={(item) => setActiveId(item.id)}
            scrollSpy={false}
            scrollOnSelect={false}
            collapsible={collapsible}
            ariaLabel="示例目录树"
          />
        </Card>
        <Card className="flex flex-col justify-between p-4">
          <div className="space-y-1.5">
            <div className="text-xs text-muted">当前定位</div>
            <div className="font-display text-base font-semibold text-ink">
              {activeLabel}
            </div>
            <p className="text-xs leading-[var(--lm-leading-body)] text-ink-secondary">
              一级分组展示分类图标与较大标题，子级沿导轨逐层缩进，点击即可平滑定位对应模块。
            </p>
          </div>
        </Card>
      </div>
    </ComponentShowcaseCard>
  );
}

type TocVariantOption = "floating" | "plain";

const TOC_VARIANT_OPTIONS: readonly ControlOption<TocVariantOption>[] = [
  { value: "floating", label: "浮动卡片" },
  { value: "plain", label: "无框导轨" },
];

const TOC_ARTICLE_SECTIONS = [
  {
    id: "toc-demo-overview",
    title: "设计原则与语义架构",
    paragraphs: [
      "Lumetry 将界面结构与品牌视觉彻底分离：所有组件只消费统一的语义变量槽位，而不是写死某个调色板里的裸色值。无论接入哪种品牌色，组件内部圆角、边框层级与交互反馈都保持一致。",
      "在排版层面，正文默认遵循 1.6 行高，长文阅读区域提升至 1.75 行高；涉及计数器、倒计时或表格读数时统一启用等宽数字，避免数值刷新导致版面左右抖动。",
    ],
    subs: [
      {
        id: "toc-demo-contrast",
        title: "OKLCH 对比度与表面层级",
        body: "浅色与深色模式各自通过 OKLCH 感知亮度精确校准。画布、次级画布、卡片表面与浮层之间保持克制的明度差，正文与次级说明文字严格满足 WCAG AA 对比度要求，彻底消除低对比灰字。",
      },
      {
        id: "toc-demo-tokens",
        title: "零构建依赖纯 CSS 变量",
        body: "基础变量与默认主题均以标准 CSS 发布，不掺杂特定打包器的专有指令；即使在纯 HTML 或非 Tailwind 项目中，也可以直接通过 CSS 自定义属性消费完整设计令牌。",
      },
    ],
  },
  {
    id: "toc-demo-motion",
    title: "正反对称的可打断动效",
    paragraphs: [
      "每个交互状态的入场与退场都遵循镜像曲线与一致的时长阶梯。当用户在动画播放到一半时反向触发操作，元素能够从当前实时位置自然折返，而不是跳回起点重放。",
    ],
    subs: [
      {
        id: "toc-demo-reduced",
        title: "减弱动效与柔和渐隐",
        body: "当系统开启「减弱动态效果」或页面切换为减弱模式时，所有位移、缩放与旋转过渡都会自动取消，同时关键浮层与面板保留约 150ms 的纯透明度渐显渐隐，避免内容生硬闪现。",
      },
    ],
  },
  {
    id: "toc-demo-a11y",
    title: "无头交互原语与键盘可达性",
    paragraphs: [
      "弹窗、下拉选择、浮层、开关与标签页均构建在无头交互原语之上，默认具备完整的焦点管理、方向键导航、Escape 关闭与屏幕阅读器语义属性。",
      "在移动端窄屏环境下，弹窗会自动切换为更顺手的底部抽屉形态，无需为桌面端与移动端维护两套组件代码。",
    ],
    subs: [
      {
        id: "toc-demo-scrollspy",
        title: "目录滚动联动机制",
        body: "正文浮动目录会自动解析容器内的二级与三级标题，构建嵌套缩进导轨，并通过滚动位置监听实时同步高亮当前章节，同时支持点击平滑定位与折叠收起。",
      },
    ],
  },
  {
    id: "toc-demo-delivery",
    title: "装包与源码复制双模交付",
    paragraphs: [
      "你可以直接通过包管理器安装 @lumetry/react 与 @lumetry/tokens，也可以点击展示页中的「获取组件」，按当前配置直接复制或下载独立 .tsx 源码以及该组件所需的最小纯 CSS 变量集合。",
    ],
    subs: [],
  },
] as const;

function TableOfContentsDemo({ accent }: { accent: AccentPresetId }) {
  const meta = getMeta("table-of-contents");
  const [variant, setVariant] = React.useState<TocVariantOption>("floating");
  const [collapsible, setCollapsible] = React.useState(true);
  const articleRef = React.useRef<HTMLDivElement>(null);

  const usageCode = React.useMemo(() => {
    const extraProps: string[] = [];
    if (variant !== "floating") extraProps.push(`variant="${variant}"`);
    if (!collapsible) extraProps.push("collapsible={false}");

    return [
      'import { useRef } from "react";',
      'import { TableOfContents } from "@lumetry/react";',
      "",
      "export function ArticleLayout({ children }: { children: React.ReactNode }) {",
      "  const articleRef = useRef<HTMLDivElement>(null);",
      "",
      "  return (",
      '    <div className="grid gap-8 lg:grid-cols-[1fr_220px]">',
      "      <article ref={articleRef}>{children}</article>",
      "      <TableOfContents",
      "        containerRef={articleRef}",
      ...extraProps.map((line) => `        ${line}`),
      "      />",
      "    </div>",
      "  );",
      "}",
    ].join("\n");
  }, [collapsible, variant]);

  return (
    <ComponentShowcaseCard
      {...meta}
      accent={accent}
      usageCode={usageCode}
      controls={
        <>
          <ControlGroup label="样式">
            <ControlPills
              value={variant}
              options={TOC_VARIANT_OPTIONS}
              onChange={setVariant}
              ariaLabel="目录样式"
            />
          </ControlGroup>
          {variant === "floating" ? (
            <ControlGroup label="可收起面板">
              <Switch
                size="sm"
                checked={collapsible}
                onCheckedChange={setCollapsible}
                aria-label="允许收起浮动目录"
              />
            </ControlGroup>
          ) : null}
        </>
      }
    >
      <div className="grid gap-5 md:grid-cols-[1fr_232px]">
        <div className="relative overflow-hidden rounded-lg border border-line bg-surface">
          <div
            ref={articleRef}
            className="h-[400px] space-y-6 overflow-y-auto p-6 pr-7 text-sm leading-[var(--lm-leading-reading)]"
          >
            {TOC_ARTICLE_SECTIONS.map((sec) => (
              <section key={sec.id} className="space-y-3">
                <h2
                  id={sec.id}
                  className="font-display text-base font-semibold tracking-[var(--lm-track-tight)] text-ink"
                >
                  {sec.title}
                </h2>
                {sec.paragraphs.map((paragraph, pIndex) => (
                  <p
                    key={pIndex}
                    className="text-[13px] leading-[var(--lm-leading-reading)] text-ink-secondary"
                  >
                    {paragraph}
                  </p>
                ))}
                {sec.subs.map((sub) => (
                  <div
                    key={sub.id}
                    className="space-y-1.5 border-l-2 border-line pl-3.5"
                  >
                    <h3
                      id={sub.id}
                      className="text-sm font-medium text-ink"
                    >
                      {sub.title}
                    </h3>
                    <p className="text-[13px] leading-[var(--lm-leading-reading)] text-muted">
                      {sub.body}
                    </p>
                  </div>
                ))}
              </section>
            ))}
          </div>
          <OverlayScrollbar containerRef={articleRef} />
        </div>

        <TableOfContents
          containerRef={articleRef}
          scrollContainerRef={articleRef}
          scrollOffset={32}
          variant={variant}
          collapsible={collapsible}
          sticky={false}
          title="正文目录"
        />
      </div>
    </ComponentShowcaseCard>
  );
}

type CachePolicyOption = "aggressive" | "revalidate" | "bypass";

const CACHE_POLICY_OPTIONS: readonly ControlOption<CachePolicyOption>[] = [
  { value: "aggressive", label: "强缓存" },
  { value: "revalidate", label: "协商刷新" },
  { value: "bypass", label: "直连回源" },
];

const CACHE_POLICY_META: Record<
  CachePolicyOption,
  { hitRate: string; ttl: string; note: string }
> = {
  aggressive: {
    hitRate: "98.4%",
    ttl: "24h",
    note: "边缘节点直接命中返回，适合静态与低频变更内容",
  },
  revalidate: {
    hitRate: "91.2%",
    ttl: "60s + SWR",
    note: "过期后后台静默刷新并立即返回旧副本，兼顾新鲜度",
  },
  bypass: {
    hitRate: "0.0%",
    ttl: "实时回源",
    note: "跳过边缘缓存直达源站，适合调试与强一致接口",
  },
};

function ShowcaseCardDemo({ accent }: { accent: AccentPresetId }) {
  const meta = getMeta("showcase-card");
  const [showControls, setShowControls] = React.useState(true);
  const [copyable, setCopyable] = React.useState(true);
  const [enabled, setEnabled] = React.useState(true);
  const [policy, setPolicy] = React.useState<CachePolicyOption>("revalidate");
  const [prewarm, setPrewarm] = React.useState(true);

  const policyMeta = CACHE_POLICY_META[policy];

  const usageCode = React.useMemo(() => {
    const lines = [
      'import { Badge, Button, ShowcaseCard, ShowcaseControlGroup, Switch } from "@lumetry/react";',
      "",
      "export function CacheModuleSection() {",
      "  return (",
      "    <ShowcaseCard",
      '      title="边缘缓存加速"',
      '      identifier="edge-cache"',
      ...(copyable ? [] : ["      copyable={false}"]),
      '      description="顶栏提供板块总操作，中部承载副状态控制，底部呈现核心内容"',
      "      action={",
      '        <Button size="xs" variant="outline">立即刷新缓存</Button>',
      "      }",
      ...(showControls
        ? [
            "      controls={",
            '        <ShowcaseControlGroup label="自动预热">',
            '          <Switch size="sm" defaultChecked aria-label="自动预热" />',
            "        </ShowcaseControlGroup>",
            "      }",
          ]
        : []),
      "    >",
      '      <Badge variant="success">命中率 91.2%</Badge>',
      "    </ShowcaseCard>",
      "  );",
      "}",
    ];
    return lines.join("\n");
  }, [copyable, showControls]);

  return (
    <ComponentShowcaseCard
      {...meta}
      accent={accent}
      usageCode={usageCode}
      controls={
        <>
          <ControlGroup label="副状态控制条">
            <Switch
              size="sm"
              checked={showControls}
              onCheckedChange={setShowControls}
              aria-label="显示副状态控制条"
            />
          </ControlGroup>
          <ControlGroup label="标识可复制">
            <Switch
              size="sm"
              checked={copyable}
              onCheckedChange={setCopyable}
              aria-label="开启标识可复制"
            />
          </ControlGroup>
        </>
      }
    >
      <ShowcaseCard
        title="边缘缓存加速"
        identifier="edge-cache"
        copyable={copyable}
        onCopy={(val) => toast.success(`已复制板块标识 ${val}`)}
        description="将板块总操作、副状态控制与内容区统一收口在同一容器内"
        action={
          <div className="flex items-center gap-2">
            <Button
              size="xs"
              variant="outline"
              disabled={!enabled}
              onClick={() => toast.success("已触发全网边缘缓存刷新")}
            >
              刷新缓存
            </Button>
            <Button
              size="xs"
              variant={enabled ? "secondary" : "default"}
              onClick={() => setEnabled((v) => !v)}
            >
              {enabled ? "暂停模块" : "启用模块"}
            </Button>
          </div>
        }
        controls={
          showControls ? (
            <>
              <ShowcaseControlGroup label="策略">
                <ControlPills
                  value={policy}
                  options={CACHE_POLICY_OPTIONS}
                  onChange={setPolicy}
                  ariaLabel="缓存策略"
                />
              </ShowcaseControlGroup>
              <ShowcaseControlGroup label="自动预热">
                <Switch
                  size="sm"
                  checked={prewarm}
                  disabled={!enabled}
                  onCheckedChange={setPrewarm}
                  aria-label="自动预热开关"
                />
              </ShowcaseControlGroup>
            </>
          ) : undefined
        }
        className="max-w-2xl"
      >
        <div className="space-y-3">
          <div className="grid gap-2.5 sm:grid-cols-3">
            <div className="rounded-md border border-line bg-surface p-3">
              <div className="text-[11px] text-muted">板块状态</div>
              <div className="mt-1">
                <Badge variant={enabled ? "success" : "secondary"}>
                  {enabled ? "运行中" : "已暂停"}
                </Badge>
              </div>
            </div>
            <div className="rounded-md border border-line bg-surface p-3">
              <div className="text-[11px] text-muted">命中率</div>
              <div className="lm-tabular mt-1 font-mono text-sm font-semibold text-ink">
                {enabled ? policyMeta.hitRate : "—"}
              </div>
            </div>
            <div className="rounded-md border border-line bg-surface p-3">
              <div className="text-[11px] text-muted">缓存周期 / 预热</div>
              <div className="lm-tabular mt-1 font-mono text-sm font-semibold text-ink">
                {enabled ? `${policyMeta.ttl} · ${prewarm ? "预热开" : "预热关"}` : "未生效"}
              </div>
            </div>
          </div>
          <p className="text-xs leading-[var(--lm-leading-body)] text-muted">
            {policyMeta.note}
          </p>
        </div>
      </ShowcaseCard>
    </ComponentShowcaseCard>
  );
}

const AUDIO_BAR_DEMO_SRC = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/audio/audio-bar-demo.mp3`;

function AudioBarDemo({ accent }: { accent: AccentPresetId }) {
  const [showTitle, setShowTitle] = React.useState(true);
  const [showReplay, setShowReplay] = React.useState(true);
  const [showProgress, setShowProgress] = React.useState(true);
  const [allowSeek, setAllowSeek] = React.useState(true);
  const [showPlaybackRate, setShowPlaybackRate] = React.useState(true);
  const usageCode = [
    'import { AudioBar } from "@lumetry/react";',
    "",
    "<AudioBar",
    '  src="/audio/audio-bar-demo.mp3"',
    '  title="八秒试听"',
    `  showTitle={${showTitle}}`,
    `  showReplay={${showReplay}}`,
    `  showProgress={${showProgress}}`,
    `  allowSeek={${allowSeek}}`,
    `  showPlaybackRate={${showPlaybackRate}}`,
    "/>",
  ].join("\\n");

  return (
    <ComponentShowcaseCard
      {...getMeta("audio-bar")}
      accent={accent}
      usageCode={usageCode}
      controls={
        <>
          {([
            [showTitle, setShowTitle, "标题"],
            [showReplay, setShowReplay, "重播"],
            [showProgress, setShowProgress, "进度条"],
            [allowSeek, setAllowSeek, "拖拽进度"],
            [showPlaybackRate, setShowPlaybackRate, "倍速"],
          ] as const).map(([checked, onCheckedChange, label]) => (
            <ControlGroup key={label} label={label}>
              <Switch
                size="sm"
                checked={checked}
                onCheckedChange={onCheckedChange}
                aria-label={label}
                disabled={label === "拖拽进度" && !showProgress}
              />
            </ControlGroup>
          ))}
        </>
      }
    >
      <div className="mx-auto w-full max-w-xl">
        <AudioBar
          src={AUDIO_BAR_DEMO_SRC}
          title="八秒试听"
          showTitle={showTitle}
          showReplay={showReplay}
          showProgress={showProgress}
          allowSeek={allowSeek}
          showPlaybackRate={showPlaybackRate}
        />
      </div>
    </ComponentShowcaseCard>
  );
}

export function BasicsDemos({ accent, visibleIds }: BasicsDemosProps) {
  return (
    <>
      {visibleIds.has("audio-bar") ? <AudioBarDemo accent={accent} /> : null}
      {visibleIds.has("button") ? <ButtonDemo accent={accent} /> : null}
      {visibleIds.has("badge") ? <BadgeDemo accent={accent} /> : null}
      {visibleIds.has("card") ? <CardDemo accent={accent} /> : null}
      {visibleIds.has("showcase-card") ? (
        <ShowcaseCardDemo accent={accent} />
      ) : null}
      {visibleIds.has("tabs") ? <TabsDemo accent={accent} /> : null}
      {visibleIds.has("collapsible-card") ? (
        <CollapsibleCardDemo accent={accent} />
      ) : null}
      {visibleIds.has("theme-toggle") ? (
        <ThemeToggleDemo accent={accent} />
      ) : null}
      {visibleIds.has("directory-nav") ? (
        <DirectoryNavDemo accent={accent} />
      ) : null}
      {visibleIds.has("table-of-contents") ? (
        <TableOfContentsDemo accent={accent} />
      ) : null}
    </>
  );
}
