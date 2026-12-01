import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { OtpInput } from "../src/components/otp-input";
import { FloatingDock } from "../src/components/floating-dock";
import { SelectionPopover } from "../src/components/selection-popover";
import {
  RadialMenu,
  RadialMenuArea,
  computeRadialItemPosition,
  resolveRadialSelection,
} from "../src/components/radial-menu";
import { MotionProvider } from "../src/components/motion-provider";

describe("Batch B interaction components", () => {
  it("OtpInput supports variable length, arbitrary slot click editing, arrow nav, and paste", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();

    function ControlledOtp({ length }: { length: number }) {
      const [val, setVal] = React.useState("");
      return (
        <div>
          <OtpInput
            length={length}
            value={val}
            onChange={setVal}
            onComplete={onComplete}
            ariaLabel="动态口令"
          />
          <output data-testid="otp-val">{val}</output>
        </div>
      );
    }

    const { rerender } = render(<ControlledOtp length={4} />);
    const inputs = screen.getAllByRole("textbox");
    expect(inputs).toHaveLength(4);

    // Type digits sequentially from slot 0
    await user.click(inputs[0]!);
    await user.keyboard("4829");
    expect(screen.getByTestId("otp-val")).toHaveTextContent("4829");
    expect(onComplete).toHaveBeenCalledWith("4829");

    // Click slot 1 directly (non-end cell) and replace digit
    await user.click(inputs[1]!);
    await user.keyboard("5");
    expect(screen.getByTestId("otp-val")).toHaveTextContent("4529");

    // ArrowLeft & ArrowRight navigation works across slots
    expect(document.activeElement).toBe(inputs[2]);
    fireEvent.keyDown(inputs[2]!, { key: "ArrowLeft" });
    expect(document.activeElement).toBe(inputs[1]);
    fireEvent.keyDown(inputs[1]!, { key: "ArrowRight" });
    expect(document.activeElement).toBe(inputs[2]);

    // Backspace clears current slot
    fireEvent.keyDown(inputs[2]!, { key: "Backspace" });
    expect(screen.getByTestId("otp-val")).toHaveTextContent("459");

    // Paste 6 digits in 6-digit mode
    rerender(<ControlledOtp length={6} />);
    const sixInputs = screen.getAllByRole("textbox");
    expect(sixInputs).toHaveLength(6);
    fireEvent.paste(sixInputs[0]!, {
      clipboardData: { getData: () => "12-34-56" },
    });
    expect(screen.getByTestId("otp-val")).toHaveTextContent("123456");
  });

  it("FloatingDock renders items, fires click, and reveals tooltip on focus/hover", async () => {
    const user = userEvent.setup();
    const onTokensClick = vi.fn();

    render(
      <MotionProvider defaultMode="off">
        <FloatingDock
          items={[
            {
              id: "tokens",
              title: "Tokens",
              icon: <span>T</span>,
              onClick: onTokensClick,
              active: true,
            },
            {
              id: "docs",
              title: "Docs",
              icon: <span>D</span>,
              href: "#docs",
            },
          ]}
        />
      </MotionProvider>,
    );

    const tokensBtn = screen.getByRole("button", { name: "Tokens" });
    expect(tokensBtn).toHaveAttribute("aria-pressed", "true");
    await user.click(tokensBtn);
    expect(onTokensClick).toHaveBeenCalledTimes(1);

    // Focus reveals tooltip label
    fireEvent.focus(tokensBtn);
    expect(screen.getByText("Tokens")).toBeInTheDocument();

    const docsLink = screen.getByRole("link", { name: "Docs" });
    expect(docsLink).toHaveAttribute("href", "#docs");
  });

  it("SelectionPopover opens for non-collapsed selection inside container and closes on Escape", async () => {
    const mockRect = {
      left: 80,
      top: 120,
      right: 220,
      bottom: 144,
      width: 140,
      height: 24,
      x: 80,
      y: 120,
      toJSON: () => ({}),
    } as DOMRect;

    const removeAllRanges = vi.fn();

    render(
      <MotionProvider defaultMode="off">
        <SelectionPopover
          renderContent={(info) => (
            <div>
              <span data-testid="sel-text">{info.text}</span>
              <span data-testid="sel-block">{info.blockId}</span>
              <button type="button" onClick={info.clearSelection}>
                清除
              </button>
            </div>
          )}
        >
          <p data-source-block-id="para-1">这是一段支持划词浮层验证的正文内容。</p>
        </SelectionPopover>
      </MotionProvider>,
    );

    const textNode = screen.getByText("这是一段支持划词浮层验证的正文内容。").firstChild!;
    const range = document.createRange();
    range.setStart(textNode, 4);
    range.setEnd(textNode, 10);
    range.getBoundingClientRect = () => mockRect;

    const getSelectionSpy = vi.spyOn(window, "getSelection").mockReturnValue({
      isCollapsed: false,
      rangeCount: 1,
      getRangeAt: () => range,
      toString: () => "支持划词浮层",
      removeAllRanges,
    } as unknown as Selection);

    try {
      fireEvent.mouseUp(document);
      expect(screen.getByTestId("sel-text")).toHaveTextContent("支持划词浮层");
      expect(screen.getByTestId("sel-block")).toHaveTextContent("para-1");

      fireEvent.keyUp(document, { key: "Escape" });
      expect(removeAllRanges).toHaveBeenCalled();
      await waitFor(() => {
        expect(screen.queryByTestId("sel-text")).not.toBeInTheDocument();
      });
    } finally {
      getSelectionSpy.mockRestore();
    }
  });

  it("RadialMenu pure polar math computes exact coordinates, dead-zone, sectors, and intensity", () => {
    const top = computeRadialItemPosition(0, 4, 100, -90);
    expect(top.x).toBeCloseTo(0, 5);
    expect(top.y).toBeCloseTo(-100, 5);

    const right = computeRadialItemPosition(1, 4, 100, -90);
    expect(right.x).toBeCloseTo(100, 5);
    expect(right.y).toBeCloseTo(0, 5);

    // Dead zone yields null selection and 0 intensity
    expect(
      resolveRadialSelection({ x: 100, y: 100 }, { x: 105, y: 108 }, 4, {
        deadZone: 20,
      }),
    ).toMatchObject({ activeIndex: null, intensity: 0 });

    // Upward -> index 0, rightward -> 1, downward -> 2, leftward -> 3
    expect(
      resolveRadialSelection({ x: 100, y: 100 }, { x: 100, y: 0 }, 4, {
        deadZone: 20,
        maxDistance: 220,
      }).activeIndex,
    ).toBe(0);
    expect(
      resolveRadialSelection({ x: 100, y: 100 }, { x: 250, y: 100 }, 4, {
        deadZone: 20,
        maxDistance: 220,
      }).activeIndex,
    ).toBe(1);
    expect(
      resolveRadialSelection({ x: 100, y: 100 }, { x: 100, y: 240 }, 4, {
        deadZone: 20,
        maxDistance: 220,
      }).activeIndex,
    ).toBe(2);
    expect(
      resolveRadialSelection({ x: 100, y: 100 }, { x: 0, y: 100 }, 4, {
        deadZone: 20,
        maxDistance: 220,
      }).activeIndex,
    ).toBe(3);

    // Intensity clamps cleanly to [0, 1]
    expect(
      resolveRadialSelection({ x: 0, y: 0 }, { x: 500, y: 0 }, 4, {
        deadZone: 20,
        maxDistance: 220,
      }).intensity,
    ).toBe(1);
  });

  it("RadialMenu & RadialMenuArea dispatch callbacks cleanly", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onClose = vi.fn();
    const items = [
      { id: "copy", label: "复制" },
      { id: "pin", label: "置顶" },
      { id: "share", label: "分享" },
      { id: "mute", label: "静音" },
    ];

    const { rerender } = render(
      <MotionProvider defaultMode="off">
        <RadialMenu
          open
          position={{ x: 200, y: 200 }}
          items={items}
          activeIndex={1}
          intensity={0.5}
          onSelect={onSelect}
          onClose={onClose}
        />
      </MotionProvider>,
    );

    await user.click(screen.getByRole("menuitem", { name: "置顶" }));
    expect(onSelect).toHaveBeenCalledWith(items[1], 1, 0.5);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);

    const onAreaSelect = vi.fn();
    rerender(
      <MotionProvider defaultMode="off">
        <RadialMenuArea items={items} onSelect={onAreaSelect}>
          <div data-testid="pad">右键长按区域</div>
        </RadialMenuArea>
      </MotionProvider>,
    );

    const pad = screen.getByTestId("pad");
    fireEvent.pointerDown(pad, { button: 2, clientX: 200, clientY: 200 });
    expect(screen.getByRole("menu")).toBeInTheDocument();

    fireEvent.pointerMove(window, { clientX: 200, clientY: 100 });
    fireEvent.pointerUp(window);
    expect(onAreaSelect).toHaveBeenCalledTimes(1);
    expect(onAreaSelect.mock.calls[0]![0]).toEqual(items[0]);
  });
});
