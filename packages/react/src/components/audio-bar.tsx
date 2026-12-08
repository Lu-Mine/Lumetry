"use client";

import * as React from "react";
import { ChevronDown, Pause, Play, RotateCcw } from "lucide-react";
import { cn } from "../lib/utils";
import { Button } from "./button";

export const AUDIO_PLAYBACK_RATES = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;
export type AudioPlaybackRate = (typeof AUDIO_PLAYBACK_RATES)[number];

export interface AudioBarProps extends Omit<
  React.ComponentProps<"div">,
  "children" | "title" | "onPlay" | "onPause" | "onEnded" | "onTimeUpdate"
> {
  src: string;
  /** Display title and accessible name for the player. */
  title?: string;
  showTitle?: boolean;
  /** Replace the play icon with replay when the audio ends. */
  showReplay?: boolean;
  showProgress?: boolean;
  /** Allow seeking when progress is shown and a finite duration is known. */
  allowSeek?: boolean;
  showPlaybackRate?: boolean;
  /** Subset of the supported rates. Defaults to all six. */
  playbackRates?: readonly AudioPlaybackRate[];
  preload?: "none" | "metadata" | "auto";
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
}

function finiteTime(seconds: number) {
  return Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60);
  return `${minutes}:${String(remainder).padStart(2, "0")}`;
}

