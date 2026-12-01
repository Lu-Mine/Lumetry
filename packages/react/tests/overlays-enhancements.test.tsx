import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  ConfirmDialog,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../src/components/dialog";
import { ToastProvider, createToastStore } from "../src/components/toast";
import { Tour, computeTourCardPosition } from "../src/components/tour";
import { ShowcaseCard, ShowcaseControlGroup } from "../src/components/showcase-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../src/components/tabs";

describe("Dialog height transition & multi-step ConfirmDialog", () => {
  it("renders height-sizer wrapper on DialogContent by default", async () => {
    const user = userEvent.setup();
    render(
      <Dialog>
        <DialogTrigger>打开</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>标题</DialogTitle>
            <DialogDescription>描述</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>,
    );

    await user.click(screen.getByRole("button", { name: "打开" }));
    const popup = document.querySelector('[data-slot="dialog-content"]');
    expect(popup).toHaveAttribute("data-animate-height", "true");
    expect(
      document.querySelector('[data-slot="dialog-height-sizer"]'),
    ).toBeInTheDocument();
  });

  it("ConfirmDialog enforces 2-step confirmation before calling onConfirm", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();

    render(
      <ConfirmDialog
        confirmCount={2}
        triggerLabel="删除项目"
        title="删除项目"
        description="此操作不可恢复"
        onConfirm={onConfirm}
      />,
    );

    await user.click(screen.getByRole("button", { name: "删除项目" }));
    expect(screen.getByText(/1 \/ 2/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "继续确认" }));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByText(/2 \/ 2/)).toBeInTheDocument();
    expect(
      document.querySelector('[data-slot="confirm-step-callout"]'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "再次确认" }));
    await waitFor(() => {
      expect(onConfirm).toHaveBeenCalledTimes(1);
    });
  });

  it("ConfirmDialog supports 3-step confirmation, step back, and keyword lock", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();

    render(
      <ConfirmDialog
        triggerLabel="清理环境"
        title="清理生产环境"
        steps={[
          { description: "第 1 步说明", confirmLabel: "下一步" },
          { description: "第 2 步说明", confirmLabel: "进入最终步" },
          {
            description: "第 3 步说明",
            confirmLabel: "确认删除",
            requireInput: "DELETE",
          },
        ]}
        onConfirm={onConfirm}
      />,
    );

    await user.click(screen.getByRole("button", { name: "清理环境" }));
    expect(screen.getByText(/1 \/ 3/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "下一步" }));
    expect(screen.getByText(/2 \/ 3/)).toBeInTheDocument();

    // Go back to step 1
    await user.click(screen.getByRole("button", { name: "上一步" }));
    expect(screen.getByText(/1 \/ 3/)).toBeInTheDocument();

    // Advance to step 3
    await user.click(screen.getByRole("button", { name: "下一步" }));
    await user.click(screen.getByRole("button", { name: "进入最终步" }));
    expect(screen.getByText(/3 \/ 3/)).toBeInTheDocument();

    const finalBtn = screen.getByRole("button", { name: "确认删除" });
    expect(finalBtn).toBeDisabled();

    await user.type(screen.getByLabelText("输入 DELETE 以确认"), "DELETE");
    expect(finalBtn).toBeEnabled();

    await user.click(finalBtn);
    await waitFor(() => {
      expect(onConfirm).toHaveBeenCalledTimes(1);
    });
  });

  it("ConfirmDialog locks confirm button during confirmCountdownSec and unlocks afterward", async () => {
    vi.useFakeTimers();
    try {
      const onConfirm = vi.fn();

      render(
        <ConfirmDialog
          open
          confirmCount={2}
          confirmCountdownSec={2}
          title="高危操作"
          onConfirm={onConfirm}
        />,
      );

      const confirmBtn = screen.getByRole("button", { name: /继续确认/ });
      expect(confirmBtn).toBeDisabled();
      expect(confirmBtn).toHaveTextContent("继续确认 (2s)");

      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(confirmBtn).toHaveTextContent("继续确认 (1s)");
      expect(confirmBtn).toBeDisabled();

      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(confirmBtn).toHaveTextContent("继续确认");
      expect(confirmBtn).toBeEnabled();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("Toast undo action & directional animation attributes", () => {
  it("invokes undo callback and replaces the original toast in-place with undone visual state", async () => {
    const user = userEvent.setup();
    const store = createToastStore();
    const onUndo = vi.fn();

    render(<ToastProvider store={store} position="bottom-right" />);

    let firstId = "";
    act(() => {
      firstId = store.success("已归档笔记", {
        undo: {
          label: "撤销",
          onUndo,
          undoneMessage: "已恢复笔记",
        },
      });
      store.info("更新了工作区设置");
    });

    // firstId is at index 0 (older), second toast is at index 1 (newer)
    expect(store.getSnapshot().map((item) => item.id)).toEqual([
      firstId,
      store.getSnapshot()[1]!.id,
    ]);

    const undoBtn = screen.getByRole("button", { name: "撤销" });
    expect(undoBtn).toHaveAttribute("data-slot", "toast-undo");

    await user.click(undoBtn);
    expect(onUndo).toHaveBeenCalledTimes(1);

    // Must remain in-place at index 0 with the exact same id (not moved to newest end)
    expect(store.getSnapshot()[0]?.id).toBe(firstId);
    expect(store.getSnapshot()[0]?.undone).toBe(true);
    expect(
      document.querySelector('[data-slot="toast"][data-undone="true"]'),
    ).toBeInTheDocument();
    expect(
      document.querySelector('[data-slot="toast-undone-badge"]'),
    ).toBeNull();
    await waitFor(() => {
      expect(screen.getByText("已恢复笔记")).toBeInTheDocument();
    });
  });

  it("uses horizontal entrance axis for 4 corners and vertical axis for center positions", () => {
    const store = createToastStore();
    const { rerender } = render(
      <ToastProvider store={store} position="top-left" />,
    );

    let viewport = document.querySelector('[data-slot="toast-viewport"]');
    expect(viewport).toHaveAttribute("data-enter-axis", "horizontal");
    expect(viewport).toHaveAttribute("data-enter-side", "left");

    rerender(<ToastProvider store={store} position="bottom-right" />);
    viewport = document.querySelector('[data-slot="toast-viewport"]');
    expect(viewport).toHaveAttribute("data-enter-axis", "horizontal");
    expect(viewport).toHaveAttribute("data-enter-side", "right");

    rerender(<ToastProvider store={store} position="bottom-center" />);
    viewport = document.querySelector('[data-slot="toast-viewport"]');
    expect(viewport).toHaveAttribute("data-enter-axis", "vertical");
    expect(viewport).toHaveAttribute("data-enter-side", "bottom");

    rerender(<ToastProvider store={store} position="top-center" />);
    viewport = document.querySelector('[data-slot="toast-viewport"]');
    expect(viewport).toHaveAttribute("data-enter-axis", "vertical");
    expect(viewport).toHaveAttribute("data-enter-side", "top");
  });
});

describe("Tour guided walkthrough", () => {
  it("computes clamped card positions and handles center fallback", () => {
    const centered = computeTourCardPosition(
      null,
      { width: 320, height: 180 },
      { width: 1000, height: 800 },
    );
    expect(centered.placement).toBe("center");
    expect(centered.left).toBe(340);
    expect(centered.top).toBe(310);

    const below = computeTourCardPosition(
      { left: 200, top: 80, width: 120, height: 40 },
      { width: 320, height: 180 },
      { width: 1000, height: 800 },
      "auto",
    );
    expect(below.placement).toBe("bottom");
    expect(below.top).toBe(134);
  });

  it("navigates steps via buttons, dots, and keyboard, and calls onFinish / onSkip", async () => {
    const user = userEvent.setup();
    const onFinish = vi.fn();
    const onSkip = vi.fn();

    function Harness() {
      const [open, setOpen] = React.useState(true);
      return (
        <div>
          <button id="t-step-1" type="button">
            目标一
          </button>
          <button id="t-step-2" type="button">
            目标二
          </button>
          <Tour
            open={open}
            onOpenChange={setOpen}
            onFinish={onFinish}
            onSkip={onSkip}
            steps={[
              { target: "#t-step-1", title: "第一步", description: "介绍目标一" },
              { target: "#t-step-2", title: "第二步", description: "介绍目标二" },
            ]}
          />
        </div>
      );
    }

    render(<Harness />);
    expect(screen.getByText("第一步")).toBeInTheDocument();
    expect(
      document.querySelector('[data-slot="tour-progress"]'),
    ).toHaveTextContent(/01\s*\/\s*02/);

    // Step forward via keyboard ArrowRight
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByText("第二步")).toBeInTheDocument();
    expect(
      document.querySelector('[data-slot="tour-progress"]'),
    ).toHaveTextContent(/02\s*\/\s*02/);

    // Step back via button
    await user.click(screen.getByRole("button", { name: "上一步" }));
    expect(screen.getByText("第一步")).toBeInTheDocument();

    // Jump via step dot and finish
    await user.click(screen.getByRole("tab", { name: "跳至第 2 步" }));
    expect(screen.getByText("第二步")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "完成" }));
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onSkip).not.toHaveBeenCalled();
  });
});

