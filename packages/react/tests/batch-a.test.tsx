import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "../src/components/button";
import { Badge } from "../src/components/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../src/components/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../src/components/tabs";
import { CollapsibleCard } from "../src/components/collapsible-card";
import {
  MotionProvider,
  useMotionPreference,
} from "../src/components/motion-provider";
import { ThemeToggle } from "../src/components/theme-toggle";
import { SlidingNumber } from "../src/components/sliding-number";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../src/components/dialog";

describe("Batch A primitives", () => {
  it("Button fires click and respects disabled state", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <div>
        <Button onClick={onClick}>提交</Button>
        <Button disabled onClick={onClick}>
          禁用
        </Button>
      </div>,
    );

    await user.click(screen.getByRole("button", { name: "提交" }));
    expect(onClick).toHaveBeenCalledTimes(1);

    const disabledBtn = screen.getByRole("button", { name: "禁用" });
    expect(disabledBtn).toBeDisabled();
    await user.click(disabledBtn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("Badge supports variants and render prop", () => {
    render(
      <div>
        <Badge variant="success">Ready</Badge>
        <Badge variant="soft" render={<a href="#tokens" />}>
          LinkBadge
        </Badge>
      </div>,
    );

    expect(screen.getByText("Ready")).toHaveAttribute("data-variant", "success");
    const link = screen.getByRole("link", { name: "LinkBadge" });
    expect(link).toHaveAttribute("href", "#tokens");
  });

  it("Card renders structural slots", () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>标题</CardTitle>
          <CardDescription>副标题说明</CardDescription>
        </CardHeader>
        <CardContent>主体内容</CardContent>
        <CardFooter>页脚操作</CardFooter>
      </Card>,
    );

    expect(screen.getByText("标题")).toBeInTheDocument();
    expect(screen.getByText("副标题说明")).toBeInTheDocument();
    expect(screen.getByText("主体内容")).toBeInTheDocument();
    expect(screen.getByText("页脚操作")).toBeInTheDocument();
  });

  it("Tabs switches panels, renders sliding indicator, and tracks activation direction", async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">Tab A</TabsTrigger>
          <TabsTrigger value="b">Tab B</TabsTrigger>
        </TabsList>
        <TabsContent value="a">Panel A</TabsContent>
        <TabsContent value="b">Panel B</TabsContent>
      </Tabs>,
    );

    const root = document.querySelector('[data-slot="tabs"]');
    expect(root).toHaveAttribute("data-orientation", "horizontal");
    expect(
      document.querySelector('[data-slot="tabs-indicator"]'),
    ).toBeInTheDocument();

    const tabA = screen.getByRole("tab", { name: "Tab A" });
    const tabB = screen.getByRole("tab", { name: "Tab B" });
    tabA.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        right: 80,
        bottom: 32,
        width: 80,
        height: 32,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;
    tabB.getBoundingClientRect = () =>
      ({
        left: 88,
        top: 0,
        right: 168,
        bottom: 32,
        width: 80,
        height: 32,
        x: 88,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;

    expect(tabA).toHaveAttribute("data-active");
    expect(screen.getByText("Panel A")).toBeVisible();

    await user.click(tabB);
    expect(tabB).toHaveAttribute("data-active");
    const panelB = screen.getByText("Panel B");
    expect(panelB).toBeVisible();
    expect(panelB).toHaveAttribute("data-activation-direction", "right");
    expect(panelB.className).toContain("data-[ending-style]:opacity-0");
    expect(panelB.className).not.toContain("data-[ending-style]:hidden");

    await user.click(tabA);
    expect(screen.getByText("Panel A")).toHaveAttribute(
      "data-activation-direction",
      "left",
    );
    expect(
      document.querySelectorAll(
        '[role="tabpanel"]:not([hidden]):not([data-ending-style])',
      ),
    ).toHaveLength(1);
    await waitFor(() => {
      expect(
        document.querySelectorAll('[role="tabpanel"]:not([hidden])'),
      ).toHaveLength(1);
    });
  });

  it("Tabs segmented default variant supports press-and-drag scrubbing across tabs", async () => {
    const onValueChange = vi.fn();
    render(
      <Tabs defaultValue="a" onValueChange={onValueChange}>
        <TabsList>
          <TabsTrigger value="a">Tab A</TabsTrigger>
          <TabsTrigger value="b">Tab B</TabsTrigger>
          <TabsTrigger value="c">Tab C</TabsTrigger>
        </TabsList>
        <TabsContent value="a">Panel A</TabsContent>
        <TabsContent value="b">Panel B</TabsContent>
        <TabsContent value="c">Panel C</TabsContent>
      </Tabs>,
    );

    const list = document.querySelector<HTMLElement>('[data-slot="tabs-list"]')!;
    const tabA = screen.getByRole("tab", { name: "Tab A" });
    const tabB = screen.getByRole("tab", { name: "Tab B" });
    const tabC = screen.getByRole("tab", { name: "Tab C" });

    const mockRect = (
      el: HTMLElement,
      left: number,
      top: number,
      width: number,
      height: number,
    ) => {
      el.getBoundingClientRect = () =>
        ({
          left,
          top,
          right: left + width,
          bottom: top + height,
          width,
          height,
          x: left,
          y: top,
          toJSON: () => ({}),
        }) as DOMRect;
    };

    mockRect(list, 0, 0, 268, 40);
    mockRect(tabA, 4, 4, 60, 32);
    mockRect(tabB, 64, 4, 120, 32);
    mockRect(tabC, 184, 4, 80, 32);

    expect(list).toHaveAttribute("data-draggable", "true");

    const dispatchPointer = (
      target: Document | Node | Element | Window,
      type: string,
      init: { clientX: number; clientY: number; pointerId?: number; button?: number },
    ) => {
      const ev = new MouseEvent(type, {
        bubbles: true,
        cancelable: true,
        button: init.button ?? 0,
        clientX: init.clientX,
        clientY: init.clientY,
      });
      Object.defineProperty(ev, "pointerId", { value: init.pointerId ?? 1 });
      Object.defineProperty(ev, "pointerType", { value: "mouse" });
      fireEvent(target, ev);
    };

    // Start grabbing middle of Tab A (left=4, width=60 -> center=34)
    dispatchPointer(tabA, "pointerdown", { clientX: 34, clientY: 20 });

    // Micro movement within threshold does not enter drag mode
    dispatchPointer(window, "pointermove", { clientX: 36, clientY: 20 });
    expect(list).not.toHaveAttribute("data-dragging");

    // Drag halfway between Tab A (anchor=34) and Tab B (anchor=124): x=79 -> t=0.5
    dispatchPointer(window, "pointermove", { clientX: 79, clientY: 20 });
    expect(list).toHaveAttribute("data-dragging", "true");
    expect(tabB).toHaveAttribute("data-drag-target", "true");
    expect(parseFloat(list.style.getPropertyValue("--tabs-drag-width"))).toBeCloseTo(
      90,
      1,
    );
    expect(onValueChange).not.toHaveBeenCalled();

    // Drag over Tab C (center=224) and release
    dispatchPointer(window, "pointermove", { clientX: 224, clientY: 20 });
    expect(tabB).not.toHaveAttribute("data-drag-target");
    expect(tabC).toHaveAttribute("data-drag-target", "true");

    dispatchPointer(window, "pointerup", { clientX: 224, clientY: 20 });
    expect(tabC).toHaveAttribute("data-active");
    expect(screen.getByText("Panel C")).toBeVisible();
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange.mock.calls[0]?.[0]).toBe("c");
    expect(list).not.toHaveAttribute("data-dragging");
    expect(tabC).not.toHaveAttribute("data-drag-target");
    expect(list.style.getPropertyValue("--tabs-drag-left")).toBe("");

    // A trailing synthetic click on Tab A immediately after drag release is suppressed
    fireEvent.click(tabA);
    expect(tabC).toHaveAttribute("data-active");
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it("Tabs drag respects pointercancel, disabled tabs, line variant default, and vertical orientation", () => {
    const onHorizontalChange = vi.fn();
    const { unmount } = render(
      <Tabs defaultValue="a" onValueChange={onHorizontalChange}>
        <TabsList>
          <TabsTrigger value="a">Tab A</TabsTrigger>
          <TabsTrigger value="b" disabled>
            Tab B
          </TabsTrigger>
          <TabsTrigger value="c">Tab C</TabsTrigger>
        </TabsList>
      </Tabs>,
    );

    const list = document.querySelector<HTMLElement>('[data-slot="tabs-list"]')!;
    const tabA = screen.getByRole("tab", { name: "Tab A" });
    const tabC = screen.getByRole("tab", { name: "Tab C" });

    const mockRect = (
      el: HTMLElement,
      left: number,
      top: number,
      width: number,
      height: number,
    ) => {
      el.getBoundingClientRect = () =>
        ({
          left,
          top,
          right: left + width,
          bottom: top + height,
          width,
          height,
          x: left,
          y: top,
          toJSON: () => ({}),
        }) as DOMRect;
    };

    mockRect(list, 0, 0, 248, 40);
    mockRect(tabA, 4, 4, 80, 32);
    mockRect(tabC, 164, 4, 80, 32);

    const dispatchPointer = (
      target: Document | Node | Element | Window,
      type: string,
      clientX: number,
      clientY: number,
    ) => {
      const ev = new MouseEvent(type, {
        bubbles: true,
        cancelable: true,
        button: 0,
        clientX,
        clientY,
      });
      Object.defineProperty(ev, "pointerId", { value: 2 });
      Object.defineProperty(ev, "pointerType", { value: "mouse" });
      fireEvent(target, ev);
    };

    // pointercancel aborts drag cleanly without switching
    dispatchPointer(tabA, "pointerdown", 44, 20);
    dispatchPointer(window, "pointermove", 204, 20);
    expect(list).toHaveAttribute("data-dragging", "true");
    expect(tabC).toHaveAttribute("data-drag-target", "true");
    dispatchPointer(window, "pointercancel", 204, 20);
    expect(list).not.toHaveAttribute("data-dragging");
    expect(tabA).toHaveAttribute("data-active");
    expect(onHorizontalChange).not.toHaveBeenCalled();

    unmount();

    // Line variant has drag disabled by default
    render(
      <Tabs defaultValue="a">
        <TabsList variant="line">
          <TabsTrigger value="a">Line A</TabsTrigger>
          <TabsTrigger value="b">Line B</TabsTrigger>
        </TabsList>
      </Tabs>,
    );
    expect(
      document.querySelector('[data-slot="tabs-list"]'),
    ).not.toHaveAttribute("data-draggable");
    cleanupVertical();

    function cleanupVertical() {
      const onVerticalChange = vi.fn();
      render(
        <Tabs
          defaultValue="top"
          orientation="vertical"
          onValueChange={onVerticalChange}
        >
          <TabsList>
            <TabsTrigger value="top">Top</TabsTrigger>
            <TabsTrigger value="bottom">Bottom</TabsTrigger>
          </TabsList>
        </Tabs>,
      );

      const lists = document.querySelectorAll<HTMLElement>(
        '[data-slot="tabs-list"]',
      );
      const vList = lists[lists.length - 1]!;
      const topTab = screen.getByRole("tab", { name: "Top" });
      const bottomTab = screen.getByRole("tab", { name: "Bottom" });

      mockRect(vList, 0, 0, 120, 88);
      mockRect(topTab, 4, 4, 112, 40);
      mockRect(bottomTab, 4, 44, 112, 40);

      dispatchPointer(topTab, "pointerdown", 60, 24);
      dispatchPointer(window, "pointermove", 60, 64);
      expect(vList).toHaveAttribute("data-dragging", "true");
      expect(bottomTab).toHaveAttribute("data-drag-target", "true");
      dispatchPointer(window, "pointerup", 60, 64);
      expect(bottomTab).toHaveAttribute("data-active");
      expect(onVerticalChange).toHaveBeenCalledTimes(1);
    }
  });

  it("CollapsibleCard expands and collapses on trigger click", async () => {
    const user = userEvent.setup();
    render(
      <CollapsibleCard title="折叠卡片" defaultOpen={false}>
        隐藏正文
      </CollapsibleCard>,
    );

    const trigger = screen.getByRole("button", { name: /折叠卡片/ });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveAttribute("data-panel-open");
    expect(screen.getByText("隐藏正文")).toBeVisible();

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("MotionProvider syncs html[data-motion] and resolves OS reduced-motion overrides", async () => {
    const user = userEvent.setup();
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: true,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));

    function Probe() {
      const { mode, setMode, osReduced, effectiveReduced } =
        useMotionPreference();
      return (
        <div>
          <span data-testid="probe">
            {mode}|{String(osReduced)}|{String(effectiveReduced)}
          </span>
          <button type="button" onClick={() => setMode("on")}>
            ForceOn
          </button>
          <button type="button" onClick={() => setMode("off")}>
            ForceOff
          </button>
        </div>
      );
    }

    try {
      render(
        <MotionProvider>
          <Probe />
        </MotionProvider>,
      );

      expect(screen.getByTestId("probe")).toHaveTextContent(
        "system|true|true",
      );
      expect(document.documentElement.dataset.motion).toBeUndefined();

      await user.click(screen.getByRole("button", { name: "ForceOn" }));
      expect(document.documentElement.dataset.motion).toBe("on");
      expect(screen.getByTestId("probe")).toHaveTextContent("on|true|false");

      await user.click(screen.getByRole("button", { name: "ForceOff" }));
      expect(document.documentElement.dataset.motion).toBe("off");
      expect(screen.getByTestId("probe")).toHaveTextContent("off|true|true");
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it("ThemeToggle works both uncontrolled on DOM and controlled via callback", async () => {
    const user = userEvent.setup();
    delete document.documentElement.dataset.motion;
    delete document.documentElement.dataset.themeTransition;
    const { unmount } = render(<ThemeToggle />);

    const btn = screen.getByRole("button", { name: "切换明暗主题" });
    await user.click(btn);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.documentElement.dataset.themeTransition).toBe("css");

    document.documentElement.dataset.motion = "off";
    delete document.documentElement.dataset.themeTransition;
    await user.click(btn);
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(document.documentElement.dataset.themeTransition).toBeUndefined();
    delete document.documentElement.dataset.motion;
    unmount();

    const onThemeChange = vi.fn();
    render(<ThemeToggle theme="light" onThemeChange={onThemeChange} />);
    await user.click(screen.getByRole("button", { name: "切换明暗主题" }));
    expect(onThemeChange).toHaveBeenCalledWith("dark");
  });

  it("SlidingNumber renders formatted integers, negatives, decimals, and updates cleanly", () => {
    const { rerender } = render(
      <MotionProvider defaultMode="off">
        <SlidingNumber number={7} padStart decimalPlaces={2} />
      </MotionProvider>,
    );

    const root = document.querySelector('[data-slot="sliding-number"]');
    expect(root).toHaveAttribute("aria-label", "07.00");
    expect(screen.getByText("07.00")).toBeInTheDocument();
    expect(
      document.querySelectorAll('[data-slot="sliding-number-display"]'),
    ).toHaveLength(4);

    rerender(
      <MotionProvider defaultMode="off">
        <SlidingNumber number={-42} decimalPlaces={0} />
      </MotionProvider>,
    );
    expect(root).toHaveAttribute("aria-label", "-42");
    expect(screen.getByText("-42")).toBeInTheDocument();
    expect(
      document.querySelectorAll('[data-slot="sliding-number-display"]'),
    ).toHaveLength(2);

    rerender(
      <MotionProvider mode="on">
        <SlidingNumber number={-105} decimalPlaces={0} />
      </MotionProvider>,
    );
    expect(root).toHaveAttribute("aria-label", "-105");
    expect(screen.getByText("-105")).toBeInTheDocument();
    expect(
      document.querySelectorAll('[data-slot="sliding-number-roller"]'),
    ).toHaveLength(3);
  });

  it("Dialog opens via trigger, exposes responsive single-tree popup, and closes on Escape/button", async () => {
    const user = userEvent.setup();
    render(
      <Dialog>
        <DialogTrigger className="inline-flex">打开弹窗</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认操作</DialogTitle>
            <DialogDescription>桌面端弹窗、移动端底部抽屉。</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button">确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>,
    );

    expect(screen.queryByText("确认操作")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "打开弹窗" }));
    const title = screen.getByText("确认操作");
    expect(title).toBeInTheDocument();

    const popup = document.querySelector('[data-slot="dialog-content"]');
    expect(popup).toHaveAttribute("data-responsive", "true");

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByText("确认操作")).not.toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: "打开弹窗" }));
    expect(screen.getByText("确认操作")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "关闭" }));
    await waitFor(() => {
      expect(screen.queryByText("确认操作")).not.toBeInTheDocument();
    });
  });
});
