"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, PanInfo } from "framer-motion";
import { ArrowDown, ChevronLeft, Volume2, VolumeX } from "lucide-react";
import { WrappedData } from "@/lib/types";
import { soundEngine } from "@/lib/sound";
import { BackdropVariant, ThermalBackdrop } from "./ThermalBackdrop";
import { UserAvatar } from "./UserAvatar";
import {
  ArchetypeSlide,
  ClockSlide,
  GasPainSlide,
  InflowsSlide,
  IntroSlide,
  ProtocolsSlide,
  PulseSlide,
  ReceiptSlide,
  TallySlide,
  TimelineSlide,
  TokensSlide,
} from "./WrappedSlides";

interface WrappedStoryProps {
  data: WrappedData;
  onExit: () => void;
}

interface SlideConfig {
  id: string;
  backdrop: BackdropVariant;
  render: (data: WrappedData, onExit: () => void) => React.ReactNode;
}

const SLIDES: SlideConfig[] = [
  { id: "intro", backdrop: "ripples", render: (d) => <IntroSlide data={d} /> },
  { id: "pulse", backdrop: "globe", render: (d) => <PulseSlide data={d} /> },
  { id: "timeline", backdrop: "roller", render: (d) => <TimelineSlide data={d} /> },
  { id: "tally", backdrop: "diagonal", render: (d) => <TallySlide data={d} /> },
  { id: "clock", backdrop: "clock", render: (d) => <ClockSlide data={d} /> },
  { id: "protocols", backdrop: "aurora", render: (d) => <ProtocolsSlide data={d} /> },
  { id: "tokens", backdrop: "tokens", render: (d) => <TokensSlide data={d} /> },
  { id: "inflows", backdrop: "diagonal", render: (d) => <InflowsSlide data={d} /> },
  { id: "gaspain", backdrop: "crimson", render: (d) => <GasPainSlide data={d} /> },
  { id: "archetype", backdrop: "chemistry", render: (d) => <ArchetypeSlide data={d} /> },
  { id: "receipt", backdrop: "receipt", render: (d, onExit) => <ReceiptSlide data={d} onReplay={onExit} /> },
];

const slideVariants = {
  enter: (direction: number) => ({
    y: direction > 0 ? "100%" : "-100%",
    opacity: 0.4,
    scale: 0.96,
  }),
  center: {
    y: "0%",
    opacity: 1,
    scale: 1,
  },
  exit: (direction: number) => ({
    y: direction > 0 ? "-38%" : "38%",
    opacity: 0,
    scale: 0.94,
  }),
};

export function WrappedStory({ data, onExit }: WrappedStoryProps) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [soundOn, setSoundOn] = useState(soundEngine.enabled);
  const wheelLockRef = useRef(0);

  const total = SLIDES.length;
  const currentSlide = SLIDES[index];
  const isLast = index === total - 1;

  const goNext = useCallback(() => {
    setIndex((prev) => {
      if (prev >= total - 1) return prev;
      setDirection(1);
      soundEngine.playSlideTransition(prev + 1);
      return prev + 1;
    });
  }, [total]);

  const goPrev = useCallback(() => {
    setIndex((prev) => {
      if (prev <= 0) return prev;
      setDirection(-1);
      soundEngine.playSlideTransition(prev - 1);
      return prev - 1;
    });
  }, []);

  const handleToggleSound = () => {
    const enabled = soundEngine.toggle();
    setSoundOn(enabled);
  };

  const handleExit = useCallback(() => {
    soundEngine.stopMusic();
    onExit();
  }, [onExit]);

  // Sync speaker icon state if autoplay settled asynchronously
  useEffect(() => {
    const t = setTimeout(() => setSoundOn(soundEngine.enabled), 350);
    return () => clearTimeout(t);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "Escape") {
        handleExit();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev, handleExit]);

  // Mouse wheel navigation (debounced)
  const handleWheel = (e: React.WheelEvent) => {
    const now = Date.now();
    if (now - wheelLockRef.current < 580) return;
    if (e.deltaY > 24) {
      wheelLockRef.current = now;
      goNext();
    } else if (e.deltaY < -24) {
      wheelLockRef.current = now;
      goPrev();
    }
  };

  // Touch / drag vertical swipe navigation (matches Spotify Wrapped swipe-up!)
  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y < -55 || info.velocity.y < -350) {
      goNext();
    } else if (info.offset.y > 55 || info.velocity.y > 350) {
      goPrev();
    }
  };

  const progressPercent = ((index + 1) / total) * 100;

  return (
    <div
      onWheel={handleWheel}
      className="relative h-full w-full select-none overflow-hidden bg-[#121214]"
    >
      {/* Dynamic Per-Slide Iridescent Backdrop */}
      <AnimatePresence mode="sync">
        <motion.div
          key={currentSlide.backdrop}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65 }}
          className="absolute inset-0"
        >
          <ThermalBackdrop variant={currentSlide.backdrop} />
        </motion.div>
      </AnimatePresence>

      {/* Top Chrome (exact test.mp4 layout: Back < | Brand + User PFP | Sound toggle) */}
      <div className="pointer-events-none absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-4 pt-5">
        <button
          type="button"
          onClick={index === 0 ? handleExit : goPrev}
          aria-label={index === 0 ? "Back to home" : "Previous slide"}
          className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/85 backdrop-blur-md transition hover:bg-white/20 active:scale-95 cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        {/* Center Identity Pill */}
        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-black/35 py-1 pl-1.5 pr-3 backdrop-blur-md">
          <UserAvatar profile={data.xProfile} size="xs" />
          <span className="max-w-[130px] truncate text-[11px] font-semibold text-white/85">
            @{data.xProfile.handle}
          </span>
          {data.isDemo && (
            <span className="rounded-full bg-[#86ef52]/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#86ef52]">
              Demo
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleToggleSound}
          aria-label={soundOn ? "Mute sound" : "Enable sound"}
          className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/85 backdrop-blur-md transition hover:bg-white/20 active:scale-95 cursor-pointer"
        >
          {soundOn ? <Volume2 className="h-4 w-4 text-[#86ef52]" /> : <VolumeX className="h-4 w-4" />}
        </button>
      </div>

      {/* Animated Slide Stage */}
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={currentSlide.id}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            y: { duration: 0.58, ease: [0.22, 1, 0.36, 1] },
            opacity: { duration: 0.35 },
            scale: { duration: 0.5 },
          }}
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={0.22}
          onDragEnd={handleDragEnd}
          className="absolute inset-0 z-20 touch-pan-y"
        >
          {currentSlide.render(data, handleExit)}
        </motion.div>
      </AnimatePresence>

      {/* Bottom Chrome (exact test.mp4 layout: Next ↓ button + thin progress bar) */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-30 px-5 pb-5">
        <div className="flex items-end justify-between">
          {!isLast ? (
            <button
              type="button"
              onClick={goNext}
              className="pointer-events-auto group flex flex-col items-center gap-1 text-white/60 transition hover:text-white cursor-pointer"
            >
              <span className="text-[10px] font-medium tracking-wide">Next</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 backdrop-blur-md transition group-hover:bg-white/20 group-active:scale-95">
                <ArrowDown className="h-4 w-4" />
              </span>
            </button>
          ) : (
            <div />
          )}

          <div className="text-right text-[10px] font-medium tabular-nums text-white/45">
            {index + 1} / {total}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-3 h-[3px] w-full overflow-hidden rounded-full bg-white/15">
          <motion.div
            className="h-full rounded-full bg-white/85"
            initial={false}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      </div>
    </div>
  );
}
