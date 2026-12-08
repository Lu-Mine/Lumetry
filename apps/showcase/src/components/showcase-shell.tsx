"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import {
  AlignLeft,
  AppWindow,
  AudioLines,
  Bell,
  Blocks,
  Check,
  ChevronsUpDown,
  ClipboardCheck,
  Compass,
  Copy,
  Download,
  Flag,
  FolderTree,
  Gauge,
  GitBranch,
  Hash,
  Highlighter,
  Home,
  Info,
  KeyRound,
  Layers,
  LayoutGrid,
  List,
  ListFilter,
  ListTree,
  MessageSquare,
  MousePointer2,
  MousePointerClick,
  Palette,
  PanelTop,
  Phone,
  Route,
  ScrollText,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Square,
  SunMoon,
  SwatchBook,
  Tag,
  TextCursorInput,
  ToggleRight,
  Type,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DirectoryNav,
  MotionProvider,
  OverlayScrollbar,
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
  SearchBox,
  Tabs,
  TabsList,
  TabsTrigger,
  ThemeToggle,
  ToastProvider,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  Tour,
  cn,
  toast,
  useMotionPreference,
  type DirectoryNavItem,
  type MotionMode,
  type SearchBoxItem,
  type TourStep,
} from "@lumetry/react";
import { LumetryHeroEmblem, LumetryLogo } from "./lumetry-logo";
import { BasicsDemos } from "./demos/basics-demos";
import { FormsDemos } from "./demos/forms-demos";
import { OverlaysDemos } from "./demos/overlays-demos";
import { MotionDemos } from "./demos/motion-demos";
import { TokensAndCoreDemos } from "./demos/tokens-and-core-demos";
import {
  ACCENT_PRESETS,
  CATALOG_CATEGORIES,
  CATALOG_ITEMS,
  SEARCH_SUGGESTIONS,
  buildFullTokensCss,
  copyToClipboard,
  downloadTextFile,
  getRegistryEntry,
  type AccentPresetId,
  type CatalogCategoryId,
} from "../lib/catalog";
import { searchCatalogItems } from "../lib/catalog-search";

const MOTION_MODES: ReadonlyArray<{ id: MotionMode; label: string }> = [
  { id: "system", label: "系统" },
  { id: "on", label: "开" },
  { id: "off", label: "关" },
];

const INSTALL_CMD = "pnpm add @lumetry/react @lumetry/tokens";

const CATEGORY_ICONS: Record<CatalogCategoryId, React.ReactNode> = {
  basics: <Blocks aria-hidden="true" />,
  forms: <TextCursorInput aria-hidden="true" />,
  overlays: <Layers aria-hidden="true" />,
  motion: <Sparkles aria-hidden="true" />,
  tokens: <Palette aria-hidden="true" />,
  core: <GitBranch aria-hidden="true" />,
};

