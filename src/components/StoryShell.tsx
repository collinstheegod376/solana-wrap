"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, PanInfo } from "framer-motion";
import { ArrowDown, ChevronLeft, Volume2, VolumeX } from "lucide-react";
import { WrappedData } from "@/lib/types";
import { soundEngine } from "@/lib/sound";
import { ThermalBackdrop } from "./ThermalBackdrop";
import { SolanaGlyph } from "./EntryScreen";
import { UserAvatar } from "./UserAvatar";
import {
  ArchetypeSlide,
  ClockAgeSlide,
  GasPainSlide,
  IntroSlide,
  NetworkPulseSlide,
  ProtocolsSlide,
  SLIDE_CONFIGS,
  SummaryCardSlide,
  TallySlide,
  TimelineRollerSlide,
  TokensSlide,
} from "./slides/WrappedSlides";

interface StoryShellProps {
  data: WrappedData;
  onExit: () => void;
}

const SLIDE_VARIANTS = {
  enter: (direction: number) => ({
    y: direction > 0 ? 70 : -70,
    opacity: 0,
    scale: 0.96,
  }),
  center: {
    y: 0,
    opacity: 1,
    scale: 1,
  },
  exit: (direction: number) => ({
    y: direction > 0 ? -70 : 70,
    opacity: 0,
    scale: 0.97,
  }),
};

export function StoryShell({ data, onExit }: StoryShellProps) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [soundOn, setSoundOn] = useState(false);
  const wheelLockRef = useRef(0);

  const totalSlides = SLIDE_CONFIGS.length;
  const currentConfig = SLIDE_CONFIGS[index];
  const isLast = index === totalSlides - 1;

  const goTo = useCallback(
    (nextIndex: number) => {
      if (nextIndex < 0 || nextIndex >= totalSlides || nextIndex === index) return;
      setDirection(nextIndex > index ? 1 : -1);
      setIndex(nextIndex);
      soundEngine.playSlideTransition(nextIndex);
    },
    [index, totalSlides]
  );

  const goNext = useCallback(() => goTo(index + 1), [goTo, index]);
  const goPrev = useCallback(() => {
    if (index === 0) {
      onExit();
    } else {
      goTo(index - 1);
    }
  }, [goTo, index, onExit]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev]);

  // Debounced mouse wheel navigation
  const handleWheel = (e: React.WheelEvent) => {
    const now = Date.now();
    if (now - wheelLockRef.current < 550) return;
    if (Math.abs(e.deltaY) < 28) return;
    wheelLockRef.current = now;
    if (e.deltaY > 0) goNext();
    else goPrev();
  };

  // Vertical swipe gesture (swipe up = next, swipe down = prev, matching test.mp4)
  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y < -55 || info.velocity.y < -350) {
      goNext();
    } else if (info.offset.y > 55 || info.velocity.y > 350) {
      goPrev();
    }
  };

  const toggleSound = () => {
    const next = soundEngine.toggle();
    setSoundOn(next);
  };

  const renderSlide = () => {
    switch (currentConfig.id) {
      case "intro":
        return <IntroSlide data={data} />;
      case "pulse":
        return <NetworkPulseSlide data={data} />;
      case "roller":
        return <TimelineRollerSlide data={data} />;
      case "tally":
        return <TallySlide data={data} />;
      case "clock":
        return <ClockAgeSlide data={data} />;
      case "protocols":
        return <ProtocolsSlide data={data} />;
      case "tokens":
        return <TokensSlide data={data} />;
      case "gas":
        return <GasPainSlide data={data} />;
      case "archetype":
        return <ArchetypeSlide data={data} />;
      case "summary":
        return <SummaryCardSlide data={data} onRestart={onExit} />;
      default:
        return null;
    }
  };

  return (
    <div
      onWheel={handleWheel}
      className="relative flex h-full w-full flex-col overflow-hidden select-none"
    >
      {/* Dynamic Iridescent Backdrop */}
      <ThermalBackdrop variant={currentConfig.backdrop} />

      {/* Top Chrome (matches test.mp4: back < | centered emblem / handle | sound toggle) */}
      <header className="relative z-20 flex items-center justify-between px-4 pt-4 pb-2">
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous slide"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-black/35 text-white/85 backdrop-blur-md transition hover:bg-white/15 active:scale-95"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {/* Center Brand or Subtle X Identity Pill */}
        {index === 0 || index === totalSlides - 1 ? (
          <div className="flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-1 backdrop-blur-sm">
            <SolanaGlyph className="h-4 w-4 text-white/90" />
            {data.isDemo && (
              <span className="text-[10px] font-semibold tracking-wider text-white/55 uppercase">
                Demo
              </span>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-black/35 py-1 pr-3 pl-1.5 backdrop-blur-md">
            <UserAvatar profile={data.xProfile} size="xs" />
            <span className="max-w-[130px] truncate text-[11px] font-semibold text-white/85">
              @{data.xProfile.handle}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={toggleSound}
          aria-label={soundOn ? "Mute sound" : "Enable sound"}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-black/35 text-white/85 backdrop-blur-md transition hover:bg-white/15 active:scale-95"
        >
          {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-white/60" />}
        </button>
      </header>

      {/* Main Draggable Slide Stage */}
      <div className="relative z-10 flex-1 overflow-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentConfig.id}
            custom={direction}
            variants={SLIDE_VARIANTS}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            drag={isLast ? false : "y"}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={0.22}
            onDragEnd={handleDragEnd}
            className="h-full w-full"
          >
            {renderSlide()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Chrome (matches test.mp4: bottom-left Next ↓ + sleek progress bar) */}
      <footer className="relative z-20 flex items-end justify-between px-5 pb-5 pt-2">
        <div className="flex items-center gap-3">
          {!isLast && (
            <button
              type="button"
              onClick={goNext}
              className="group flex flex-col items-center gap-1 text-white/75 transition hover:text-white"
            >
              <span className="text-[10px] font-medium tracking-wide text-white/55 group-hover:text-white/85">
                Next
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/35 backdrop-blur-md transition group-hover:border-white/50 group-active:scale-95">
                <ArrowDown className="h-4 w-4" />
              </span>
            </button>
          )}
        </div>

        {/* Sleek Progress Track */}
        <div className="flex flex-col items-end gap-1.5">
          <span className="text-[10px] font-medium text-white/40 tabular-nums">
            {index + 1} / {totalSlides}
          </span>
          <div className="h-[3px] w-28 overflow-hidden rounded-full bg-white/15">
            <motion.div
              className="h-full rounded-full bg-white"
              initial={false}
              animate={{ width: `${((index + 1) / totalSlides) * 100}%` }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
        </div>
      </footer>
    </div>
  );
}
