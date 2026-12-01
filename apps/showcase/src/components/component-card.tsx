"use client";

import * as React from "react";
import { Check, Code2, Copy, Download, FileCode2, Palette } from "lucide-react";
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  ShowcaseCard,
  ShowcaseControlGroup,
  Tabs,
  TabsList,
  TabsTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  toast,
} from "@lumetry/react";
import {
  buildComponentCss,
  copyToClipboard,
  downloadTextFile,
  getRegistryEntry,
  type AccentPresetId,
} from "../lib/catalog";

export interface ComponentShowcaseCardProps {
  id: string;
  name: string;
  label: string;
  note?: string;
  accent: AccentPresetId;
  registryKey?: string;
  usageCode: string;
  cssTokens?: readonly string[];
  cssHelpers?: readonly string[];
  extraCss?: string;
  controls?: React.ReactNode;
  children: React.ReactNode;
  previewClassName?: string;
}

type CodeTab = "usage" | "css" | "source";

export interface ControlOption<T extends string = string> {
  value: T;
  label: string;
}

function resolveHelperFilename(dep: string): string {
  if (dep === "utils") return "utils.ts";
  if (dep === "motion-preference") return "motion-preference.ts";
  return `${dep}.tsx`;
}

export function ComponentShowcaseCard({
  id,
  name,
  label,
  note,
  accent,
  registryKey,
  usageCode,
  cssTokens,
  cssHelpers,
  extraCss,
  controls,
  children,
  previewClassName,
}: ComponentShowcaseCardProps) {
  const entry = React.useMemo(
    () => getRegistryEntry(registryKey),
    [registryKey],
  );

  const [modalOpen, setModalOpen] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<CodeTab>("usage");
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  const markCopied = React.useCallback((key: string, feedback?: string) => {
    setCopiedKey(key);
    if (feedback) {
      toast.success(feedback);
    }
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1600);
  }, []);

  const cssCode = React.useMemo(() => {
    const tokens = [...(entry?.tokens ?? []), ...(cssTokens ?? [])];
    const helpers = [...(entry?.cssHelpers ?? []), ...(cssHelpers ?? [])];
    return buildComponentCss({
      tokens,
      cssHelpers: helpers,
      accent,
      extraCss,
    });
  }, [accent, cssHelpers, cssTokens, entry?.cssHelpers, entry?.tokens, extraCss]);

  const sourceFile = entry?.files[0] ?? null;
  const sourceFilename = sourceFile
    ? sourceFile.path.split("/").pop() ?? `${id}.tsx`
    : `${id}.tsx`;

  const resolvedTab: CodeTab =
    activeTab === "css" && !cssCode
      ? "usage"
      : activeTab === "source" && !sourceFile
        ? "usage"
        : activeTab;

  const currentCode =
    resolvedTab === "usage"
      ? usageCode
      : resolvedTab === "css"
        ? cssCode
        : sourceFile?.content ?? "";

  const currentCopyLabel =
    resolvedTab === "css"
      ? "复制 CSS"
      : resolvedTab === "source"
        ? "复制源码"
        : "复制引用代码";

  const currentDownloadFilename =
    resolvedTab === "css"
      ? `${id}.css`
      : resolvedTab === "source"
        ? sourceFilename
        : `${id}-example.tsx`;

  const currentDownloadMime =
    resolvedTab === "css"
      ? "text/css;charset=utf-8"
      : "text/typescript;charset=utf-8";

  const handleCopy = async (key: string, text: string, feedback?: string) => {
    const ok = await copyToClipboard(text);
    if (ok) markCopied(key, feedback);
  };

  const handleDownloadHelper = (helperName: string) => {
    const helperEntry = getRegistryEntry(helperName);
    const file = helperEntry?.files[0];
    if (!file) return;
    const filename =
      file.path.split("/").pop() ?? resolveHelperFilename(helperName);
    downloadTextFile(filename, file.content, "text/typescript;charset=utf-8");
    toast.info(`已下载 ${filename}`);
  };

  const openCodeModal = () => {
    setActiveTab("usage");
    setModalOpen(true);
  };

  return (
    <>
      <ShowcaseCard
        id={`item-${id}`}
        data-component-id={id}
        title={label}
        identifier={name}
        copyAriaLabel={`复制英文名 ${name}`}
        onCopy={(copied) => toast.success(`已复制组件名 ${copied}`)}
        description={note}
        action={
          <Button size="sm" variant="outline" onClick={openCodeModal}>
            <Code2 className="size-3.5" aria-hidden="true" />
            获取组件
          </Button>
        }
        controls={controls}
        stageClassName={previewClassName}
      >
        {children}
      </ShowcaseCard>

      {/* Code Preview & Download Dialog (persistent panel layout eliminates tab-switch flicker) */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex flex-wrap items-center gap-2">
              <span>{label}</span>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        void handleCopy(
                          "modal-name",
                          name,
                          `已复制组件名 ${name}`,
                        )
                      }
                      aria-label={`复制英文名 ${name}`}
                      className="h-7 gap-1.5 px-2 font-mono text-xs font-medium text-muted hover:text-ink"
                    />
                  }
                >
                  <span>{name}</span>
                  {copiedKey === "modal-name" ? (
                    <Check
                      className="size-3.5 text-success"
                      aria-hidden="true"
                    />
                  ) : (
                    <Copy className="size-3 opacity-70" aria-hidden="true" />
                  )}
                </TooltipTrigger>
                <TooltipContent side="top">点击复制 {name}</TooltipContent>
              </Tooltip>
            </DialogTitle>
            <DialogDescription>
              预览或下载当前配置对应的引用代码、纯 CSS 变量与组件源码。
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Tabs
                value={resolvedTab}
                onValueChange={(next) => {
                  if (
                    next === "usage" ||
                    next === "css" ||
                    next === "source"
                  ) {
                    setActiveTab(next);
                  }
                }}
                className="gap-0"
              >
                <TabsList aria-label="代码视图切换">
                  <TabsTrigger value="usage">
                    <Code2 className="size-3.5" aria-hidden="true" />
                    引用
                  </TabsTrigger>
                  {cssCode ? (
                    <TabsTrigger value="css">
                      <Palette className="size-3.5" aria-hidden="true" />
                      CSS
                    </TabsTrigger>
                  ) : null}
                  {sourceFile ? (
                    <TabsTrigger value="source">
                      <FileCode2 className="size-3.5" aria-hidden="true" />
                      .tsx
                    </TabsTrigger>
                  ) : null}
                </TabsList>
              </Tabs>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    void handleCopy(
                      `modal-${resolvedTab}`,
                      currentCode,
                      `已复制 ${label} ${resolvedTab === "css" ? "CSS" : resolvedTab === "source" ? "源码" : "引用代码"}`,
                    )
                  }
                >
                  {copiedKey === `modal-${resolvedTab}` ? (
                    <Check
                      className="size-3.5 text-success"
                      aria-hidden="true"
                    />
                  ) : (
                    <Copy className="size-3.5" aria-hidden="true" />
                  )}
                  {copiedKey === `modal-${resolvedTab}`
                    ? "已复制"
                    : currentCopyLabel}
                </Button>

                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    downloadTextFile(
                      currentDownloadFilename,
                      currentCode,
                      currentDownloadMime,
                    );
                    toast.info(`已下载 ${currentDownloadFilename}`);
                  }}
                >
                  <Download className="size-3.5" aria-hidden="true" />
                  下载{" "}
                  {resolvedTab === "css"
                    ? ".css"
                    : resolvedTab === "source"
                      ? sourceFilename
                      : "示例"}
                </Button>
              </div>
            </div>

            {/* Stable info bar */}
            <div className="flex min-h-9 flex-wrap items-center gap-2 rounded-md border border-line bg-bg-subtle/60 px-3 py-1.5 text-xs">
              {resolvedTab === "usage" ? (
                <span className="text-muted">
                  代码已同步当前面板所选配置，可直接粘贴到页面中使用
                </span>
              ) : resolvedTab === "css" ? (
                <span className="text-muted">
                  仅包含当前组件所需的最小语义变量与辅助样式，无冗余规则
                </span>
              ) : entry ? (
                <>
                  <span className="text-muted">建议路径</span>
                  <code className="rounded-xs bg-surface px-1.5 py-0.5 font-mono text-[11px] text-ink">
                    {entry.targetPath}
                  </code>
                  {entry.dependencies.length > 0 ? (
                    <>
                      <span className="text-line-strong" aria-hidden="true">
                        /
                      </span>
                      <span className="text-muted">依赖</span>
                      {entry.dependencies.map((dep) => (
                        <Badge
                          key={dep}
                          variant="outline"
                          className="font-mono"
                        >
                          {dep}
                        </Badge>
                      ))}
                    </>
                  ) : null}
                  {entry.internalDependencies.length > 0 ? (
                    <>
                      <span className="text-line-strong" aria-hidden="true">
                        /
                      </span>
                      <span className="text-muted">配套文件</span>
                      {entry.internalDependencies.map((dep) => (
                        <Button
                          key={dep}
                          size="sm"
                          variant="outline"
                          onClick={() => handleDownloadHelper(dep)}
                          className="h-6 rounded-pill px-2 font-mono text-[11px]"
                        >
                          <Download className="size-3" aria-hidden="true" />
                          {resolveHelperFilename(dep)}
                        </Button>
                      ))}
                    </>
                  ) : null}
                </>
              ) : null}
            </div>

            {/* Stable-height code viewport prevents dialog jump/flicker on tab switch */}
            <pre
              role="tabpanel"
              className="h-[46dvh] min-h-[260px] max-h-[420px] overflow-auto rounded-md border border-line bg-bg p-4 font-mono text-xs leading-relaxed text-ink-secondary"
            >
              <code>{currentCode}</code>
            </pre>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Compact inline toggle control for component feature switches */
export function ControlGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return <ShowcaseControlGroup label={label}>{children}</ShowcaseControlGroup>;
}

export function ControlPills<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: T;
  options: readonly ControlOption<T>[];
  onChange: (next: T) => void;
  ariaLabel?: string;
}) {
  return (
    <Tabs
      value={value}
      onValueChange={(next) => {
        if (typeof next === "string") {
          onChange(next as T);
        }
      }}
      className="gap-0"
    >
      <TabsList aria-label={ariaLabel} className="rounded-sm p-0.5">
        {options.map((option) => (
          <TabsTrigger
            key={option.value}
            value={option.value}
            className="px-2 py-0.5 text-xs"
          >
            {option.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
