"use client";

import * as React from "react";
import {
  Bookmark,
  Check,
  ChevronDown,
  Flag,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  DEFAULT_MAX_TOASTS,
  MAX_TOASTS,
  MIN_TOASTS,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  SelectionPopover,
  Switch,
  ToastProvider,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  Tour,
  clampMaxToasts,
  createToastStore,
  toast,
  type ToastPosition,
  type TourStep,
} from "@lumetry/react";
import {
  ComponentShowcaseCard,
  ControlGroup,
  ControlPills,
  type ControlOption,
} from "../component-card";
import { CATALOG_ITEMS, type AccentPresetId } from "../../lib/catalog";

export interface OverlaysDemosProps {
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

type ConfirmCountOption = "1" | "2" | "3";
type ConfirmCountdownOption = "0" | "3" | "5";

const CONFIRM_COUNT_OPTIONS: readonly ControlOption<ConfirmCountOption>[] = [
  { value: "1", label: "单次" },
  { value: "2", label: "2 次确认" },
  { value: "3", label: "3 次确认" },
];

const CONFIRM_COUNTDOWN_OPTIONS: readonly ControlOption<ConfirmCountdownOption>[] =
  [
    { value: "0", label: "无倒计时" },
    { value: "3", label: "3 秒" },
    { value: "5", label: "5 秒" },
  ];

function DialogDemo({ accent }: { accent: AccentPresetId }) {
  const meta = getMeta("dialog");
  const [open, setOpen] = React.useState(false);
  const [expandedDetail, setExpandedDetail] = React.useState(false);
  const [responsive, setResponsive] = React.useState(true);
  const [showCloseButton, setShowCloseButton] = React.useState(true);
  const [confirmCount, setConfirmCount] =
    React.useState<ConfirmCountOption>("2");
  const [countdownOption, setCountdownOption] =
    React.useState<ConfirmCountdownOption>("0");
  const [statusText, setStatusText] = React.useState<string | null>(null);

  const numericConfirmCount = Number(confirmCount) as 1 | 2 | 3;
  const countdownSec = Number(countdownOption);

  const usageCode = React.useMemo(() => {
    const propsLines: string[] = [];
    if (numericConfirmCount !== 2) {
      propsLines.push(`      confirmCount={${numericConfirmCount}}`);
    }
    if (countdownSec > 0) {
      propsLines.push(`      confirmCountdownSec={${countdownSec}}`);
    }
    if (!responsive) propsLines.push("      responsive={false}");
    if (!showCloseButton) propsLines.push("      showCloseButton={false}");

    return [
      'import { Button, ConfirmDialog } from "@lumetry/react";',
      "",
      "export function Example() {",
      "  return (",
      "    <ConfirmDialog",
      ...propsLines,
      '      trigger={<Button variant="outline">打开弹窗</Button>}',
      '      title="归档并清理生产配置"',
      '      description="执行后当前环境将进入只读状态，并清理关联的定时任务与 Webhook。"',
      '      onConfirm={() => console.log("已确认执行")}',
      "    />",
      "  );",
      "}",
    ].join("\n");
  }, [countdownSec, numericConfirmCount, responsive, showCloseButton]);

  return (
    <ComponentShowcaseCard
      {...meta}
      accent={accent}
      usageCode={usageCode}
      controls={
        <>
          <ControlGroup label="确认次数">
            <ControlPills
              value={confirmCount}
              options={CONFIRM_COUNT_OPTIONS}
              onChange={setConfirmCount}
              ariaLabel="弹窗确认次数"
            />
          </ControlGroup>
          <ControlGroup label="确认倒计时">
            <ControlPills
              value={countdownOption}
              options={CONFIRM_COUNTDOWN_OPTIONS}
              onChange={setCountdownOption}
              ariaLabel="确认按钮倒计时"
            />
          </ControlGroup>
          <ControlGroup label="移动端抽屉">
            <Switch
              size="sm"
              checked={responsive}
              onCheckedChange={setResponsive}
              aria-label="开启移动端底部抽屉模式"
            />
          </ControlGroup>
          <ControlGroup label="显示关闭按钮">
            <Switch
              size="sm"
              checked={showCloseButton}
              onCheckedChange={setShowCloseButton}
              aria-label="显示弹窗关闭按钮"
            />
          </ControlGroup>
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-3">
        <ConfirmDialog
          open={open}
          onOpenChange={(next) => {
            setOpen(next);
            if (!next) setExpandedDetail(false);
          }}
          confirmCount={numericConfirmCount}
          confirmCountdownSec={countdownSec}
          responsive={responsive}
          showCloseButton={showCloseButton}
          trigger={
            <Button
              variant={numericConfirmCount > 1 ? "destructive" : "outline"}
            >
              打开弹窗
            </Button>
          }
          title="归档并清理生产配置"
          description="执行后当前环境将进入只读状态，并清理关联的定时任务与 Webhook。"
          onConfirm={() => {
            setStatusText(
              numericConfirmCount === 1
                ? "已确认执行"
                : `已完成 ${numericConfirmCount} 次确认并执行`,
            );
          }}
        >
          <div className="space-y-2.5">
            <Button
              type="button"
              size="xs"
              variant="ghost"
              onClick={() => setExpandedDetail((v) => !v)}
              className="gap-1.5 px-2 text-ink-secondary"
            >
              <ChevronDown
                className={
                  expandedDetail
                    ? "size-3.5 rotate-180 transition-transform duration-[var(--lm-dur-1)] ease-[var(--lm-ease-out)]"
                    : "size-3.5 transition-transform duration-[var(--lm-dur-1)] ease-[var(--lm-ease-out)]"
                }
                aria-hidden="true"
              />
              {expandedDetail ? "收起影响详情" : "展开查看详细影响（测试高度过渡）"}
            </Button>

            {expandedDetail ? (
              <div className="space-y-1.5 rounded-md border border-line bg-bg-subtle/70 p-3 text-xs leading-[var(--lm-leading-body)] text-ink-secondary">
                <p>• 现有部署链接与公开文档继续保留只读访问。</p>
                <p>• 定时任务、Webhook 与 CI 触发器将自动暂停。</p>
                <p>• 管理员可在 90 天内随时解除归档并恢复配置。</p>
              </div>
            ) : null}
          </div>
        </ConfirmDialog>

        {statusText ? (
          <span className="text-xs text-muted">{statusText}</span>
        ) : (
          <span className="text-xs text-muted">
            按上方属性触发单次 / 2 次 / 3 次确认与倒计时锁定，展开详情或切换步骤时自动平滑过渡高度。
          </span>
        )}
      </div>
    </ComponentShowcaseCard>
  );
}

type SideOption = "auto" | "bottom" | "top" | "left" | "right";

const POPOVER_SIDE_OPTIONS: readonly ControlOption<SideOption>[] = [
  { value: "auto", label: "自动" },
  { value: "bottom", label: "下方" },
  { value: "top", label: "上方" },
  { value: "left", label: "左侧" },
  { value: "right", label: "右侧" },
];

function PopoverDemo({ accent }: { accent: AccentPresetId }) {
  const meta = getMeta("popover");
  const [side, setSide] = React.useState<SideOption>("auto");
  const [compactDensity, setCompactDensity] = React.useState(false);
  const [showTimestamp, setShowTimestamp] = React.useState(true);

  const usageCode = React.useMemo(() => {
    const sideAttr = side !== "bottom" ? ` side="${side}"` : "";
    return [
      "import {",
      "  Button,",
      "  Popover,",
      "  PopoverClose,",
      "  PopoverContent,",
      "  PopoverDescription,",
      "  PopoverTitle,",
      "  PopoverTrigger,",
      '} from "@lumetry/react";',
      "",
      "export function Example() {",
      "  return (",
      "    <Popover>",
      '      <PopoverTrigger render={<Button variant="outline" />}>',
      "        打开浮层",
      "      </PopoverTrigger>",
      `      <PopoverContent${sideAttr} className="space-y-3">`,
      "        <PopoverTitle>显示设置</PopoverTitle>",
      "        <PopoverDescription>调整列表密度与时间列展示</PopoverDescription>",
      '        <PopoverClose render={<Button size="xs" variant="outline" />}>',
      "          关闭浮层",
      "        </PopoverClose>",
      "      </PopoverContent>",
      "    </Popover>",
      "  );",
      "}",
    ].join("\n");
  }, [side]);

  return (
    <ComponentShowcaseCard
      {...meta}
      accent={accent}
      usageCode={usageCode}
      controls={
        <ControlGroup label="弹出方向">
          <ControlPills
            value={side}
            options={POPOVER_SIDE_OPTIONS}
            onChange={setSide}
            ariaLabel="浮层弹出方向"
          />
        </ControlGroup>
      }
    >
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>
          打开浮层
        </PopoverTrigger>
        <PopoverContent side={side} className="space-y-3">
          <div className="space-y-1">
            <PopoverTitle>显示设置</PopoverTitle>
            <PopoverDescription>调整列表密度与时间列展示</PopoverDescription>
          </div>
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-3">
              <span className="text-ink-secondary">紧凑视图</span>
              <Switch
                size="sm"
                checked={compactDensity}
                onCheckedChange={setCompactDensity}
                aria-label="切换紧凑视图"
              />
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-ink-secondary">显示时间列</span>
              <Switch
                size="sm"
                checked={showTimestamp}
                onCheckedChange={setShowTimestamp}
                aria-label="切换时间列展示"
              />
            </div>
          </div>
          <div className="flex justify-end border-t border-line pt-2.5">
            <PopoverClose render={<Button size="sm" variant="outline" />}>
              关闭浮层
            </PopoverClose>
          </div>
        </PopoverContent>
      </Popover>
    </ComponentShowcaseCard>
  );
}

type TooltipDelayOption = "0" | "250" | "500";

const TOOLTIP_SIDE_OPTIONS: readonly ControlOption<SideOption>[] = [
  { value: "auto", label: "自动" },
  { value: "top", label: "上方" },
  { value: "bottom", label: "下方" },
  { value: "left", label: "左侧" },
  { value: "right", label: "右侧" },
];

const TOOLTIP_DELAY_OPTIONS: readonly ControlOption<TooltipDelayOption>[] = [
  { value: "0", label: "立即" },
  { value: "250", label: "250 毫秒" },
  { value: "500", label: "500 毫秒" },
];

function TooltipDemo({ accent }: { accent: AccentPresetId }) {
  const meta = getMeta("tooltip");
  const [side, setSide] = React.useState<SideOption>("auto");
  const [delay, setDelay] = React.useState<TooltipDelayOption>("250");

  const usageCode = React.useMemo(() => {
    const providerAttr = delay !== "250" ? ` delay={${delay}}` : "";
    const contentAttr = side !== "top" ? ` side="${side}"` : "";
    return [
      "import {",
      "  Button,",
      "  Tooltip,",
      "  TooltipContent,",
      "  TooltipProvider,",
      "  TooltipTrigger,",
      '} from "@lumetry/react";',
      "",
      "export function Example() {",
      "  return (",
      `    <TooltipProvider${providerAttr}>`,
      "      <Tooltip>",
      '        <TooltipTrigger render={<Button variant="outline" size="sm" />}>',
      "          导出数据",
      "        </TooltipTrigger>",
      `        <TooltipContent${contentAttr}>导出为 CSV 文件</TooltipContent>`,
      "      </Tooltip>",
      "      <Tooltip>",
      '        <TooltipTrigger render={<Button variant="outline" size="sm" />}>',
      "          复制链接",
      "        </TooltipTrigger>",
      `        <TooltipContent${contentAttr}>复制当前页面地址</TooltipContent>`,
      "      </Tooltip>",
      "    </TooltipProvider>",
      "  );",
      "}",
    ].join("\n");
  }, [delay, side]);

  return (
    <ComponentShowcaseCard
      {...meta}
      accent={accent}
      usageCode={usageCode}
      controls={
        <>
          <ControlGroup label="方向">
            <ControlPills
              value={side}
              options={TOOLTIP_SIDE_OPTIONS}
              onChange={setSide}
              ariaLabel="文字提示方向"
            />
          </ControlGroup>
          <ControlGroup label="悬停延迟">
            <ControlPills
              value={delay}
              options={TOOLTIP_DELAY_OPTIONS}
              onChange={setDelay}
              ariaLabel="文字提示延迟"
            />
          </ControlGroup>
        </>
      }
    >
      <TooltipProvider delay={Number(delay)}>
        <div className="flex flex-wrap items-center gap-2.5">
          <Tooltip>
            <TooltipTrigger render={<Button variant="outline" size="sm" />}>
              导出数据
            </TooltipTrigger>
            <TooltipContent side={side}>导出为 CSV 文件</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger render={<Button variant="outline" size="sm" />}>
              复制链接
            </TooltipTrigger>
            <TooltipContent side={side}>复制当前页面地址</TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    </ComponentShowcaseCard>
  );
}

const TOAST_POSITION_OPTIONS: readonly ControlOption<ToastPosition>[] = [
  { value: "top-left", label: "左上" },
  { value: "top-center", label: "顶部居中" },
  { value: "top-right", label: "右上" },
  { value: "bottom-left", label: "左下" },
  { value: "bottom-center", label: "底部居中" },
  { value: "bottom-right", label: "右下" },
];

const BURST_MESSAGES: ReadonlyArray<{
  tone: "info" | "success" | "warning" | "error";
  text: string;
}> = [
  { tone: "info", text: "开始构建静态资源" },
  { tone: "info", text: "依赖清单校验通过" },
  { tone: "success", text: "边缘节点同步完成" },
  { tone: "warning", text: "缓存命中率偏低" },
  { tone: "success", text: "发布记录已归档" },
  { tone: "error", text: "回调通知发送失败" },
];

type ToastDurationOption = "2000" | "3500" | "6000" | "0";

const TOAST_DURATION_OPTIONS: readonly ControlOption<ToastDurationOption>[] = [
  { value: "2000", label: "2 秒" },
  { value: "3500", label: "3.5 秒" },
  { value: "6000", label: "6 秒" },
  { value: "0", label: "常驻" },
];

function ToastDemo({ accent }: { accent: AccentPresetId }) {
  const meta = getMeta("toast");
  const [position, setPosition] =
    React.useState<ToastPosition>("bottom-right");
  const [maxToasts, setMaxToasts] = React.useState(DEFAULT_MAX_TOASTS);
  const [durationOption, setDurationOption] =
    React.useState<ToastDurationOption>("3500");
  const [archivedCount, setArchivedCount] = React.useState(0);
  const burstSeqRef = React.useRef(0);

  const durationMs = Number(durationOption);

  // Dedicated store portaled directly to the page viewport (special exception for Toast)
  // so demo notifications render in true screen positions without disturbing site feedback toasts.
  const demoStore = React.useMemo(() => createToastStore(), []);

  React.useEffect(() => {
    return () => {
      demoStore.clear();
    };
  }, [demoStore]);

  const handleBurst = (count: number) => {
    burstSeqRef.current += 1;
    const batch = burstSeqRef.current;
    for (let index = 0; index < count; index += 1) {
      const item = BURST_MESSAGES[index % BURST_MESSAGES.length]!;
      demoStore[item.tone](`#${batch}-${index + 1} ${item.text}`);
    }
  };

  const handleUndoableArchive = () => {
    setArchivedCount((c) => c + 1);
    demoStore.success("已移入归档箱", {
      undo: {
        label: "撤销",
        onUndo: () => {
          setArchivedCount((c) => Math.max(0, c - 1));
        },
        undoneMessage: "已撤销归档，恢复至列表",
      },
    });
  };

  const usageCode = React.useMemo(() => {
    const providerProps: string[] = [];
    if (position !== "bottom-center") {
      providerProps.push(`position="${position}"`);
    }
    if (maxToasts !== DEFAULT_MAX_TOASTS) {
      providerProps.push(`maxToasts={${maxToasts}}`);
    }
    if (durationMs !== 3500) {
      providerProps.push(`defaultDurationMs={${durationMs}}`);
    }
    const attrText =
      providerProps.length > 0 ? ` ${providerProps.join(" ")}` : "";

    return [
      'import { Button, ToastProvider, toast } from "@lumetry/react";',
      "",
      "export function App() {",
      "  return (",
      `    <ToastProvider${attrText}>`,
      "      <Button",
      "        onClick={() =>",
      '          toast.success("已移入归档箱", {',
      "            undo: {",
      '              label: "撤销",',
      "              onUndo: () => restoreItem(),",
      '              undoneMessage: "已恢复至列表",',
      "            },",
      "          })",
      "        }",
      "      >",
      "        归档（支持撤销）",
      "      </Button>",
      "    </ToastProvider>",
      "  );",
      "}",
    ].join("\n");
  }, [durationMs, maxToasts, position]);

  return (
    <ComponentShowcaseCard
      {...meta}
      accent={accent}
      usageCode={usageCode}
      controls={
        <>
          <ControlGroup label="弹出位置">
            <ControlPills
              value={position}
              options={TOAST_POSITION_OPTIONS}
              onChange={setPosition}
              ariaLabel="通知弹出位置"
            />
          </ControlGroup>
          <ControlGroup label="自动消失">
            <ControlPills
              value={durationOption}
              options={TOAST_DURATION_OPTIONS}
              onChange={setDurationOption}
              ariaLabel="通知自动消失时间"
            />
          </ControlGroup>
          <ControlGroup label="同屏上限">
            <div className="inline-flex items-center gap-1">
              <Button
                size="icon-sm"
                variant="outline"
                aria-label="减少通知上限"
                disabled={maxToasts <= MIN_TOASTS}
                onClick={() => setMaxToasts(clampMaxToasts(maxToasts - 1))}
                className="size-7"
              >
                <Minus className="size-3.5" aria-hidden="true" />
              </Button>
              <span className="lm-tabular w-6 text-center font-mono text-xs font-medium text-ink">
                {maxToasts}
              </span>
              <Button
                size="icon-sm"
                variant="outline"
                aria-label="增加通知上限"
                disabled={maxToasts >= MAX_TOASTS}
                onClick={() => setMaxToasts(clampMaxToasts(maxToasts + 1))}
                className="size-7"
              >
                <Plus className="size-3.5" aria-hidden="true" />
              </Button>
            </div>
          </ControlGroup>
        </>
      }
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="default"
            onClick={handleUndoableArchive}
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            归档草稿（可撤销）
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => demoStore.info("配置已同步至云端")}
          >
            信息通知
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => demoStore.success("发布任务已完成")}
          >
            成功通知
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => demoStore.warning("剩余配额不足 10%")}
          >
            警告通知
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => demoStore.error("连接超时，请稍后重试")}
          >
            错误通知
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handleBurst(6)}
          >
            连发 6 条
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => demoStore.clear()}
          >
            清空通知
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs leading-[var(--lm-leading-body)] text-muted">
          <span>
            四角位置（左上/右上/左下/右下）从对应水平侧滑入并在垂直方向挤压旧通知；顶部/底部居中沿垂直方向弹出挤压。非高危操作可直接绑定{" "}
            <code className="rounded-xs bg-surface px-1 py-0.5 font-mono text-[11px] text-ink">
              undo
            </code>{" "}
            提供“后悔药”免去繁琐弹窗。
          </span>
          {archivedCount > 0 ? (
            <Badge variant="soft" className="lm-tabular shrink-0 font-mono">
              已归档 {archivedCount} 项
            </Badge>
          ) : null}
        </div>

        <ToastProvider
          store={demoStore}
          position={position}
          maxToasts={maxToasts}
          defaultDurationMs={durationMs}
        />
      </div>
    </ComponentShowcaseCard>
  );
}

