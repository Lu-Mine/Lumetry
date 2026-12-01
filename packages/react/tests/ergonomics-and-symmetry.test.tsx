import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  Button,
  CardContent,
  DirectoryNav,
  ElasticCursor,
  Field,
  FieldLabel,
  MotionProvider,
  OtpInput,
  OverlayScrollbar,
  PasswordChecklist,
  RadialMenu,
  SlidingNumber,
  TableOfContents,
  Tabs,
  TabsList,
  TabsTrigger,
  Textarea,
  ThemeToggle,
  ToastProvider,
  applyMotionMode,
  clearToasts,
  cn,
  createToastStore,
  toast,
  useEffectiveReducedMotion,
  useMotionPreference,
} from "../src/index";

afterEach(() => {
  clearToasts();
  delete document.documentElement.dataset.motion;
  document.documentElement.classList.remove("dark");
  delete document.documentElement.dataset.theme;
});

describe("Ergonomics, symmetry & standalone regression checks", () => {
  it("cn() deduplicates Lumetry rounded-pill and shadow utilities cleanly", () => {
    expect(cn("rounded-pill", "rounded-md")).toBe("rounded-md");
    expect(cn("shadow-lm-sm", "shadow-none")).toBe("shadow-none");
    expect(cn("shadow-[var(--lm-shadow-sm)]", "shadow-none")).toBe("shadow-none");
  });

  it("useEffectiveReducedMotion honors html[data-motion='off'] even without MotionProvider", () => {
    function Probe() {
      const reduced = useEffectiveReducedMotion();
      return <span data-testid="reduced">{String(reduced)}</span>;
    }

    render(<Probe />);
    expect(screen.getByTestId("reduced")).toHaveTextContent("false");

    act(() => {
      applyMotionMode("off");
    });
    expect(screen.getByTestId("reduced")).toHaveTextContent("true");

    act(() => {
      applyMotionMode("on");
    });
    expect(screen.getByTestId("reduced")).toHaveTextContent("false");
  });

  it("ThemeToggle updates Sun/Moon icon data-dark state directly in controlled mode", () => {
    const { rerender } = render(
      <ThemeToggle theme="light" onThemeChange={() => {}} />,
    );
    const iconsLight = document.querySelectorAll(
      '[data-slot="theme-toggle-icon"]',
    );
    expect(iconsLight).toHaveLength(2);
    expect(iconsLight[0]).toHaveAttribute("data-dark", "false");

    rerender(<ThemeToggle theme="dark" onThemeChange={() => {}} />);
    const iconsDark = document.querySelectorAll(
      '[data-slot="theme-toggle-icon"]',
    );
    expect(iconsDark[0]).toHaveAttribute("data-dark", "true");
  });

  it("SlidingNumber preserves decimals out of the box when decimalPlaces is omitted", () => {
    applyMotionMode("off");
    render(<SlidingNumber number={3.14} />);
    const root = document.querySelector('[data-slot="sliding-number"]');
    expect(root).toHaveAttribute("aria-label", "3.14");
    expect(screen.getByText("3.14")).toBeInTheDocument();
  });

  it("OtpInput supports uncontrolled defaultValue and hidden form input", async () => {
    const user = userEvent.setup();
    render(<OtpInput length={4} defaultValue="12" name="otp" ariaLabel="验证码" />);

    const hidden = document.querySelector(
      'input[type="hidden"][name="otp"]',
    ) as HTMLInputElement;
    expect(hidden).toBeInTheDocument();
    expect(hidden.value).toBe("12");

    const slot4 = screen.getByRole("textbox", { name: "验证码 第 4 位" });
    await user.click(slot4);
    await user.keyboard("34");
    expect(hidden.value).toBe("1234");
  });

  it("Textarea integrates with Field label association and invalid state", () => {
    render(
      <Field>
        <FieldLabel>项目备注</FieldLabel>
        <Textarea invalid placeholder="输入说明" />
      </Field>,
    );

    const textarea = screen.getByLabelText("项目备注");
    expect(textarea.tagName).toBe("TEXTAREA");
    expect(textarea).toHaveAttribute("aria-invalid", "true");
  });

  it("ToastProvider mounts standalone without children and respects Infinity duration", () => {
    vi.useFakeTimers();
    try {
      applyMotionMode("off");
      render(<ToastProvider />);
      act(() => {
        toast.info("常驻通知", { durationMs: Infinity });
      });
      expect(screen.getByText("常驻通知")).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(60_000);
      });
      expect(screen.getByText("常驻通知")).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("PasswordChecklist defaults value to empty string and renders screen-reader status", () => {
    render(<PasswordChecklist />);
    expect(screen.getAllByText(/待输入/).length).toBeGreaterThan(0);
  });

  it("CardContent includes first:pt-6 and Button uses cursor-pointer", () => {
    render(
      <div>
        <CardContent data-testid="cc">Body</CardContent>
        <Button>保存</Button>
      </div>,
    );
    expect(screen.getByTestId("cc").className).toContain("first:pt-6");
    expect(screen.getByRole("button", { name: "保存" }).className).toContain(
      "cursor-pointer",
    );
  });

  it("ElasticCursor applies xLumi optical invert filter and releases disconnected targets", () => {
    applyMotionMode("on");
    const { rerender, unmount } = render(
      <div>
        <ElasticCursor />
        <button type="button" data-magnetic="true" data-testid="temp-btn">
          目标
        </button>
      </div>,
    );

    const jelly = document.querySelector(
      '[data-slot="elastic-cursor"]',
    ) as HTMLDivElement;
    expect(jelly).toBeInTheDocument();
    expect(jelly.style.backdropFilter).toContain("invert(100%)");
    expect(jelly.style.backdropFilter).toContain("sepia(24%)");
    expect(jelly.style.backdropFilter).toContain("saturate(145%)");

    const btn = screen.getByTestId("temp-btn");
    fireEvent.mouseMove(window, { clientX: 50, clientY: 50 });
    fireEvent.pointerOver(btn, { bubbles: true });
    expect(btn.style.willChange).toBe("translate");

    // Unmount magnetic target while hovered
    rerender(
      <div>
        <ElasticCursor />
      </div>,
    );
    expect(screen.queryByTestId("temp-btn")).not.toBeInTheDocument();
    unmount();
  });

  it("ElasticCursor stays aligned along the travel axis during rapid reversals without swinging sideways", () => {
    applyMotionMode("on");
    let nextRafId = 1;
    const rafCallbacks = new Map<number, FrameRequestCallback>();
    const rafSpy = vi
      .spyOn(window, "requestAnimationFrame")
      .mockImplementation((cb: FrameRequestCallback) => {
        const id = nextRafId++;
        rafCallbacks.set(id, cb);
        return id;
      });
    const cafSpy = vi
      .spyOn(window, "cancelAnimationFrame")
      .mockImplementation((id: number) => {
        rafCallbacks.delete(id);
      });

    const flushFrame = (ts: number) => {
      const pending = Array.from(rafCallbacks.entries());
      rafCallbacks.clear();
      for (const [, cb] of pending) {
        cb(ts);
      }
    };

    try {
      const { unmount } = render(<ElasticCursor />);
      const jelly = document.querySelector(
        '[data-slot="elastic-cursor"]',
      ) as HTMLDivElement;

      let now = 1000;
      const step = (clientX: number, clientY: number) => {
        fireEvent.mouseMove(window, { clientX, clientY });
        now += 1000 / 60;
        flushFrame(now);
        const match = jelly.style.transform.match(/rotate\(([-\d.]+)deg\)/);
        return match ? parseFloat(match[1]!) : 0;
      };

      // First move anchors initial position, then sweep rapidly right
      step(0, 100);
      for (let i = 1; i <= 8; i++) {
        step(i * 40, 100);
      }

      // Immediately reverse left — 180°-symmetric pill must stay horizontal
      // (axis angle ~0° mod 180°, never swinging through ±90°)
      const reversalAngles: number[] = [];
      for (let i = 7; i >= 0; i--) {
        const deg = step(i * 40, 100);
        const axis = ((((deg % 180) + 180) % 180) + 90) % 180 - 90;
        reversalAngles.push(Math.abs(axis));
      }

      expect(Math.max(...reversalAngles)).toBeLessThan(1);
      unmount();
    } finally {
      rafSpy.mockRestore();
      cafSpy.mockRestore();
    }
  });

  it("RadialMenu portals to document.body and clamps near viewport edges", () => {
    applyMotionMode("off");
    const { container } = render(
      <div style={{ transform: "translateX(20px)" }}>
        <RadialMenu
          open
          position={{ x: 0, y: 0 }}
          radius={90}
          itemSize={44}
          items={[
            { id: "a", label: "复制", icon: <span>A</span> },
            { id: "b", label: "分享", icon: <span>B</span> },
          ]}
        />
      </div>,
    );

    const menu = document.querySelector(
      '[data-slot="radial-menu"]',
    ) as HTMLElement;
    expect(menu).toBeInTheDocument();
    // Portaled outside the transformed container
    expect(container.contains(menu)).toBe(false);
    // Clamped away from 0px edge (radius 90 + half 22 + padding 12 = 124)
    expect(parseFloat(menu.style.left)).toBeGreaterThanOrEqual(100);
    expect(parseFloat(menu.style.top)).toBeGreaterThanOrEqual(100);
  });

  it("DirectoryNav renders grouped icons, collapses symmetrically, and invokes onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <DirectoryNav
        scrollSpy={false}
        scrollOnSelect={false}
        onSelect={onSelect}
        items={[
          {
            id: "basics",
            label: "基础控件",
            icon: <span data-testid="cat-icon">B</span>,
            children: [
              {
                id: "button",
                label: "按钮",
                icon: <span data-testid="btn-icon">I</span>,
              },
              { id: "badge", label: "徽章" },
            ],
          },
        ]}
      />,
    );

    expect(screen.getByTestId("cat-icon")).toBeInTheDocument();
    expect(screen.getByTestId("btn-icon")).toBeInTheDocument();

    const itemLink = screen.getByRole("link", { name: "按钮" });
    await user.click(itemLink);
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "button", label: "按钮" }),
    );
    expect(itemLink).toHaveAttribute("aria-current", "location");

    const groupToggle = screen.getByRole("button", { name: /基础控件/ });
    expect(groupToggle).toHaveAttribute("aria-expanded", "true");
    await user.click(groupToggle);
    expect(groupToggle).toHaveAttribute("aria-expanded", "false");
    await user.click(groupToggle);
    expect(groupToggle).toHaveAttribute("aria-expanded", "true");
  });

  it("TableOfContents extracts nested H2/H3 headings from containerRef and supports collapse", async () => {
    const user = userEvent.setup();

    function ArticleWithToc() {
      const articleRef = React.useRef<HTMLDivElement>(null);
      return (
        <div>
          <article ref={articleRef}>
            <h2 id="sec-1">设计原则</h2>
            <h3 id="sec-1-1">对比度</h3>
            <h2 id="sec-2">动效节奏</h2>
          </article>
          <TableOfContents containerRef={articleRef} title="正文目录" />
        </div>
      );
    }

    render(<ArticleWithToc />);

    expect(
      await screen.findByRole("link", { name: "设计原则" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "对比度" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "动效节奏" })).toBeInTheDocument();

    const headerBtn = screen.getByRole("button", { name: /正文目录/ });
    expect(headerBtn).toHaveAttribute("aria-expanded", "true");
    await user.click(headerBtn);
    expect(headerBtn).toHaveAttribute("aria-expanded", "false");
  });

  it("OverlayScrollbar with containerRef scopes lm-overlay-scroll to the container without touching html", () => {
    function ScopedScroll() {
      const boxRef = React.useRef<HTMLDivElement>(null);
      return (
        <div className="relative">
          <div ref={boxRef} data-testid="scroll-box" className="h-40 overflow-y-auto">
            <div style={{ height: 600 }}>Content</div>
          </div>
          <OverlayScrollbar containerRef={boxRef} />
        </div>
      );
    }

    const { unmount } = render(<ScopedScroll />);
    const box = screen.getByTestId("scroll-box");
    const track = document.querySelector(
      '[data-slot="overlay-scrollbar"][data-scoped="true"]',
    );

    expect(track).toBeInTheDocument();
    expect(box.classList.contains("lm-overlay-scroll")).toBe(true);
    expect(document.documentElement.classList.contains("lm-overlay-scroll")).toBe(
      false,
    );

    unmount();
    expect(box.classList.contains("lm-overlay-scroll")).toBe(false);
  });

  it("ToastProvider with createToastStore and containerRef stays isolated from global toast", () => {
    applyMotionMode("off");
    const isolatedStore = createToastStore();

    function DualToasts() {
      const stageRef = React.useRef<HTMLDivElement>(null);
      return (
        <>
          <ToastProvider position="bottom-center" />
          <div ref={stageRef} data-testid="toast-stage" className="relative">
            <ToastProvider
              store={isolatedStore}
              containerRef={stageRef}
              position="top-right"
            />
          </div>
        </>
      );
    }

    render(<DualToasts />);
    act(() => {
      isolatedStore.success("仅局部预览可见");
    });

    const stage = screen.getByTestId("toast-stage");
    expect(stage).toHaveTextContent("仅局部预览可见");
    expect(
      stage.querySelector('[data-slot="toast-viewport"][data-scoped="true"]'),
    ).toHaveAttribute("data-position", "top-right");

    // Global viewport remains empty and at bottom-center
    const globalViewport = document.querySelector(
      '[data-slot="toast-viewport"][data-scoped="false"]',
    );
    expect(globalViewport).toHaveAttribute("data-position", "bottom-center");
    expect(globalViewport).not.toHaveTextContent("仅局部预览可见");

    isolatedStore.clear();
  });

  it("MotionProvider scoped mode isolates data-motion from documentElement", () => {
    function Probe() {
      const { mode, effectiveReduced } = useMotionPreference();
      return (
        <span data-testid="scoped-probe">
          {mode}:{String(effectiveReduced)}
        </span>
      );
    }

    render(
      <MotionProvider scoped mode="off">
        <Probe />
      </MotionProvider>,
    );

    expect(screen.getByTestId("scoped-probe")).toHaveTextContent("off:true");
    expect(document.documentElement.dataset.motion).toBeUndefined();
    expect(
      document.querySelector('[data-slot="motion-scope"]'),
    ).toHaveAttribute("data-motion", "off");
  });

  it("SlidingNumber supports numeric padStart width and aligned sign/decimal slots", () => {
    applyMotionMode("off");
    const { rerender } = render(<SlidingNumber number={7} padStart={4} />);
    expect(
      document.querySelector('[data-slot="sliding-number"]'),
    ).toHaveAttribute("aria-label", "0007");

    rerender(<SlidingNumber number={-3.5} padStart={3} />);
    const root = document.querySelector('[data-slot="sliding-number"]')!;
    expect(root).toHaveAttribute("aria-label", "-003.5");
    expect(root.className).toContain("items-center");
    expect(
      document.querySelector('[data-slot="sliding-number-sign"]')?.className,
    ).toContain("h-[1em]");
    expect(
      document.querySelector('[data-slot="sliding-number-decimal"]')?.className,
    ).toContain("h-[1em]");
  });

  it("TabsList uses overflow-hidden to prevent horizontal scrollbar flash on indicator overshoot", () => {
    render(
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">选项一</TabsTrigger>
          <TabsTrigger value="b">选项二</TabsTrigger>
        </TabsList>
      </Tabs>,
    );

    const list = document.querySelector('[data-slot="tabs-list"]')!;
    expect(list.className).toContain("overflow-hidden");
    expect(list.className).not.toContain("overflow-x-auto");
  });

  it("Toast renders expand/collapse toggle outside individual toast cards and enables scrolling when expanded", async () => {
    const user = userEvent.setup();
    applyMotionMode("off");
    const store = createToastStore();

    render(<ToastProvider store={store} maxToasts={3} position="bottom-right" />);
    act(() => {
      store.info("通知 1");
      store.info("通知 2");
      store.info("通知 3");
      store.info("通知 4");
      store.info("通知 5");
    });

    const controls = document.querySelector('[data-slot="toast-stack-controls"]');
    const expandBtn = document.querySelector('[data-slot="toast-stack-expand"]');
    const scrollArea = document.querySelector('[data-slot="toast-scroll-area"]');

    expect(controls).toBeInTheDocument();
    expect(expandBtn).toBeInTheDocument();
    // Toggle is inside outer controls bar, NOT inside any individual toast card
    expect(expandBtn?.closest('[data-slot="toast"]')).toBeNull();
    expect(scrollArea).toHaveAttribute("data-scrollable", "false");

    await user.click(expandBtn!);
    expect(scrollArea).toHaveAttribute("data-scrollable", "true");
    expect(scrollArea?.className).toContain("overflow-y-auto");
    expect(
      document.querySelector('[data-slot="toast-stack-collapse"]'),
    ).toBeInTheDocument();

    store.clear();
  });
});
