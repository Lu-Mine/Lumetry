import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AudioBar } from "../src/components/audio-bar";

describe("AudioBar", () => {
  it("picks up metadata already loaded during hydration and supports read-only progress", () => {
    const duration = vi.spyOn(HTMLMediaElement.prototype, "duration", "get").mockReturnValue(8);
    try {
      const { container, rerender } = render(<AudioBar src="/sample.mp3" />);
      const slider = screen.getByRole("slider");
      expect(slider).toHaveAttribute("max", "8");
      fireEvent.change(slider, { target: { value: "5" } });
      expect(container.querySelector("audio")?.currentTime).toBe(5);
      rerender(<AudioBar src="/sample.mp3" allowSeek={false} />);
      expect(screen.queryByRole("slider")).not.toBeInTheDocument();
      expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "5");
    } finally {
      duration.mockRestore();
    }
  });

  it("applies the displayed rate even when the configured subset excludes 1×", () => {
    const { container, rerender } = render(<AudioBar src="/sample.mp3" playbackRates={[0.75, 1.5]} />);
    const media = container.querySelector("audio")!;
    expect(media.playbackRate).toBe(0.75);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "1.5" } });
    expect(media.playbackRate).toBe(1.5);
    rerender(<AudioBar src="/sample.mp3" showPlaybackRate={false} />);
    expect(media.playbackRate).toBe(1);
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });
});