const ITEM_ICONS: Record<string, React.ReactNode> = {
  "audio-bar": <AudioLines aria-hidden="true" />,
  button: <MousePointerClick aria-hidden="true" />,
  badge: <Tag aria-hidden="true" />,
  card: <Square aria-hidden="true" />,
  "showcase-card": <LayoutGrid aria-hidden="true" />,
  tabs: <PanelTop aria-hidden="true" />,
  "collapsible-card": <ChevronsUpDown aria-hidden="true" />,
  "theme-toggle": <SunMoon aria-hidden="true" />,
  "directory-nav": <FolderTree aria-hidden="true" />,
  "table-of-contents": <ListTree aria-hidden="true" />,
  input: <TextCursorInput aria-hidden="true" />,
  "search-box": <Search aria-hidden="true" />,
  textarea: <AlignLeft aria-hidden="true" />,
  field: <ClipboardCheck aria-hidden="true" />,
  select: <ListFilter aria-hidden="true" />,
  switch: <ToggleRight aria-hidden="true" />,
  "otp-input": <KeyRound aria-hidden="true" />,
  "phone-input": <Phone aria-hidden="true" />,
  "password-checklist": <ShieldCheck aria-hidden="true" />,
  dialog: <AppWindow aria-hidden="true" />,
  popover: <MessageSquare aria-hidden="true" />,
  tooltip: <Info aria-hidden="true" />,
  toast: <Bell aria-hidden="true" />,
  tour: <Flag aria-hidden="true" />,
  "selection-popover": <Highlighter aria-hidden="true" />,
  "sliding-number": <Hash aria-hidden="true" />,
  "dynamic-word-slot": <Type aria-hidden="true" />,
  "floating-dock": <LayoutGrid aria-hidden="true" />,
  "radial-menu": <Compass aria-hidden="true" />,
  "elastic-cursor": <MousePointer2 aria-hidden="true" />,
  "overlay-scrollbar": <ScrollText aria-hidden="true" />,
  "motion-provider": <SlidersHorizontal aria-hidden="true" />,
  "tokens-color": <SwatchBook aria-hidden="true" />,
  "tokens-motion": <Gauge aria-hidden="true" />,
  "motion-core": <Route aria-hidden="true" />,
};