type TourScopeOption = "scoped" | "viewport";
type ConsoleEnvOption = "prod" | "staging" | "dev";

const TOUR_SCOPE_OPTIONS: readonly ControlOption<TourScopeOption>[] = [
  { value: "scoped", label: "容器内预览" },
  { value: "viewport", label: "全屏聚焦" },
];

const CONSOLE_ENV_META: Record<
  ConsoleEnvOption,
  { label: string; nodes: string; buildTime: string; status: string }
> = {
  prod: {
    label: "生产环境",
    nodes: "24 / 24",
    buildTime: "18.4s",
    status: "健康运行中",
  },
  staging: {
    label: "预发环境",
    nodes: "8 / 8",
    buildTime: "11.2s",
    status: "灰度验证中",
  },
  dev: {
    label: "开发环境",
    nodes: "2 / 2",
    buildTime: "6.8s",
    status: "热更新就绪",
  },
};

const INITIAL_RELEASES = [
  {
    version: "v2.4.1",
    commit: "a83f19c",
    env: "prod" as ConsoleEnvOption,
    summary: "优化边缘缓存命中与首屏流式渲染",
    time: "14:22",
    status: "已上线",
  },
  {
    version: "v2.4.0",
    commit: "6c2d81e",
    env: "staging" as ConsoleEnvOption,
    summary: "新增多步确认弹窗与撤销通知支持",
    time: "11:05",
    status: "验证通过",
  },
  {
    version: "v2.3.9",
    commit: "f09b44a",
    env: "dev" as ConsoleEnvOption,
    summary: "升级语义化色彩槽位并修复暗色对比度",
    time: "昨天 19:40",
    status: "历史版本",
  },
];

