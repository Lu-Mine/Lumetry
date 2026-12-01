import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../src/components/select";
import { Input } from "../src/components/input";
import { SearchBox, type SearchBoxItem } from "../src/components/search-box";
import { Textarea } from "../src/components/textarea";
import {
  Field,
  FieldControl,
  FieldDescription,
  FieldLabel,
  InlineMessage,
  useDeferredValidation,
  type ValidationMode,
} from "../src/components/field";
import { Switch } from "../src/components/switch";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "../src/components/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../src/components/tooltip";
import {
  PhoneInput,
  formatPhoneMask,
  validatePhoneNumber,
} from "../src/components/phone-input";
import { PasswordChecklist } from "../src/components/password-checklist";
import { OtpInput } from "../src/components/otp-input";
import {
  ToastProvider,
  clampMaxToasts,
  clearToasts,
  toast,
} from "../src/components/toast";
import { DynamicWordSlot } from "../src/components/dynamic-word-slot";
import { ElasticCursor } from "../src/components/elastic-cursor";
import { OverlayScrollbar } from "../src/components/overlay-scrollbar";
import { MotionProvider } from "../src/components/motion-provider";

afterEach(() => {
  clearToasts();
});

describe("Batch C form, feedback & signature interaction components", () => {
  it("Select opens popup on trigger click, selects item, and updates displayed value", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Select
        items={{ "cn-sh": "中国 · 上海", "jp-tyo": "日本 · 东京" }}
        onValueChange={(v) => onValueChange(v)}
      >
        <SelectTrigger aria-label="选择区域">
          <SelectValue placeholder="请选择区域" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>亚太区</SelectLabel>
            <SelectItem value="cn-sh">中国 · 上海</SelectItem>
            <SelectItem value="jp-tyo">日本 · 东京</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>,
    );

    const trigger = screen.getByRole("combobox", { name: "选择区域" });
    expect(trigger).toHaveTextContent("请选择区域");

    await user.click(trigger);
    const option = await screen.findByRole("option", { name: "日本 · 东京" });
    await user.click(option);

    expect(onValueChange).toHaveBeenCalled();
    expect(onValueChange.mock.calls[0]![0]).toBe("jp-tyo");
    expect(trigger).toHaveTextContent("日本 · 东京");
  });

  it("Input and Textarea support invalid state and pointer-tracking spotlight wrapper", () => {
    const { rerender } = render(
      <div>
        <Input aria-label="用户名" invalid spotlight placeholder="输入用户名" />
        <Textarea aria-label="简介" spotlight invalid placeholder="输入简介" />
      </div>,
    );

    const input = screen.getByLabelText("用户名");
    const textarea = screen.getByLabelText("简介");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(textarea).toHaveAttribute("aria-invalid", "true");

    const spotlightOverlay = document.querySelector(
      '[data-slot="input-spotlight-overlay"]',
    );
    expect(spotlightOverlay).toBeInTheDocument();
    expect(spotlightOverlay).toHaveClass("z-[2]");

    const spotlightWrapper = document.querySelector(
      '[data-slot="input-spotlight"]',
    ) as HTMLDivElement;
    expect(spotlightWrapper).toBeInTheDocument();
    spotlightWrapper.getBoundingClientRect = () =>
      ({
        left: 10,
        top: 20,
        right: 210,
        bottom: 60,
        width: 200,
        height: 40,
        x: 10,
        y: 20,
        toJSON: () => ({}),
      }) as DOMRect;

    fireEvent.pointerMove(spotlightWrapper, { clientX: 60, clientY: 35 });
    expect(spotlightWrapper.style.getPropertyValue("--lm-spot-x")).toBe("50px");
    expect(spotlightWrapper.style.getPropertyValue("--lm-spot-y")).toBe("15px");

    // Disabled spotlight when Motion: Off is active
    rerender(
      <MotionProvider defaultMode="off">
        <Input aria-label="用户名" spotlight placeholder="输入用户名" />
      </MotionProvider>,
    );
    const offWrapper = document.querySelector(
      '[data-slot="input-spotlight"]',
    ) as HTMLDivElement;
    fireEvent.pointerMove(offWrapper, { clientX: 90, clientY: 35 });
    expect(offWrapper.style.getPropertyValue("--lm-spot-x")).toBe("");
  });

  it("Field associates label with control and animates InlineMessage collapse state", () => {
    const { rerender } = render(
      <Field>
        <FieldLabel required>邮箱地址</FieldLabel>
        <FieldControl placeholder="name@example.com" />
        <FieldDescription>用于接收安全登录提醒</FieldDescription>
        <InlineMessage message={null} tone="error" />
      </Field>,
    );

    const input = screen.getByLabelText(/邮箱地址/);
    expect(input).toBeInTheDocument();
    expect(screen.getByText("用于接收安全登录提醒")).toBeInTheDocument();

    const collapse = document.querySelector(
      '[data-slot="inline-message-collapse"]',
    );
    expect(collapse).toHaveAttribute("data-open", "false");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    rerender(
      <Field>
        <FieldLabel required>邮箱地址</FieldLabel>
        <FieldControl placeholder="name@example.com" />
        <FieldDescription>用于接收安全登录提醒</FieldDescription>
        <InlineMessage message="邮箱格式不正确" tone="error" />
      </Field>,
    );

    expect(collapse).toHaveAttribute("data-open", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("邮箱格式不正确");

    rerender(
      <Field>
        <FieldLabel required>邮箱地址</FieldLabel>
        <FieldControl placeholder="name@example.com" />
        <FieldDescription>用于接收安全登录提醒</FieldDescription>
        <InlineMessage message={null} tone="error" />
      </Field>,
    );

    expect(collapse).toHaveAttribute("data-open", "false");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("Switch toggles checked state and invokes onCheckedChange", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();

    render(
      <Switch
        aria-label="开启聚光灯"
        size="sm"
        onCheckedChange={(checked) => onCheckedChange(checked)}
      />,
    );

    const sw = screen.getByRole("switch", { name: "开启聚光灯" });
    expect(sw).toHaveAttribute("aria-checked", "false");
    expect(sw).toHaveAttribute("data-unchecked");

    await user.click(sw);
    expect(sw).toHaveAttribute("aria-checked", "true");
    expect(sw).toHaveAttribute("data-checked");
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("PhoneInput mask/validation utilities and UI country picker work accurately", async () => {
    const user = userEvent.setup();

    // Pure helper checks
    const cnMask = formatPhoneMask("8613800138000");
    expect(cnMask.rule?.iso).toBe("CN");
    expect(cnMask.formatted).toBe("86 138 0013 8000");
    expect(cnMask.remainingMask).toBe("");

    const partialCn = formatPhoneMask("86138");
    expect(partialCn.formatted).toBe("86 138");
    expect(partialCn.remainingMask).toBe(" ---- ----");

    expect(validatePhoneNumber("+8613800138000")).toMatchObject({
      valid: true,
      normalized: "+8613800138000",
    });
    expect(validatePhoneNumber("+14155552671")).toMatchObject({
      valid: true,
      normalized: "+14155552671",
    });
    expect(validatePhoneNumber("+819012345678")).toMatchObject({
      valid: true,
      normalized: "+819012345678",
    });
    expect(validatePhoneNumber("+86123")).toMatchObject({ valid: false });

    function ControlledPhone() {
      const [digits, setDigits] = React.useState("8613800138000");
      return (
        <div>
          <PhoneInput value={digits} onChange={(next) => setDigits(next)} />
          <output data-testid="phone-digits">{digits}</output>
        </div>
      );
    }

    render(<ControlledPhone />);
    const phoneField = screen.getByRole("textbox", {
      name: "国际区号与手机号",
    }) as HTMLInputElement;
    expect(phoneField).toHaveValue("86 138 0013 8000");

    // Backspace immediately after a space deletes the preceding digit ("8" before first space)
    phoneField.focus();
    phoneField.setSelectionRange(3, 3); // Right after "86 "
    fireEvent.keyDown(phoneField, { key: "Backspace" });
    expect(screen.getByTestId("phone-digits")).toHaveTextContent("813800138000");

    // Reset via typing CN number then switch country via Popover picker
    await user.clear(phoneField);
    await user.type(phoneField, "8613800138000");
    expect(screen.getByTestId("phone-digits")).toHaveTextContent("8613800138000");

    const pickerBtn = screen.getByRole("button", { name: "选择国家或地区区号" });
    await user.click(pickerBtn);

    const usOption = await screen.findByRole("option", { name: /美国/ });
    await user.click(usOption);
    // Switches dial prefix from +86 to +1 while keeping local digits clamped to 10 digits
    expect(screen.getByTestId("phone-digits")).toHaveTextContent("11380013800");
  });

  it("PasswordChecklist transitions rules cleanly and supports custom rules", () => {
    const { rerender } = render(<PasswordChecklist value="" showError />);
    const items = screen.getAllByRole("listitem");
    expect(items.every((li) => li.getAttribute("data-status") === "idle")).toBe(
      true,
    );

    rerender(<PasswordChecklist value="abc" showError />);
    const failing = screen.getAllByRole("listitem");
    expect(failing[0]).toHaveAttribute("data-status", "failed");
    expect(failing[1]).toHaveAttribute("data-status", "passed");
    expect(failing[2]).toHaveAttribute("data-status", "failed");

    rerender(<PasswordChecklist value="Lumetry2026" showError />);
    const passed = screen.getAllByRole("listitem");
    expect(
      passed.every((li) => li.getAttribute("data-status") === "passed"),
    ).toBe(true);

    rerender(
      <PasswordChecklist
        value="OK!"
        rules={[{ id: "bang", label: "包含感叹号", test: (pw) => pw.includes("!") }]}
      />,
    );
    expect(screen.getByText("包含感叹号").closest("li")).toHaveAttribute(
      "data-status",
      "passed",
    );
  });

  it("OtpInput supports uppercase transformation and validation status", async () => {
    const user = userEvent.setup();
    function InviteHarness() {
      const [code, setCode] = React.useState("");
      return (
        <div>
          <OtpInput
            length={4}
            value={code}
            onChange={setCode}
            pattern={/[A-Z0-9]/}
            uppercase
            status="invalid"
            ariaLabel="邀请码"
          />
          <output data-testid="invite-code">{code}</output>
        </div>
      );
    }

    render(<InviteHarness />);
    const group = document.querySelector('[data-slot="otp-input"]');
    expect(group).toHaveAttribute("data-status", "invalid");

    const slots = screen.getAllByRole("textbox");
    expect(slots[0]).toHaveAttribute("aria-invalid", "true");

    await user.click(slots[0]!);
    await user.keyboard("ab3d");
    expect(screen.getByTestId("invite-code")).toHaveTextContent("AB3D");
  });

  it("Popover and Tooltip open portal overlays on trigger interaction", async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider delay={0} closeDelay={0}>
        <div className="flex gap-4">
          <Popover>
            <PopoverTrigger>打开浮层</PopoverTrigger>
            <PopoverContent>
              <PopoverTitle>快速配置</PopoverTitle>
              <PopoverDescription>基于 Base UI Popover</PopoverDescription>
            </PopoverContent>
          </Popover>

          <Tooltip>
            <TooltipTrigger>悬停提示</TooltipTrigger>
            <TooltipContent>这是提示内容</TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>,
    );

    await user.click(screen.getByRole("button", { name: "打开浮层" }));
    expect(await screen.findByText("快速配置")).toBeInTheDocument();

    const tipTrigger = screen.getByRole("button", { name: "悬停提示" });
    await user.hover(tipTrigger);
    expect(await screen.findByText("这是提示内容")).toBeInTheDocument();
  });

  it('Popover and Tooltip support side="auto" collision avoidance and Input hides native search cancel button', async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider delay={0} closeDelay={0}>
        <Input type="search" aria-label="站内搜索" />
        <Popover>
          <PopoverTrigger>自动浮层</PopoverTrigger>
          <PopoverContent side="auto">
            <PopoverTitle>自动避让浮层</PopoverTitle>
          </PopoverContent>
        </Popover>
        <Tooltip>
          <TooltipTrigger>自动提示</TooltipTrigger>
          <TooltipContent side="auto">自动避让提示</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );

    const searchInput = screen.getByRole("searchbox", { name: "站内搜索" });
    expect(searchInput.className).toContain(
      "[&::-webkit-search-cancel-button]:hidden",
    );

    await user.click(screen.getByRole("button", { name: "自动浮层" }));
    const popoverPopup = (await screen.findByText("自动避让浮层")).closest(
      '[data-slot="popover-content"]',
    );
    expect(popoverPopup).toHaveAttribute("data-side-mode", "auto");

    await user.hover(screen.getByRole("button", { name: "自动提示" }));
    const tooltipPopup = (await screen.findByText("自动避让提示")).closest(
      '[data-slot="tooltip-content"]',
    );
    expect(tooltipPopup).toHaveAttribute("data-side-mode", "auto");
  });

  it("SearchBox anchors floating results dropdown, supports keyboard navigation, empty suggestions, and clear", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const items: SearchBoxItem[] = [
      { id: "toast", label: "通知提示", meta: "Toast", description: "轻提示" },
      { id: "tooltip", label: "文字提示", meta: "Tooltip", description: "悬停说明" },
    ];

    function Harness() {
      const [query, setQuery] = React.useState("");
      const filtered = items.filter((item) =>
        `${item.label} ${item.meta ?? ""}`
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
      );
      return (
        <SearchBox
          value={query}
          onValueChange={setQuery}
          results={query.trim() ? filtered : []}
          onSelect={onSelect}
          suggestions={["提示"]}
          ariaLabel="测试搜索框"
        />
      );
    }

    render(<Harness />);
    const input = screen.getByRole("combobox", { name: "测试搜索框" });

    // Typing opens anchored floating dropdown with matched items
    await user.type(input, "提示");
    expect(screen.getByRole("listbox", { name: "匹配结果" })).toBeInTheDocument();
    expect(screen.getAllByRole("option")).toHaveLength(2);

    // ArrowDown + Enter selects second item and closes dropdown
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0]![0]).toMatchObject({ id: "tooltip" });
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    // Clear button resets query
    await user.click(screen.getByRole("button", { name: "清空搜索" }));
    expect(input).toHaveValue("");

    // Unmatched query shows empty state + clickable suggestion
    await user.type(input, "不存在");
    expect(screen.getByText("没找到「不存在」对应的结果")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "提示" }));
    expect(input).toHaveValue("提示");
    expect(screen.getAllByRole("option")).toHaveLength(2);
  });

  it("ToastProvider renders 6 positions, deduplicates, folds overflow > maxToasts into stack, and expands/collapses", async () => {
    const user = userEvent.setup();
    expect(clampMaxToasts(2)).toBe(3);
    expect(clampMaxToasts(5)).toBe(5);
    expect(clampMaxToasts(12)).toBe(9);

    const { rerender } = render(
      <MotionProvider defaultMode="off">
        <ToastProvider>
          <div>app</div>
        </ToastProvider>
      </MotionProvider>,
    );

    const viewport = document.querySelector('[data-slot="toast-viewport"]')!;
    expect(viewport).toHaveAttribute("data-max-toasts", "5");
    expect(viewport).toHaveAttribute("data-position", "bottom-center");
    expect(viewport.className).toContain("flex-col-reverse");

    for (const pos of [
      "top-left",
      "top-center",
      "top-right",
      "bottom-left",
      "bottom-center",
      "bottom-right",
    ] as const) {
      rerender(
        <MotionProvider defaultMode="off">
          <ToastProvider position={pos} maxToasts={3}>
            <div>app</div>
          </ToastProvider>
        </MotionProvider>,
      );
      expect(viewport).toHaveAttribute("data-position", pos);
      expect(viewport).toHaveAttribute("data-max-toasts", "3");
      if (pos.startsWith("top-")) {
        expect(viewport.className).toContain("flex-col");
        expect((viewport as HTMLElement).style.top).toBeTruthy();
      } else {
        expect(viewport.className).toContain("flex-col-reverse");
        expect((viewport as HTMLElement).style.top).toBe("");
      }
    }

    // Push duplicate within dedup window -> single item
    act(() => {
      toast.info("已复制 Token");
      toast.info("已复制 Token");
    });
    expect(screen.getAllByText("已复制 Token")).toHaveLength(1);

    // Push 3 more beyond maxToasts=3 (4 total) -> 3 visible cards (2 standalone + 1 stack of 2 oldest)
    act(() => {
      toast.success("保存成功");
      toast.warning("注意阈值");
      toast.error("请求失败");
    });

    await waitFor(() => {
      expect(document.querySelectorAll('[data-slot="toast"]')).toHaveLength(3);
    });
    const stack = document.querySelector('[data-slot="toast-stack"]');
    expect(stack).toHaveAttribute("data-count", "2");
    expect(stack).toHaveAttribute("data-expanded", "false");
    expect(screen.getByText("+1 叠放")).toBeInTheDocument();

    // Expand stack -> reveals all 4 cards inside drawer while keeping primary list stable
    await user.click(document.querySelector('[data-slot="toast-stack-expand"]')!);
    await waitFor(() => {
      expect(document.querySelectorAll('[data-slot="toast"]')).toHaveLength(4);
    });
    expect(
      document.querySelector('[data-slot="toast-overflow-drawer"]'),
    ).toBeInTheDocument();
    expect(screen.getByText("已复制 Token")).toBeInTheDocument();

    // Collapse back -> re-folds into 3 cards with stack(2)
    await user.click(document.querySelector('[data-slot="toast-stack-collapse"]')!);
    await waitFor(() => {
      expect(document.querySelectorAll('[data-slot="toast"]')).toHaveLength(3);
      expect(
        document.querySelector('[data-slot="toast-overflow-drawer"]'),
      ).not.toBeInTheDocument();
    });
    expect(document.querySelector('[data-slot="toast-stack"]')).toHaveAttribute(
      "data-count",
      "2",
    );

    // Dismissing 1 toast reduces total to 3 -> automatically unfolds into 3 standalone cards
    const closeButtons = screen.getAllByRole("button", { name: "关闭通知" });
    await user.click(closeButtons[0]!);
    await waitFor(() => {
      expect(
        document.querySelector('[data-slot="toast-stack"]'),
      ).not.toBeInTheDocument();
      expect(document.querySelectorAll('[data-slot="toast"]')).toHaveLength(3);
    });
  });

  it("ToastProvider pauses ALL countdowns on viewport hover/touch and resets full durationMs on leave/touchEnd", async () => {
    vi.useFakeTimers();
    try {
      render(
        <MotionProvider defaultMode="off">
          <ToastProvider>
            <div>app</div>
          </ToastProvider>
        </MotionProvider>,
      );

      act(() => {
        toast.info("消息 T1", { durationMs: 1000 });
      });
      act(() => {
        vi.advanceTimersByTime(400);
        toast.success("消息 T2", { durationMs: 1000 });
        vi.advanceTimersByTime(300);
      });

      const viewport = document.querySelector('[data-slot="toast-viewport"]')!;
      const cards = () => document.querySelectorAll('[data-slot="toast"]');
      expect(cards()).toHaveLength(2);

      // Hover T2 only -> pauses BOTH T1 (only 300ms left) and T2; even new T3 stays paused while hovered
      fireEvent.pointerEnter(cards()[0]!, { pointerType: "mouse" });
      act(() => {
        vi.advanceTimersByTime(2000);
        toast.warning("消息 T3", { durationMs: 1000 });
        vi.advanceTimersByTime(1500);
      });
      expect(cards()).toHaveLength(3);

      // Mouse leave viewport resets ALL active toasts to full 1000ms
      fireEvent.pointerLeave(viewport, { pointerType: "mouse" });
      act(() => {
        vi.advanceTimersByTime(900);
      });
      expect(cards()).toHaveLength(3);

      // Touch start pauses all and touchEnd resets ALL active toasts to full 1000ms again
      fireEvent.touchStart(viewport);
      act(() => {
        vi.advanceTimersByTime(1500);
      });
      expect(cards()).toHaveLength(3);

      fireEvent.touchEnd(viewport);
      act(() => {
        vi.advanceTimersByTime(900);
      });
      expect(cards()).toHaveLength(3);

      act(() => {
        vi.advanceTimersByTime(150);
      });
      vi.useRealTimers();
      await waitFor(() => {
        expect(cards()).toHaveLength(0);
      });
    } finally {
      vi.useRealTimers();
    }
  });

  it("DynamicWordSlot updates text cleanly and swaps immediately under Motion: Off", () => {
    const { rerender } = render(
      <MotionProvider defaultMode="off">
        <DynamicWordSlot text="Design System" />
      </MotionProvider>,
    );
    expect(screen.getByText("Design System")).toBeInTheDocument();

    rerender(
      <MotionProvider defaultMode="off">
        <DynamicWordSlot text="精密设计语言" />
      </MotionProvider>,
    );
    expect(screen.getByText("精密设计语言")).toBeInTheDocument();
    expect(screen.queryByText("Design System")).not.toBeInTheDocument();
  });

  it("ElasticCursor mounts on fine pointers, degrades on Motion: Off, and cleans magnetic targets", () => {
    const { rerender, unmount } = render(
      <MotionProvider mode="on">
        <div>
          <ElasticCursor />
          <button type="button" data-magnetic="true" data-testid="mag-btn">
            磁吸按钮
          </button>
        </div>
      </MotionProvider>,
    );

    const jelly = document.querySelector('[data-slot="elastic-cursor"]');
    const dot = document.querySelector('[data-slot="elastic-cursor-dot"]');
    expect(jelly).toBeInTheDocument();
    expect(dot).toBeInTheDocument();

    const magBtn = screen.getByTestId("mag-btn");
    magBtn.getBoundingClientRect = () =>
      ({
        left: 100,
        top: 100,
        right: 220,
        bottom: 140,
        width: 120,
        height: 40,
        x: 100,
        y: 100,
        toJSON: () => ({}),
      }) as DOMRect;

    fireEvent.mouseMove(window, { clientX: 165, clientY: 125 });
    fireEvent.pointerOver(magBtn, { bubbles: true });
    expect(magBtn.style.willChange).toBe("translate");

    // Switching Motion: Off hides cursor and cleans target styles
    rerender(
      <MotionProvider mode="off">
        <div>
          <ElasticCursor />
          <button type="button" data-magnetic="true" data-testid="mag-btn">
            磁吸按钮
          </button>
        </div>
      </MotionProvider>,
    );

    expect(
      document.querySelector('[data-slot="elastic-cursor"]'),
    ).not.toBeInTheDocument();
    expect(magBtn.style.translate).toBe("");
    expect(magBtn.style.willChange).toBe("");

    unmount();
  });

  it("OverlayScrollbar mounts floating track/thumb, manages html class, and cleans up", () => {
    document.documentElement.classList.remove("lm-overlay-scroll");

    const { rerender, unmount } = render(<OverlayScrollbar />);

    const track = document.querySelector('[data-slot="overlay-scrollbar"]');
    const thumb = document.querySelector('[data-slot="overlay-scrollbar-thumb"]');
    expect(track).toBeInTheDocument();
    expect(thumb).toBeInTheDocument();
    expect(document.documentElement).toHaveClass("lm-overlay-scroll");

    rerender(<OverlayScrollbar enabled={false} />);
    expect(
      document.querySelector('[data-slot="overlay-scrollbar"]'),
    ).not.toBeInTheDocument();
    expect(document.documentElement).not.toHaveClass("lm-overlay-scroll");

    rerender(<OverlayScrollbar enabled />);
    expect(
      document.querySelector('[data-slot="overlay-scrollbar"]'),
    ).toBeInTheDocument();
    expect(document.documentElement).toHaveClass("lm-overlay-scroll");

    unmount();
    expect(document.documentElement).not.toHaveClass("lm-overlay-scroll");
  });

  it("useDeferredValidation supports blur/submit mode and live debounced pause mode", () => {
    vi.useFakeTimers();
    try {
      function ValidationHarness({ initialMode }: { initialMode: ValidationMode }) {
        const [mode, setMode] = React.useState<ValidationMode>(initialMode);
        const [value, setValue] = React.useState("");
        const [submitCount, setSubmitCount] = React.useState(0);
        const valid = value.includes("@");
        const state = useDeferredValidation({
          value,
          valid,
          mode,
          debounceMs: 500,
          submitCount,
        });

        return (
          <div>
            <input
              aria-label="邮箱验证测试"
              aria-invalid={state.showError || undefined}
              value={value}
              onFocus={state.onFocus}
              onBlur={state.onBlur}
              onChange={(e) => {
                setValue(e.target.value);
                state.onValueChange();
              }}
            />
            <span data-testid="state-flags">
              {`${state.showError}|${state.showSuccess}|${state.isTyping}`}
            </span>
            <button type="button" onClick={() => setSubmitCount((c) => c + 1)}>
              提交
            </button>
            <button type="button" onClick={() => setMode("live")}>
              切实时
            </button>
            <button type="button" onClick={() => setMode("blur")}>
              切失焦
            </button>
            <button
              type="button"
              onClick={() => {
                setValue("");
                setSubmitCount(0);
                state.reset();
              }}
            >
              重置
            </button>
          </div>
        );
      }

      render(<ValidationHarness initialMode="blur" />);
      const input = screen.getByRole("textbox", { name: "邮箱验证测试" });
      const flags = screen.getByTestId("state-flags");

      // Mode="blur": typing invalid text and waiting past debounce must NOT show error while focused
      fireEvent.focus(input);
      fireEvent.change(input, { target: { value: "bad" } });
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(flags).toHaveTextContent("false|false|true");
      expect(input).not.toHaveAttribute("aria-invalid", "true");

      // Blur validates immediately
      fireEvent.blur(input);
      expect(flags).toHaveTextContent("true|false|false");
      expect(input).toHaveAttribute("aria-invalid", "true");

      // Resuming typing clears error until next blur/valid reward
      fireEvent.change(input, { target: { value: "bad2" } });
      expect(flags).toHaveTextContent("false|false|true");
      fireEvent.change(input, { target: { value: "ok@a.dev" } });
      expect(flags).toHaveTextContent("false|true|true");

      // Reset empty and submit validates untouched required field immediately
      fireEvent.click(screen.getByRole("button", { name: "重置" }));
      expect(flags).toHaveTextContent("false|false|false");
      fireEvent.click(screen.getByRole("button", { name: "提交" }));
      expect(flags).toHaveTextContent("true|false|false");

      // Switch to mode="live": suppresses error while typing, validates after pause
      fireEvent.click(screen.getByRole("button", { name: "重置" }));
      fireEvent.click(screen.getByRole("button", { name: "切实时" }));
      fireEvent.focus(input);
      fireEvent.change(input, { target: { value: "nope" } });
      act(() => {
        vi.advanceTimersByTime(400);
      });
      expect(flags).toHaveTextContent("false|false|true");

      act(() => {
        vi.advanceTimersByTime(150);
      });
      expect(flags).toHaveTextContent("true|false|false");

      // Typing again hides error; blurring validates immediately without waiting
      fireEvent.change(input, { target: { value: "still" } });
      expect(flags).toHaveTextContent("false|false|true");
      fireEvent.blur(input);
      expect(flags).toHaveTextContent("true|false|false");
    } finally {
      vi.useRealTimers();
    }
  });

  it("OtpInput and PhoneInput track composite group focus/blur without false blurs", async () => {
    const user = userEvent.setup();
    const otpFocus = vi.fn();
    const otpBlur = vi.fn();
    const phoneFocus = vi.fn();
    const phoneBlur = vi.fn();

    render(
      <div>
        <OtpInput
          length={4}
          value=""
          onChange={() => {}}
          onFocus={otpFocus}
          onBlur={otpBlur}
          ariaLabel="验证码"
        />
        <PhoneInput
          value="8613800138"
          onChange={() => {}}
          onFocus={phoneFocus}
          onBlur={phoneBlur}
        />
        <button type="button">外部焦点</button>
      </div>,
    );

    const slot1 = screen.getByRole("textbox", { name: "验证码 第 1 位" });
    const slot2 = screen.getByRole("textbox", { name: "验证码 第 2 位" });
    await user.click(slot1);
    expect(otpFocus).toHaveBeenCalledTimes(1);
    await user.click(slot2);
    expect(otpBlur).toHaveBeenCalledTimes(0);

    const phoneInput = screen.getByRole("textbox", { name: "国际区号与手机号" });
    await user.click(phoneInput);
    expect(otpBlur).toHaveBeenCalledTimes(1);
    expect(phoneFocus).toHaveBeenCalledTimes(1);

    // Opening country picker keeps composite focus inside PhoneInput
    await user.click(screen.getByRole("button", { name: "选择国家或地区区号" }));
    expect(phoneBlur).toHaveBeenCalledTimes(0);

    // Clicking outside closes picker and triggers composite blur
    await user.click(screen.getByRole("button", { name: "外部焦点" }));
    await waitFor(() => {
      expect(phoneBlur).toHaveBeenCalledTimes(1);
    });
  });
});