function MotionControl() {
  const { mode, setMode } = useMotionPreference();
  return (
    <Tabs
      value={mode}
      onValueChange={(next) => {
        if (next === "system" || next === "on" || next === "off") {
          setMode(next);
        }
      }}
      className="gap-0"
    >
      <TabsList aria-label="站点动效模式" className="h-8 rounded-sm p-0.5">
        {MOTION_MODES.map((item) => (
          <TabsTrigger
            key={item.id}
            value={item.id}
            className="h-full px-2 py-0 text-xs"
          >
            {item.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}

const emptySubscribe = () => () => {};

function ShowcaseHeader({
  query,
  onQueryChange,
  searchResults,
  onSelectResult,
  searchInputRef,
  accent,
  onAccentChange,
  onOpenMobileDir,
  onResetHome,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  searchResults: readonly SearchBoxItem[];
  onSelectResult: (item: SearchBoxItem) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  accent: AccentPresetId;
  onAccentChange: (next: AccentPresetId) => void;
  onOpenMobileDir: () => void;
  onResetHome: () => void;
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const currentTheme =
    mounted && resolvedTheme === "dark" ? "dark" : "light";

  return (
    <header className="sticky top-0 z-[var(--lm-z-header)] border-b border-line bg-bg/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex shrink-0 items-center gap-2">
          <Button
            size="icon-sm"
            variant="outline"
            onClick={onOpenMobileDir}
            aria-label="打开组件目录"
            className="lg:hidden"
          >
            <List className="size-4" aria-hidden="true" />
          </Button>
          <a
            href="#top"
            aria-label="返回首页初始状态"
            onClick={(event) => {
              event.preventDefault();
              onResetHome();
            }}
            className="inline-flex shrink-0 items-center rounded-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <LumetryLogo size={24} />
          </a>
        </div>

        {/* Search */}
        <SearchBox
          id="tour-search"
          inputRef={searchInputRef}
          value={query}
          onValueChange={onQueryChange}
          results={searchResults}
          onSelect={onSelectResult}
          suggestions={SEARCH_SUGGESTIONS}
          placeholder="搜组件或场景，如「弹出提示」"
          ariaLabel="搜索组件或场景"
          emptyMessage={(q) => `没找到「${q}」对应的组件`}
          enableGlobalShortcut
          className="max-w-md flex-1"
        />

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-2">
          <div
            id="tour-accent"
            role="group"
            aria-label="站点强调色"
            className="hidden items-center gap-1 rounded-sm border border-line bg-bg-subtle px-1.5 py-1 md:inline-flex"
          >
            {ACCENT_PRESETS.map((preset) => (
              <Tooltip key={preset.id}>
                <TooltipTrigger
                  render={
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`切换强调色为${preset.label}`}
                      aria-pressed={accent === preset.id}
                      onClick={() => onAccentChange(preset.id)}
                      className={cn(
                        "size-6 rounded-pill p-0",
                        accent === preset.id
                          ? "ring-2 ring-ink ring-offset-1 ring-offset-bg-subtle"
                          : "opacity-75 hover:opacity-100",
                      )}
                    />
                  }
                >
                  <span
                    aria-hidden="true"
                    className="size-3.5 rounded-pill"
                    style={{ backgroundColor: preset.swatchVar }}
                  />
                </TooltipTrigger>
                <TooltipContent side="bottom">{preset.label}</TooltipContent>
              </Tooltip>
            ))}
          </div>

          <div id="tour-motion" className="hidden md:block">
            <MotionControl />
          </div>

          {/* Compact Settings Menu for mobile & narrow viewports (< md) */}
          <div className="md:hidden">
            <Popover>
              <PopoverTrigger
                render={
                  <Button
                    size="icon-sm"
                    variant="outline"
                    aria-label="外观与动效设置"
                  />
                }
              >
                <SlidersHorizontal className="size-4" aria-hidden="true" />
              </PopoverTrigger>
              <PopoverContent
                side="bottom"
                align="end"
                className="w-64 space-y-4 p-3.5"
              >
                <PopoverTitle className="text-xs font-semibold text-ink">
                  外观与动效
                </PopoverTitle>

                <div className="space-y-2">
                  <div className="text-[11px] font-medium text-muted">
                    站点强调色
                  </div>
                  <div
                    role="group"
                    aria-label="移动端站点强调色"
                    className="grid grid-cols-2 gap-1.5"
                  >
                    {ACCENT_PRESETS.map((preset) => {
                      const active = accent === preset.id;
                      return (
                        <Button
                          key={preset.id}
                          size="xs"
                          variant={active ? "secondary" : "outline"}
                          aria-pressed={active}
                          onClick={() => onAccentChange(preset.id)}
                          className={cn(
                            "justify-start gap-2 px-2.5",
                            active && "border-accent text-ink",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className="size-3 shrink-0 rounded-pill"
                            style={{ backgroundColor: preset.swatchVar }}
                          />
                          <span>{preset.label}</span>
                        </Button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2 border-t border-line pt-3">
                  <div className="text-[11px] font-medium text-muted">
                    动效模式
                  </div>
                  <MotionControl />
                </div>

                <div className="flex items-center justify-between border-t border-line pt-3">
                  <span className="text-[11px] font-medium text-muted">
                    明暗主题
                  </span>
                  <ThemeToggle
                    theme={currentTheme}
                    onThemeChange={(next) => setTheme(next)}
                  />
                </div>
              </PopoverContent>
            </Popover>
          </div>

          <div className="hidden sm:block">
            <ThemeToggle
              theme={currentTheme}
              onThemeChange={(next) => setTheme(next)}
            />
          </div>
        </div>
      </div>
    </header>
  );
}

export function ShowcaseShell() {
  const [accent, setAccent] = React.useState<AccentPresetId>("default");
  const [query, setQuery] = React.useState("");
  const [mobileDirOpen, setMobileDirOpen] = React.useState(false);
  const [copiedInstall, setCopiedInstall] = React.useState(false);
  const [siteTourOpen, setSiteTourOpen] = React.useState(false);
  const [siteTourStep, setSiteTourStep] = React.useState(0);

  const siteTourSteps = React.useMemo<readonly TourStep[]>(
    () => [
      {
        id: "search",
        target: "#tour-search",
        title: "按名字或场景搜索",
        description:
          "按 ⌘K 或 / 聚焦搜索框。不知道组件名也没关系，直接搜「弹出提示」「二次确认」这类场景。",
        placement: "bottom",
      },
      {
        id: "accent",
        target: "#tour-accent",
        title: "实时切换语义强调色",
        description:
          "所有组件仅消费 --lm-* 语义变量，切换顶部色板即可实时预览整站换肤效果。",
        placement: "bottom",
      },
      {
        id: "motion",
        target: "#tour-motion",
        title: "全局动效与降级控制",
        description:
          "支持跟随系统、强制开启或关闭动效，关闭后所有过渡与循环动画都会自动收敛。",
        placement: "bottom",
      },
      {
        id: "install",
        target: "#tour-install",
        title: "装包引入或按需复制源码",
        description:
          "可一键复制包安装命令，或点击任意组件卡片右上角「获取组件」导出独立源码与最小 CSS。",
        placement: "bottom",
      },
    ],
    [],
  );

  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const sidebarScrollRef = React.useRef<HTMLDivElement>(null);

  const normalizedQuery = query.trim();

  const searchMatches = React.useMemo(
    () => searchCatalogItems(CATALOG_ITEMS, query),
    [query],
  );

  const matchedItems = React.useMemo(
    () => searchMatches.map((match) => match.item),
    [searchMatches],
  );

  const searchBoxResults = React.useMemo<SearchBoxItem[]>(
    () =>
      matchedItems.map((item) => ({
        id: item.id,
        label: item.label,
        meta: item.name,
        description: item.summary,
        icon: ITEM_ICONS[item.id],
      })),
    [matchedItems],
  );

  const scrollToCatalogItem = React.useCallback((id: string) => {
    document
      .getElementById(`item-${id}`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const handleResetHome = React.useCallback(() => {
    setQuery("");
    setMobileDirOpen(false);
    setSiteTourOpen(false);
    searchInputRef.current?.blur();
    if (window.location.hash) {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}`,
      );
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const visibleIds = React.useMemo(
    () => new Set(matchedItems.map((item) => item.id)),
    [matchedItems],
  );

  const directoryItems = React.useMemo<DirectoryNavItem[]>(() => {
    const groups = CATALOG_CATEGORIES.map((category) => {
      const children: DirectoryNavItem[] = matchedItems
        .filter((item) => item.category === category.id)
        .map((item) => ({
          id: item.id,
          label: item.label,
          icon: ITEM_ICONS[item.id],
        }));

      return {
        id: `cat-${category.id}`,
        label: category.label,
        icon: CATEGORY_ICONS[category.id],
        children,
      };
    }).filter((group) => group.children && group.children.length > 0);

    if (!normalizedQuery) {
      return [
        {
          id: "hero",
          label: "首页概览",
          icon: <Home aria-hidden="true" />,
        },
        ...groups,
      ];
    }

    return groups;
  }, [matchedItems, normalizedQuery]);

  const handleCopyInstall = async () => {
    const ok = await copyToClipboard(INSTALL_CMD);
    if (!ok) return;
    setCopiedInstall(true);
    toast.success("已复制安装命令");
    window.setTimeout(() => {
      setCopiedInstall(false);
    }, 1600);
  };

  const handleDownloadUtil = (name: "utils" | "motion-preference") => {
    const entry = getRegistryEntry(name);
    const file = entry?.files[0];
    if (!file) return;
    const filename = file.path.split("/").pop() ?? `${name}.ts`;
    downloadTextFile(filename, file.content, "text/typescript;charset=utf-8");
    toast.info(`已下载 ${filename}`);
  };

  const handleDownloadFullCss = () => {
    downloadTextFile(
      "lumetry-tokens.css",
      buildFullTokensCss(accent),
      "text/css;charset=utf-8",
    );
    toast.info("已下载 lumetry-tokens.css");
  };

  const hasBasics = matchedItems.some((i) => i.category === "basics");
  const hasForms = matchedItems.some((i) => i.category === "forms");
  const hasOverlays = matchedItems.some((i) => i.category === "overlays");
  const hasMotion = matchedItems.some((i) => i.category === "motion");
  const hasTokensOrCore = matchedItems.some(
    (i) => i.category === "tokens" || i.category === "core",
  );

  const baseFilesSection = (
    <div className="space-y-1.5 border-t border-line pt-4">
      <p className="px-1.5 text-xs font-medium text-muted">基础文件</p>
      <div className="flex flex-col gap-0.5">
        <Button
          size="sm"
          variant="ghost"
          onClick={handleDownloadFullCss}
          className="w-full justify-between px-2 font-normal text-ink-secondary hover:text-ink"
        >
          <span className="truncate font-mono">lumetry-tokens.css</span>
          <Download className="size-3.5 shrink-0 text-muted" aria-hidden="true" />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => handleDownloadUtil("utils")}
          className="w-full justify-between px-2 font-normal text-ink-secondary hover:text-ink"
        >
          <span className="truncate font-mono">utils.ts</span>
          <Download className="size-3.5 shrink-0 text-muted" aria-hidden="true" />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => handleDownloadUtil("motion-preference")}
          className="w-full justify-between px-2 font-normal text-ink-secondary hover:text-ink"
        >
          <span className="truncate font-mono">motion-preference.ts</span>
          <Download className="size-3.5 shrink-0 text-muted" aria-hidden="true" />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          nativeButton={false}
          render={
            <a
              href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/lumetry-logo.svg`}
              download="lumetry-logo.svg"
            />
          }
          className="w-full justify-between px-2 font-normal text-ink-secondary hover:text-ink"
        >
          <span className="truncate font-mono">lumetry-logo.svg</span>
          <Download className="size-3.5 shrink-0 text-muted" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );

  return (
    <MotionProvider>
      <TooltipProvider>
        <ToastProvider position="bottom-center">
          <OverlayScrollbar />

          <div
            id="top"
            data-accent={accent === "default" ? undefined : accent}
            className="min-h-dvh bg-bg text-ink"
          >
            <ShowcaseHeader
              query={query}
              onQueryChange={setQuery}
              searchResults={searchBoxResults}
              onSelectResult={(item) => scrollToCatalogItem(item.id)}
              searchInputRef={searchInputRef}
              accent={accent}
              onAccentChange={setAccent}
              onOpenMobileDir={() => setMobileDirOpen(true)}
              onResetHome={handleResetHome}
            />

            <div className="mx-auto flex max-w-[1440px] gap-8 px-4 py-6 sm:px-6">
              {/* Desktop Sidebar Directory — powered by Lumetry DirectoryNav + OverlayScrollbar */}
              <aside
                aria-label="组件目录"
                className="sticky top-20 hidden h-[calc(100dvh-6rem)] w-60 shrink-0 lg:block"
              >
                <div
                  ref={sidebarScrollRef}
                  className="flex h-full flex-col justify-between gap-6 overflow-y-auto pr-3"
                >
                  <DirectoryNav
                    items={directoryItems}
                    targetIdPrefix="item-"
                    scrollSpy
                    collapsible
                    ariaLabel="组件目录"
                  />

                  {baseFilesSection}
                </div>
                <OverlayScrollbar containerRef={sidebarScrollRef} />
              </aside>

              {/* Main Catalog Content */}
              <main className="min-w-0 flex-1 space-y-8 pb-20">
                {/* Hero Intro (shown when not searching) */}
                {!normalizedQuery ? (
                  <section id="item-hero" className="scroll-mt-20">
                    <Card className="relative overflow-hidden bg-gradient-to-br from-accent-soft/40 via-surface to-surface">
                    <div className="relative grid items-center gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:gap-10">
                      <div className="min-w-0 space-y-6">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="soft">设计系统与 React 组件库</Badge>
                          <Badge variant="outline" className="font-mono">
                            @lumetry/react
                          </Badge>
                          <Badge variant="outline" className="font-mono">
                            @lumetry/tokens
                          </Badge>
                        </div>

                        <div className="max-w-2xl space-y-2.5">
                          <h1 className="font-display text-2xl leading-tight font-semibold tracking-[var(--lm-track-tight)] text-ink sm:text-3xl">
                            结构克制、动效对称的语义化界面组件
                          </h1>
                          <p className="text-sm leading-[var(--lm-leading-reading)] text-ink-secondary sm:text-[15px]">
                            Lumetry 将界面结构与品牌色彩彻底解耦，基于 OKLCH 语义色槽、无头无障碍交互原语与正反对称的可打断动效，提供装包引入与单文件源码复制两种交付方式。
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <div
                            id="tour-install"
                            className="flex max-w-full items-center gap-2 rounded-md border border-line bg-bg-subtle py-1 pr-1 pl-3"
                          >
                            <code className="truncate font-mono text-xs text-ink">
                              {INSTALL_CMD}
                            </code>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => void handleCopyInstall()}
                              aria-label="复制安装命令"
                              className="h-7 shrink-0 px-2"
                            >
                              {copiedInstall ? (
                                <>
                                  <Check
                                    className="size-3.5 text-success"
                                    aria-hidden="true"
                                  />
                                  已复制
                                </>
                              ) : (
                                <>
                                  <Copy
                                    className="size-3.5"
                                    aria-hidden="true"
                                  />
                                  复制
                                </>
                              )}
                            </Button>
                          </div>

                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              document
                                .getElementById("item-button")
                                ?.scrollIntoView({ behavior: "smooth" })
                            }
                          >
                            开始浏览
                          </Button>

                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              setSiteTourStep(0);
                              setSiteTourOpen(true);
                            }}
                          >
                            <Flag className="size-3.5" aria-hidden="true" />
                            漫游导览
                          </Button>
                        </div>
                      </div>

                      <div className="flex justify-center lg:justify-end">
                        <LumetryHeroEmblem />
                      </div>
                    </div>

                    <div className="grid divide-y divide-line border-t border-line bg-bg-subtle/45 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                      <div className="space-y-1 px-6 py-4">
                        <div className="text-xs font-semibold text-ink">
                          语义色槽解耦
                        </div>
                        <p className="text-xs leading-[var(--lm-leading-body)] text-muted">
                          全量 OKLCH 明暗自适应槽位，换肤只需覆写主题变量。
                        </p>
                      </div>
                      <div className="space-y-1 px-6 py-4">
                        <div className="text-xs font-semibold text-ink">
                          对称与降级动效
                        </div>
                        <p className="text-xs leading-[var(--lm-leading-body)] text-muted">
                          所有过渡正反可逆、随时可打断，减弱动效时切换柔和渐隐。
                        </p>
                      </div>
                      <div className="space-y-1 px-6 py-4">
                        <div className="text-xs font-semibold text-ink">
                          按需获取源码
                        </div>
                        <p className="text-xs leading-[var(--lm-leading-body)] text-muted">
                          点击任意组件「获取组件」，随面板配置生成引用、纯 CSS 与源码。
                        </p>
                      </div>
                    </div>
                  </Card>
                  </section>
                ) : null}

                {/* Empty Search State */}
                {matchedItems.length === 0 ? (
                  <Card className="flex flex-col items-center justify-center gap-4 border-dashed bg-surface/50 px-6 py-14 text-center">
                    <p className="text-sm text-ink-secondary">
                      没找到「{normalizedQuery}」对应的组件
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      {SEARCH_SUGGESTIONS.map((suggestion) => (
                        <Button
                          key={suggestion}
                          size="xs"
                          variant="secondary"
                          onClick={() => setQuery(suggestion)}
                        >
                          {suggestion}
                        </Button>
                      ))}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setQuery("");
                        searchInputRef.current?.focus();
                      }}
                    >
                      清空搜索
                    </Button>
                  </Card>
                ) : (
                  <div className="space-y-10">
                    {hasBasics ? (
                      <div className="space-y-4">
                        <h2 className="flex items-center gap-2 font-display text-base font-semibold tracking-[var(--lm-track-tight)] text-ink">
                          <Blocks
                            className="size-4 text-ink-secondary"
                            aria-hidden="true"
                          />
                          基础控件
                        </h2>
                        <div className="space-y-5">
                          <BasicsDemos accent={accent} visibleIds={visibleIds} />
                        </div>
                      </div>
                    ) : null}

                    {hasForms ? (
                      <div className="space-y-4">
                        <h2 className="flex items-center gap-2 font-display text-base font-semibold tracking-[var(--lm-track-tight)] text-ink">
                          <TextCursorInput
                            className="size-4 text-ink-secondary"
                            aria-hidden="true"
                          />
                          表单与校验
                        </h2>
                        <div className="space-y-5">
                          <FormsDemos accent={accent} visibleIds={visibleIds} />
                        </div>
                      </div>
                    ) : null}

                    {hasOverlays ? (
                      <div className="space-y-4">
                        <h2 className="flex items-center gap-2 font-display text-base font-semibold tracking-[var(--lm-track-tight)] text-ink">
                          <Layers
                            className="size-4 text-ink-secondary"
                            aria-hidden="true"
                          />
                          浮层与反馈
                        </h2>
                        <div className="space-y-5">
                          <OverlaysDemos
                            accent={accent}
                            visibleIds={visibleIds}
                          />
                        </div>
                      </div>
                    ) : null}

                    {hasMotion ? (
                      <div className="space-y-4">
                        <h2 className="flex items-center gap-2 font-display text-base font-semibold tracking-[var(--lm-track-tight)] text-ink">
                          <Sparkles
                            className="size-4 text-ink-secondary"
                            aria-hidden="true"
                          />
                          动效与交互
                        </h2>
                        <div className="space-y-5">
                          <MotionDemos accent={accent} visibleIds={visibleIds} />
                        </div>
                      </div>
                    ) : null}

                    {hasTokensOrCore ? (
                      <div className="space-y-4">
                        <h2 className="flex items-center gap-2 font-display text-base font-semibold tracking-[var(--lm-track-tight)] text-ink">
                          <Palette
                            className="size-4 text-ink-secondary"
                            aria-hidden="true"
                          />
                          样式变量与行为内核
                        </h2>
                        <div className="space-y-5">
                          <TokensAndCoreDemos
                            accent={accent}
                            visibleIds={visibleIds}
                          />
                        </div>
                      </div>
                    ) : null}
                  </div>
                )}
              </main>
            </div>
          </div>

          {/* Mobile Directory Sheet — powered by Lumetry Dialog + DirectoryNav */}
          <Dialog open={mobileDirOpen} onOpenChange={setMobileDirOpen}>
            <DialogContent className="max-h-[80dvh]">
              <DialogHeader>
                <DialogTitle>组件目录</DialogTitle>
                <DialogDescription>选择任意组件快速跳转</DialogDescription>
              </DialogHeader>
              <div className="space-y-6 overflow-y-auto pr-1">
                <DirectoryNav
                  items={directoryItems}
                  targetIdPrefix="item-"
                  scrollSpy={false}
                  collapsible
                  onSelect={() => setMobileDirOpen(false)}
                  ariaLabel="移动端组件目录"
                />
                {baseFilesSection}
              </div>
            </DialogContent>
          </Dialog>

          <Tour
            open={siteTourOpen}
            onOpenChange={setSiteTourOpen}
            step={siteTourStep}
            onStepChange={setSiteTourStep}
            steps={siteTourSteps}
            onFinish={() => toast.success("漫游导览已完成")}
          />
        </ToastProvider>
      </TooltipProvider>
    </MotionProvider>
  );
}