describe("Toast defaultDurationMs, Tabs grid cell, and ShowcaseCard", () => {
  it("ToastProvider propagates defaultDurationMs to its store", () => {
    const store = createToastStore();
    render(<ToastProvider store={store} defaultDurationMs={6000} />);

    act(() => {
      store.info("自定义自动消失时长");
    });

    expect(store.getSnapshot()[0]?.durationMs).toBe(6000);
  });

  it("TabsContent shares a single grid cell to avoid flicker/jump during cross-fade", () => {
    render(
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">概览</TabsTrigger>
          <TabsTrigger value="b">配置</TabsTrigger>
        </TabsList>
        <TabsContent value="a">内容 A</TabsContent>
        <TabsContent value="b">内容 B</TabsContent>
      </Tabs>,
    );

    const root = document.querySelector('[data-slot="tabs"]');
    const panel = document.querySelector('[data-slot="tabs-content"]');
    expect(root?.className).toContain("grid");
    expect(panel?.className).toContain(
      "group-data-[orientation=horizontal]/tabs:row-start-2",
    );
  });

  it("ShowcaseCard renders header, copyable identifier, controls, and preview stage", () => {
    render(
      <ShowcaseCard
        title="示例控件"
        identifier="DemoWidget"
        description="控件说明"
        controls={
          <ShowcaseControlGroup label="开关">
            <span>开</span>
          </ShowcaseControlGroup>
        }
      >
        <div>预览内容</div>
      </ShowcaseCard>,
    );

    expect(screen.getByText("示例控件")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "复制 DemoWidget" })).toBeInTheDocument();
    expect(screen.getByText("控件说明")).toBeInTheDocument();
    expect(screen.getByText("预览内容")).toBeInTheDocument();
  });
});