function TourDemo({ accent }: { accent: AccentPresetId }) {
  const meta = getMeta("tour");
  const stageRef = React.useRef<HTMLDivElement>(null);
  const envGroupRef = React.useRef<HTMLDivElement>(null);
  const publishSwitchRef = React.useRef<HTMLDivElement>(null);
  const releaseListRef = React.useRef<HTMLDivElement>(null);
  const deployBtnRef = React.useRef<HTMLButtonElement>(null);

  const [open, setOpen] = React.useState(false);
  const [step, setStep] = React.useState(0);
  const [scope, setScope] = React.useState<TourScopeOption>("scoped");
  const [mask, setMask] = React.useState(true);
  const [allowTargetInteraction, setAllowTargetInteraction] =
    React.useState(true);
  const [env, setEnv] = React.useState<ConsoleEnvOption>("prod");
  const [autoDeploy, setAutoDeploy] = React.useState(true);
  const [releaseCount, setReleaseCount] = React.useState(INITIAL_RELEASES.length);
  const [lastResult, setLastResult] = React.useState<string | null>(null);

  const envMeta = CONSOLE_ENV_META[env];

  const steps = React.useMemo<readonly TourStep[]>(
    () => [
      {
        id: "welcome",
        target: null,
        title: "欢迎来到发布控制台",
        description:
          "Tour 支持无目标的居中欢迎卡，也支持精准聚焦页面任意元素。点击下一步开始 4 步实操导览。",
        placement: "center",
      },
      {
        id: "env-switch",
        target: envGroupRef,
        title: "实操一：切换部署环境",
        description: allowTargetInteraction
          ? "已开启「目标可交互」：你可以直接点击高亮区域切换生产 / 预发 / 开发环境，再点下一步。"
          : "按环境快速切换查看对应节点指标与发布记录。开启「目标可交互」可在此步骤直接点击操作。",
        content: (
          <div className="flex items-center justify-between rounded-sm border border-line bg-bg-subtle/70 px-2.5 py-1.5 text-[11px]">
            <span className="text-muted">当前选中环境</span>
            <Badge variant="soft">{envMeta.label}</Badge>
          </div>
        ),
        placement: "bottom",
      },
      {
        id: "auto-deploy",
        target: publishSwitchRef,
        title: "实操二：配置自动发布开关",
        description: allowTargetInteraction
          ? "典型新手任务场景：引导用户亲手拨动高亮的「自动发布」开关，实时确认配置生效。"
          : "合并主分支后自动触发边缘构建，无需手动排队等待。",
        content: (
          <div className="flex items-center justify-between rounded-sm border border-line bg-bg-subtle/70 px-2.5 py-1.5 text-[11px]">
            <span className="text-muted">自动发布状态</span>
            <Badge variant={autoDeploy ? "success" : "secondary"}>
              {autoDeploy ? "已开启" : "已关闭"}
            </Badge>
          </div>
        ),
        placement: "bottom",
      },
      {
        id: "releases",
        target: releaseListRef,
        title: "审阅发布记录与一键回滚",
        description:
          "聚光灯遮罩会自动适配大尺寸容器并动态调整卡片位置，确保不遮挡关键信息。",
        placement: "top",
      },
      {
        id: "deploy",
        target: deployBtnRef,
        title: "完成：一键推送至边缘节点",
        description:
          "核对变更无误后点击「立即发布」即可上线，支持随时回滚到历史版本。",
        placement: "left",
      },
    ],
    [allowTargetInteraction, autoDeploy, envMeta.label],
  );

  const usageCode = React.useMemo(() => {
    const props: string[] = [];
    if (!mask) props.push("mask={false}");
    if (allowTargetInteraction) props.push("allowTargetInteraction");
    const extra = props.length > 0 ? `\n      ${props.join("\n      ")}` : "";

    return [
      'import * as React from "react";',
      'import { Button, Tour, type TourStep } from "@lumetry/react";',
      "",
      "const STEPS: TourStep[] = [",
      '  { title: "欢迎来到控制台", description: "无 target 时自动居中展示欢迎卡片。" },',
      '  { target: "#tour-env", title: "切换部署环境", description: "开启 allowTargetInteraction 后可直接操作目标。" },',
      '  { target: "#tour-publish", title: "开启自动发布", description: "合并主分支后自动触发构建。" },',
      '  { target: "#tour-deploy", title: "立即发布", description: "一键推送变更至边缘节点。" },',
      "];",
      "",
      "export function Example() {",
      "  const [open, setOpen] = React.useState(false);",
      "  return (",
      "    <>",
      '      <Button onClick={() => setOpen(true)}>开始引导</Button>',
      `      <Tour open={open} onOpenChange={setOpen} steps={STEPS}${extra} />`,
      "    </>",
      "  );",
      "}",
    ].join("\n");
  }, [allowTargetInteraction, mask]);

  return (
    <ComponentShowcaseCard
      {...meta}
      accent={accent}
      usageCode={usageCode}
      controls={
        <>
          <ControlGroup label="引导范围">
            <ControlPills
              value={scope}
              options={TOUR_SCOPE_OPTIONS}
              onChange={(next) => {
                setOpen(false);
                setScope(next);
              }}
              ariaLabel="漫游引导范围"
            />
          </ControlGroup>
          <ControlGroup label="聚焦遮罩">
            <Switch
              size="sm"
              checked={mask}
              onCheckedChange={setMask}
              aria-label="开启聚焦遮罩"
            />
          </ControlGroup>
          <ControlGroup label="目标可交互">
            <Switch
              size="sm"
              checked={allowTargetInteraction}
              onCheckedChange={setAllowTargetInteraction}
              aria-label="允许点击高亮目标"
            />
          </ControlGroup>
        </>
      }
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            size="sm"
            onClick={() => {
              setStep(0);
              setOpen(true);
            }}
          >
            <Flag className="size-3.5" aria-hidden="true" />
            开始 5 步漫游引导
          </Button>
          {lastResult ? (
            <span className="text-xs text-muted">{lastResult}</span>
          ) : (
            <span className="text-xs text-muted">
              开启「目标可交互」适用于新手实操任务引导；支持键盘 ← / → 切步、Esc 退出
            </span>
          )}
        </div>

        {/* Rich Mock Release Console */}
        <div
          ref={stageRef}
          className="relative flex min-h-[380px] flex-col justify-between gap-4 overflow-hidden rounded-lg border border-line bg-surface p-4"
        >
          {/* Console Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-accent" aria-hidden="true" />
              <span className="font-display text-sm font-semibold text-ink">
                发布控制台
              </span>
              <Badge variant="outline" className="lm-tabular font-mono text-[11px]">
                {releaseCount} 次发布
              </Badge>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                ref={envGroupRef}
                role="group"
                aria-label="部署环境切换"
                className="inline-flex items-center gap-1 rounded-md border border-line bg-bg-subtle p-0.5"
              >
                {(["prod", "staging", "dev"] as const).map((item) => (
                  <Button
                    key={item}
                    size="xs"
                    variant={env === item ? "default" : "ghost"}
                    onClick={() => {
                      setEnv(item);
                      setLastResult(`已切换至${CONSOLE_ENV_META[item].label}`);
                    }}
                    className="h-6 px-2 text-[11px]"
                  >
                    {CONSOLE_ENV_META[item].label.replace("环境", "")}
                  </Button>
                ))}
              </div>

              <div
                ref={publishSwitchRef}
                className="inline-flex items-center gap-2 rounded-md border border-line bg-bg-subtle px-2.5 py-1 text-xs"
              >
                <span className="text-ink-secondary">自动发布</span>
                <Switch
                  size="sm"
                  checked={autoDeploy}
                  onCheckedChange={(checked) => {
                    setAutoDeploy(checked);
                    setLastResult(checked ? "已开启自动发布" : "已关闭自动发布");
                  }}
                  aria-label="自动发布开关"
                />
              </div>

              <Button
                ref={deployBtnRef}
                size="xs"
                onClick={() => {
                  setReleaseCount((c) => c + 1);
                  setLastResult(`已向${envMeta.label}推送新版本`);
                  toast.success(`已向${envMeta.label}推送发布任务`);
                }}
              >
                立即发布
              </Button>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid gap-2.5 sm:grid-cols-3">
            <div className="rounded-md border border-line bg-bg-subtle/60 p-3">
              <div className="text-[11px] text-muted">
                {envMeta.label} · 边缘节点
              </div>
              <div className="lm-tabular mt-1 font-mono text-base font-semibold text-ink">
                {envMeta.nodes}
              </div>
            </div>
            <div className="rounded-md border border-line bg-bg-subtle/60 p-3">
              <div className="text-[11px] text-muted">平均构建耗时</div>
              <div className="lm-tabular mt-1 font-mono text-base font-semibold text-ink">
                {envMeta.buildTime}
              </div>
            </div>
            <div className="rounded-md border border-line bg-bg-subtle/60 p-3">
              <div className="text-[11px] text-muted">运行健康度</div>
              <div className="mt-1 flex items-center gap-1.5 text-sm font-medium text-success">
                <span>{envMeta.status}</span>
                {autoDeploy ? (
                  <Badge variant="soft" className="text-[10px]">
                    CI 自动
                  </Badge>
                ) : null}
              </div>
            </div>
          </div>

          {/* Recent Releases List */}
          <div
            ref={releaseListRef}
            className="rounded-md border border-line bg-bg-subtle/40"
          >
            <div className="flex items-center justify-between border-b border-line px-3 py-2 text-xs">
              <span className="font-medium text-ink">最近发布记录</span>
              <span className="text-[11px] text-muted">支持一键回滚历史快照</span>
            </div>
            <div className="divide-y divide-line">
              {INITIAL_RELEASES.map((rel) => (
                <div
                  key={rel.version}
                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <Badge variant="outline" className="lm-tabular font-mono text-[11px]">
                      {rel.version}
                    </Badge>
                    <code className="font-mono text-[11px] text-muted">
                      {rel.commit}
                    </code>
                    <span className="truncate text-ink-secondary">
                      {rel.summary}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="lm-tabular text-[11px] text-muted">
                      {rel.time}
                    </span>
                    <Badge
                      variant={rel.env === env ? "success" : "secondary"}
                      className="text-[10px]"
                    >
                      {rel.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Tour
            open={open}
            onOpenChange={setOpen}
            step={step}
            onStepChange={setStep}
            steps={steps}
            mask={mask}
            allowTargetInteraction={allowTargetInteraction}
            containerRef={scope === "scoped" ? stageRef : undefined}
            onFinish={() => setLastResult("已完成 5 步漫游引导")}
            onSkip={(idx) => setLastResult(`在第 ${idx + 1} 步跳过了引导`)}
          />
        </div>
      </div>
    </ComponentShowcaseCard>
  );
}

const SELECTION_USAGE_CODE = [
  'import { Button, SelectionPopover } from "@lumetry/react";',
  "",
  "export function Example() {",
  "  return (",
  "    <SelectionPopover",
  "      renderContent={({ text, clearSelection }) => (",
  '        <div className="flex items-center gap-2">',
  '          <span className="lm-tabular text-xs text-muted">',
  "            已选 {text.length} 字",
  "          </span>",
  "          <Button",
  '            size="xs"',
  "            onClick={() => {",
  "              console.log(text);",
  "              clearSelection();",
  "            }}",
  "          >",
  "            摘录",
  "          </Button>",
  "        </div>",
  "      )}",
  "    >",
  '      <p data-source-block-id="sample">',
  "        语义变量统一管理色彩、排版与动效节奏，让界面在明暗主题切换中保持一致的对比度与可读性。",
  "      </p>",
  "    </SelectionPopover>",
  "  );",
  "}",
].join("\n");

function SelectionPopoverDemo({ accent }: { accent: AccentPresetId }) {
  const meta = getMeta("selection-popover");
  const paragraphRef = React.useRef<HTMLParagraphElement>(null);
  const dismissTimerRef = React.useRef<number | null>(null);
  const [excerpt, setExcerpt] = React.useState<string | null>(null);
  const [justExcerpted, setJustExcerpted] = React.useState(false);

  React.useEffect(() => {
    return () => {
      if (dismissTimerRef.current !== null) {
        window.clearTimeout(dismissTimerRef.current);
      }
    };
  }, []);

  const selectSampleText = () => {
    const paragraph = paragraphRef.current;
    const textNode = paragraph?.firstChild;
    if (!paragraph || !textNode || textNode.nodeType !== Node.TEXT_NODE) return;

    if (dismissTimerRef.current !== null) {
      window.clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = null;
    }
    setJustExcerpted(false);

    const range = document.createRange();
    const length = textNode.textContent?.length ?? 0;
    range.setStart(textNode, 0);
    range.setEnd(textNode, Math.min(18, length));

    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    document.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
  };

  return (
    <ComponentShowcaseCard
      {...meta}
      accent={accent}
      usageCode={SELECTION_USAGE_CODE}
    >
      <div className="max-w-xl space-y-4">
        <SelectionPopover
          estimatedWidth={220}
          estimatedHeight={56}
          renderContent={({ text, clearSelection }) => (
            <div className="flex items-center gap-2.5">
              <span className="lm-tabular text-xs text-muted">
                已选 {text.length} 字
              </span>
              <Button
                size="xs"
                variant={justExcerpted ? "secondary" : "default"}
                disabled={justExcerpted}
                onClick={() => {
                  const trimmed = text.trim();
                  setExcerpt(trimmed);
                  setJustExcerpted(true);
                  toast.success(`已摘录（${trimmed.length} 字）`);
                  if (dismissTimerRef.current !== null) {
                    window.clearTimeout(dismissTimerRef.current);
                  }
                  dismissTimerRef.current = window.setTimeout(() => {
                    dismissTimerRef.current = null;
                    clearSelection();
                    setJustExcerpted(false);
                  }, 650);
                }}
              >
                {justExcerpted ? (
                  <>
                    <Check
                      className="size-3 text-success"
                      aria-hidden="true"
                    />
                    已摘录
                  </>
                ) : (
                  <>
                    <Bookmark className="size-3" aria-hidden="true" />
                    摘录
                  </>
                )}
              </Button>
            </div>
          )}
        >
          <p
            ref={paragraphRef}
            data-source-block-id="selection-demo"
            className="rounded-md border border-line bg-surface p-4 text-sm leading-[var(--lm-leading-reading)] text-ink"
          >
            语义变量统一管理色彩、排版与动效节奏，让界面在明暗主题切换中保持一致的对比度与可读性。
          </p>
        </SelectionPopover>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button size="sm" variant="outline" onClick={selectSampleText}>
            选中示例文本
          </Button>
          {excerpt ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setExcerpt(null)}
            >
              清空摘录
            </Button>
          ) : null}
        </div>

        {excerpt ? (
          <Card className="px-3.5 py-2.5 text-xs">
            <div className="text-muted">摘录记录</div>
            <blockquote className="mt-1 text-ink">「{excerpt}」</blockquote>
          </Card>
        ) : null}
      </div>
    </ComponentShowcaseCard>
  );
}

export function OverlaysDemos({ accent, visibleIds }: OverlaysDemosProps) {
  return (
    <>
      {visibleIds.has("dialog") ? <DialogDemo accent={accent} /> : null}
      {visibleIds.has("popover") ? <PopoverDemo accent={accent} /> : null}
      {visibleIds.has("tooltip") ? <TooltipDemo accent={accent} /> : null}
      {visibleIds.has("toast") ? <ToastDemo accent={accent} /> : null}
      {visibleIds.has("tour") ? <TourDemo accent={accent} /> : null}
      {visibleIds.has("selection-popover") ? (
        <SelectionPopoverDemo accent={accent} />
      ) : null}
    </>
  );
}