export function AudioBar({
  src,
  title,
  showTitle = true,
  showReplay = true,
  showProgress = true,
  allowSeek = true,
  showPlaybackRate = true,
  playbackRates = AUDIO_PLAYBACK_RATES,
  preload = "metadata",
  onPlay,
  onPause,
  onEnded,
  onTimeUpdate,
  className,
  ...props
}: AudioBarProps) {
  const audioRef = React.useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = React.useState(false);
  const [ended, setEnded] = React.useState(false);
  const [currentTime, setCurrentTime] = React.useState(0);
  const [duration, setDuration] = React.useState(0);
  const [selectedRate, setSelectedRate] = React.useState<AudioPlaybackRate>(1);
  const [failed, setFailed] = React.useState(false);

  const rates = playbackRates.length ? [...new Set(playbackRates)] : AUDIO_PLAYBACK_RATES;
  const rate = showPlaybackRate ? rates.find((option) => option === selectedRate) ?? rates[0]! : 1;
  const position = duration ? Math.min(currentTime, duration) : 0;
  const progress = duration ? (position / duration) * 100 : 0;
  const isReplay = ended && showReplay;
  const PlaybackIcon = isReplay ? RotateCcw : playing ? Pause : Play;
  const playbackLabel = isReplay ? "重播音频" : playing ? "暂停音频" : "播放音频";

  React.useEffect(() => {
    // Metadata may already be available before React hydrates a server-rendered player.
    const audio = audioRef.current;
    if (audio) {
      setDuration(finiteTime(audio.duration));
      setCurrentTime(finiteTime(audio.currentTime));
      setPlaying(!audio.paused && !audio.ended);
      setEnded(audio.ended);
      setFailed(Boolean(audio.error));
    }
  }, [src]);

  React.useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.defaultPlaybackRate = rate;
    audio.playbackRate = rate;
  }, [rate, src]);

  async function togglePlayback() {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused && !audio.ended) {
      audio.pause();
      return;
    }

    if (failed && audio.error) audio.load();
    setFailed(false);
    if (audio.ended || ended) audio.currentTime = 0;
    try {
      await audio.play();
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setFailed(true);
      }
    }
  }

  function syncTime(audio: HTMLAudioElement) {
    const time = finiteTime(audio.currentTime);
    const total = finiteTime(audio.duration);
    setCurrentTime(time);
    setDuration(total);
    return { time, total };
  }

  return (
    <div
      data-slot="audio-bar"
      role="group"
      aria-label={title || "音频播放器"}
      className={cn("flex w-full min-w-0 flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-line bg-surface p-3 text-ink", className)}
      {...props}
    >
      <audio
        ref={audioRef}
        src={src}
        preload={preload}
        onEmptied={() => {
          setPlaying(false);
          setEnded(false);
          setFailed(false);
          setCurrentTime(0);
          setDuration(0);
        }}
        onPlay={() => {
          setPlaying(true);
          setEnded(false);
          onPlay?.();
        }}
        onPause={() => {
          setPlaying(false);
          onPause?.();
        }}
        onEnded={(event) => {
          syncTime(event.currentTarget);
          setPlaying(false);
          setEnded(true);
          onEnded?.();
        }}
        onLoadedMetadata={(event) => syncTime(event.currentTarget)}
        onDurationChange={(event) => syncTime(event.currentTarget)}
        onTimeUpdate={(event) => {
          const { time, total } = syncTime(event.currentTarget);
          onTimeUpdate?.(time, total);
        }}
        onError={() => {
          setPlaying(false);
          setFailed(true);
        }}
      />
      <Button
        data-slot="audio-bar-playback"
        type="button"
        size="icon"
        className="size-10 rounded-pill pointer-coarse:size-11"
        onClick={() => void togglePlayback()}
        aria-label={playbackLabel}
        title={playbackLabel}
      >
        <PlaybackIcon className={playing || isReplay ? "size-4" : "ml-0.5 size-4"} aria-hidden="true" />
      </Button>
      {((showTitle && title) || showProgress) ? (
        <div className="min-w-0 flex-1">
          {showTitle && title ? (
            <div data-slot="audio-bar-title" className="truncate text-sm font-medium" title={title}>
              {title}
            </div>
          ) : null}
          {showProgress ? (
            <div data-slot="audio-bar-progress" className="flex flex-wrap items-center gap-x-2.5">
              <div className="relative flex h-7 min-w-12 flex-1 items-center">
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 h-1 overflow-hidden rounded-pill bg-line-strong">
                  <div className="h-full rounded-pill bg-accent" style={{ width: `${progress}%` }} />
                </div>
                {allowSeek && duration > 0 ? (
                  <input
                    data-slot="audio-bar-seek"
                    type="range"
                    min={0}
                    max={duration}
                    step="any"
                    value={position}
                    aria-label="音频播放进度"
                    aria-valuetext={`${formatTime(position)} / ${formatTime(duration)}`}
                    onChange={(event) => {
                      const audio = audioRef.current;
                      if (!audio) return;
                      const time = event.currentTarget.valueAsNumber;
                      audio.currentTime = time;
                      setCurrentTime(time);
                      if (time < duration) setEnded(false);
                    }}
                    className="relative h-full w-full cursor-pointer appearance-none rounded-sm bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:rounded-pill [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-accent [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-pill [&::-webkit-slider-thumb]:bg-accent"
                  />
                ) : (
                  <div
                    role="progressbar"
                    aria-label="音频播放进度"
                    aria-valuemin={0}
                    aria-valuemax={duration || undefined}
                    aria-valuenow={duration ? position : undefined}
                    aria-valuetext={duration ? `${formatTime(position)} / ${formatTime(duration)}` : undefined}
                  />
                )}
              </div>
              <span aria-hidden="true" className="lm-tabular shrink-0 text-xs whitespace-nowrap text-ink-secondary">
                {formatTime(currentTime)} <span className="text-muted">/</span> {duration ? formatTime(duration) : "–:––"}
              </span>
            </div>
          ) : null}
        </div>
      ) : null}
      {showPlaybackRate ? (
        <div className="relative ms-auto shrink-0">
          <select
            data-slot="audio-bar-rate"
            aria-label="播放倍速"
            value={rate}
            onChange={(event) => setSelectedRate(Number(event.currentTarget.value) as AudioPlaybackRate)}
            className="lm-tabular h-8 cursor-pointer appearance-none rounded-sm border border-line bg-bg-subtle ps-2.5 pe-7 text-xs font-medium text-ink outline-none transition-colors duration-[var(--lm-dur-1)] ease-lm-snappy hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:h-11"
          >
            {rates.map((option) => (
              <option key={option} value={option}>{option}×</option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" className="pointer-events-none absolute end-2 top-1/2 size-3 -translate-y-1/2 text-ink-secondary" />
        </div>
      ) : null}
      {failed ? (
        <p role="status" className="basis-full text-xs text-danger">无法播放音频，请重试。</p>
      ) : null}
    </div>
  );
}
