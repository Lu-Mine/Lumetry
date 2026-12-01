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

    fireEvent.keyDown(document, { key: "Escape" });
    await user.click(screen.getByRole("button", { name: "关闭" }));
    expect(screen.queryByText("确认操作")).not.toBeInTheDocument();
  });
});
