"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toPng } from "html-to-image";
import { Download, RotateCcw, Share2, Check, Flame, Skull, Sparkles, ArrowUp } from "lucide-react";
import { WrappedData } from "@/lib/types";
import { UserAvatar } from "../UserAvatar";
import { SolanaGlyph } from "../EntryScreen";
import { BackdropVariant } from "../ThermalBackdrop";

export interface SlideConfig {
  id: string;
  backdrop: BackdropVariant;
  accent: string;
}

export const SLIDE_CONFIGS: SlideConfig[] = [
  { id: "intro", backdrop: "ripples", accent: "#a5a2ff" },
  { id: "pulse", backdrop: "globe", accent: "#a5a2ff" },
  { id: "roller", backdrop: "roller", accent: "#f29d94" },
  { id: "tally", backdrop: "diagonal", accent: "#d4df7c" },
  { id: "clock", backdrop: "clock", accent: "#9a97f5" },
  { id: "protocols", backdrop: "aurora", accent: "#e88b7d" },
  { id: "tokens", backdrop: "tokens", accent: "#7ef2c8" },
  { id: "gas", backdrop: "crimson", accent: "#ff8c82" },
  { id: "archetype", backdrop: "chemistry", accent: "#b3b0ff" },
  { id: "summary", backdrop: "receipt", accent: "#b7ff5e" },
];

/** Smooth animated counter hook */
function useCountUp(target: number, durationMs = 1700, delayMs = 200) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let raf = 0;
    const timeout = setTimeout(() => {
      const start = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / durationMs);
        // easeOutExpo
        const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        setValue(Math.round(target * eased));
        if (progress < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, delayMs);

    return () => {
      clearTimeout(timeout);
      cancelAnimationFrame(raf);
    };
  }, [target, durationMs, delayMs]);

  return value;
}

/** Two-beat choreography timer (just like test.mp4: teaser beat -> reveal beat) */
function useTwoBeat(delayMs = 2100) {
  const [beat, setBeat] = useState<1 | 2>(1);
  useEffect(() => {
    setBeat(1);
    const t = setTimeout(() => setBeat(2), delayMs);
    return () => clearTimeout(t);
  }, [delayMs]);
  return beat;
}

/* ============================================================================
 * SLIDE 1: INTRO — "Buckle up, [name]" (test.mp4 00:00 - 00:03)
 * ============================================================================ */
export function IntroSlide({ data }: { data: WrappedData }) {
  const [showSwipeHint, setShowSwipeHint] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShowSwipeHint(true), 2000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="flex h-full flex-col items-center justify-center px-7 text-center">
      <motion.div
        initial={{ scale: 0.75, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="mb-6"
      >
        <UserAvatar profile={data.xProfile} size="lg" ring />
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        className="font-display text-[28px] leading-[1.15] font-extrabold tracking-tight text-[#9d9ae8]"
      >
        Buckle up,
        <br />
        <span className="text-[#c5c3ff]">{data.xProfile.displayName}</span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.45 }}
        className="mt-3 text-xs font-medium tracking-wide text-white/50"
      >
        @{data.xProfile.handle} • {data.solDomain || data.shortWallet}
      </motion.p>

      <AnimatePresence>
        {showSwipeHint && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-10 flex flex-col items-center gap-2 text-white/75"
          >
            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur-sm"
            >
              <ArrowUp className="h-4 w-4" />
            </motion.div>
            <span className="text-xs font-medium tracking-wide text-white/70">Swipe up for more</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============================================================================
 * SLIDE 2: NETWORK PULSE — Globe + Live Counter (test.mp4 00:04 - 00:07)
 * ============================================================================ */
export function NetworkPulseSlide({ data }: { data: WrappedData }) {
  const [liveCount, setLiveCount] = useState(41_820_412);

  useEffect(() => {
    const id = setInterval(() => {
      setLiveCount((c) => c + Math.floor(Math.random() * 19 + 4));
    }, 180);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex h-full flex-col items-center justify-center px-7 text-center">
      <motion.p
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="font-display text-[30px] font-black tracking-tight text-[#a4a0f0] tabular-nums"
      >
        {liveCount.toLocaleString()}
      </motion.p>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.35 }}
        className="mt-3 text-sm font-medium text-white/80"
      >
        active Solana wallets moved in {data.year}.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.85 }}
        className="mt-8 space-y-1.5"
      >
        <p className="text-sm text-white/55">
          You showed up <span className="font-bold text-white">{data.activeDays} days</span> out of{" "}
          {data.totalDaysInYear}.
        </p>
        <p className="font-display text-sm font-bold text-[#b7ff5e]">
          Top {Math.max(1, 100 - data.globalWalletRankPercentile)}% on-chain.
        </p>
      </motion.div>
    </div>
  );
}

/* ============================================================================
 * SLIDE 3: TIMELINE ROLLER — Date/Time Slot Spinner (test.mp4 00:08 - 00:09)
 * ============================================================================ */
export function TimelineRollerSlide({ data }: { data: WrappedData }) {
  const [phase, setPhase] = useState<"rolling" | "first" | "peak">("rolling");
  const [displayDate, setDisplayDate] = useState("1 January");
  const [displayTime, setDisplayTime] = useState("00 : 00");

  useEffect(() => {
    const months = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];

    const firstD = new Date(data.firstTxTimestamp);
    const peakD = new Date(data.peakDayTimestamp);

    let tick = 0;
    const interval = setInterval(() => {
      tick += 1;
      const m = months[tick % months.length];
      const day = ((tick * 3) % 28) + 1;
      const hh = String((tick * 5) % 24).padStart(2, "0");
      const mm = String((tick * 13) % 60).padStart(2, "0");
      setDisplayDate(`${day} ${m}`);
      setDisplayTime(`${hh} : ${mm}`);

      if (tick >= 16) {
        clearInterval(interval);
        setDisplayDate(`${firstD.getUTCDate()} ${months[firstD.getUTCMonth()]}`);
        setDisplayTime(
          `${String(firstD.getUTCHours()).padStart(2, "0")} : ${String(firstD.getUTCMinutes()).padStart(2, "0")}`
        );
        setPhase("first");

        setTimeout(() => {
          setDisplayDate(`${peakD.getUTCDate()} ${months[peakD.getUTCMonth()]}`);
          setDisplayTime(`${data.peakDayTxCount} TXS`);
          setPhase("peak");
        }, 2100);
      }
    }, 75);

    return () => clearInterval(interval);
  }, [data.firstTxTimestamp, data.peakDayTimestamp, data.peakDayTxCount]);

  return (
    <div className="flex h-full flex-col items-center justify-center px-7 text-center">
      <motion.p
        key={phase === "peak" ? "peak-label" : "start-label"}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-3 text-sm font-medium text-[#f29d94]/85"
      >
        {phase === "peak" ? "And your wildest day on-chain?" : "Let's start at the very beginning"}
      </motion.p>

      <motion.div
        key={displayDate}
        initial={{ opacity: 0.6, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.12 }}
        className="font-display text-[32px] leading-tight font-extrabold text-[#f5a79f]"
      >
        {displayDate}
      </motion.div>

      <div className="mt-2 font-display text-[28px] font-black tracking-wider text-[#f5a79f]/90 tabular-nums">
        {displayTime}
      </div>

      <AnimatePresence mode="wait">
        {phase === "first" && (
          <motion.p
            key="first-summary"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-6 max-w-[280px] rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs text-white/75"
          >
            {data.firstTxSummary}
          </motion.p>
        )}
        {phase === "peak" && (
          <motion.p
            key="peak-summary"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 max-w-[280px] text-xs leading-relaxed text-white/70"
          >
            You fired off <span className="font-bold text-white">{data.peakDayTxCount} transactions</span> in a
            single 24-hour stretch. Pure adrenaline.
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============================================================================
 * SLIDE 4: THE TALLY — Escalating Counter (test.mp4 00:10 - 00:17)
 * ============================================================================ */
export function TallySlide({ data }: { data: WrappedData }) {
  const beat = useTwoBeat(1900);
  const count = useCountUp(beat === 2 ? data.totalTransactions : 0, 1800, 120);

  const reaction =
    count < data.totalTransactions * 0.25
      ? "Nice"
      : count < data.totalTransactions * 0.65
      ? "Good job"
      : count < data.totalTransactions * 0.92
      ? "Locked in"
      : "Bravo";

  return (
    <div className="flex h-full flex-col items-center justify-center px-7 text-center">
      <AnimatePresence mode="wait">
        {beat === 1 ? (
          <motion.div
            key="beat1"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.55 }}
            className="space-y-3"
          >
            <h2 className="font-display text-[26px] leading-[1.18] font-extrabold text-[#d4df7c]">
              You transacted a lot
              <br />
              this year
            </h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.65 }}
              className="text-sm text-[#d4df7c]/75"
            >
              We kept a tally.
            </motion.p>
          </motion.div>
        ) : (
          <motion.div
            key="beat2"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center"
          >
            <motion.span
              key={reaction}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-3 text-sm font-semibold tracking-wide text-[#9cc6d4]"
            >
              {reaction}
            </motion.span>

            <div className="font-display text-[56px] leading-none font-black tracking-tight text-[#9d9ae8] tabular-nums">
              {count.toLocaleString()}
            </div>

            <p className="mt-3 font-display text-base font-bold text-[#9d9ae8]/90">
              transactions signed
            </p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.4 }}
              className="mt-8 flex items-center gap-4 rounded-full border border-white/10 bg-black/40 px-4 py-2 text-xs text-white/70 backdrop-blur-md"
            >
              <span>
                <strong className="text-white">{data.totalSwaps.toLocaleString()}</strong> swaps
              </span>
              <span className="h-3 w-[1px] bg-white/15" />
              <span>
                <strong className="text-white">{data.totalNftEvents.toLocaleString()}</strong> NFT moves
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============================================================================
 * SLIDE 5: ON-CHAIN CLOCK & STREAK (test.mp4 00:18 - 00:22)
 * ============================================================================ */
export function ClockAgeSlide({ data }: { data: WrappedData }) {
  const beat = useTwoBeat(1900);
  const streak = useCountUp(beat === 2 ? data.longestStreakDays : 0, 1400, 100);

  return (
    <div className="flex h-full flex-col items-center justify-center px-7 text-center">
      <AnimatePresence mode="wait">
        {beat === 1 ? (
          <motion.div
            key="clock-beat1"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.55 }}
            className="space-y-3"
          >
            <h2 className="font-display text-[26px] leading-[1.18] font-extrabold text-[#9b98ec]">
              When do you actually
              <br />
              sleep?
            </h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.65 }}
              className="text-sm text-[#9b98ec]/75"
            >
              Because the blockchain saw everything.
            </motion.p>
          </motion.div>
        ) : (
          <motion.div
            key="clock-beat2"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center"
          >
            <span className="text-sm font-medium text-[#9b98ec]/85">Your longest daily streak</span>
            <div className="mt-1 font-display text-[84px] leading-none font-black text-[#9692ea] tabular-nums">
              {streak}
            </div>
            <span className="font-display text-sm font-bold tracking-widest text-white/80 uppercase">
              days straight
            </span>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.85 }}
              className="mt-7 max-w-[290px] space-y-1.5"
            >
              <p className="text-sm font-medium text-white/85">
                Peak hour: <span className="font-display font-bold text-[#b7ff5e]">{data.peakHourLabel} UTC</span>
              </p>
              <p className="text-xs leading-relaxed text-white/60">
                {data.clockPersona}. You kept refreshing charts while the rest of CT logged off.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============================================================================
 * SLIDE 6: TOP PROTOCOLS — Ruled Editorial Top 5 (test.mp4 00:23 - 00:26)
 * ============================================================================ */
export function ProtocolsSlide({ data }: { data: WrappedData }) {
  const beat = useTwoBeat(1900);

  return (
    <div className="flex h-full flex-col justify-center px-6">
      <AnimatePresence mode="wait">
        {beat === 1 ? (
          <motion.div
            key="proto-beat1"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.55 }}
            className="space-y-3 text-center"
          >
            <h2 className="font-display text-[25px] leading-[1.2] font-extrabold text-[#e88b7d]">
              You jumped between
              <br />
              {data.uniqueProtocols} protocols
            </h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.65 }}
              className="text-sm text-[#e88b7d]/75"
            >
              Your Phantom approve button must be sore.
            </motion.p>
          </motion.div>
        ) : (
          <motion.div
            key="proto-beat2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full"
          >
            <p className="mb-5 text-center font-display text-xs font-bold tracking-[0.16em] text-[#e88b7d] uppercase">
              Your top protocols
            </p>

            <div className="divide-y divide-white/12 border-t border-b border-white/12">
              {data.topProtocols.map((proto, idx) => (
                <motion.div
                  key={proto.id}
                  initial={{ opacity: 0, x: -18 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.45, delay: idx * 0.11, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-center justify-between py-3.5"
                >
                  <div className="flex items-baseline gap-4 min-w-0">
                    <span className="w-4 font-display text-xs font-bold text-[#e88b7d]/80">{idx + 1}</span>
                    <div className="min-w-0">
                      <p
                        className={`truncate font-display font-extrabold tracking-tight ${
                          idx === 0 ? "text-[22px] text-white" : "text-[18px] text-[#e6b3ab]"
                        }`}
                      >
                        {proto.name}
                      </p>
                      <p className="text-[11px] text-white/45">{proto.category}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 pl-2">
                    <p className="font-display text-xs font-bold text-white/85 tabular-nums">
                      {proto.count.toLocaleString()}
                    </p>
                    <p className="text-[10px] text-white/40">{proto.share}%</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============================================================================
 * SLIDE 7: TOKEN OBSESSION — Top Token & Volume
 * ============================================================================ */
export function TokensSlide({ data }: { data: WrappedData }) {
  const beat = useTwoBeat(1800);

  return (
    <div className="flex h-full flex-col justify-center px-6">
      <AnimatePresence mode="wait">
        {beat === 1 ? (
          <motion.div
            key="tok-beat1"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.55 }}
            className="space-y-3 text-center"
          >
            <h2 className="font-display text-[25px] leading-[1.2] font-extrabold text-[#7ef2c8]">
              {data.uniqueTokens} tokens passed
              <br />
              through your wallet
            </h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="text-sm text-[#7ef2c8]/75"
            >
              One of them lived rent-free in your head.
            </motion.p>
          </motion.div>
        ) : (
          <motion.div
            key="tok-beat2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div className="text-center">
              <span className="text-[11px] font-semibold tracking-[0.18em] text-[#7ef2c8] uppercase">
                #1 Most-Traded Token
              </span>
              <h3 className="mt-1.5 font-display text-[44px] leading-none font-black text-white">
                ${data.topToken.symbol}
              </h3>
              <p className="mt-2 text-xs text-white/55">
                Touched in <strong className="text-white">{data.topToken.txCount}</strong> transactions
              </p>
            </div>

            <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-black/35 px-4 backdrop-blur-md">
              {data.topTokens.slice(0, 4).map((t, i) => (
                <motion.div
                  key={t.mint}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.08 }}
                  className="flex items-center justify-between py-2.5 text-xs"
                >
                  <span className="font-display font-bold text-white/90">
                    <span className="mr-2.5 text-[#7ef2c8]/70">{i + 1}</span>${t.symbol}
                  </span>
                  <span className="text-white/55 tabular-nums">{t.txCount} txs</span>
                </motion.div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 text-center">
                <p className="text-[10px] tracking-wider text-white/45 uppercase">SOL Volume</p>
                <p className="mt-1 font-display text-lg font-extrabold text-[#b7ff5e] tabular-nums">
                  {data.solVolumeMoved.toLocaleString()}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 text-center">
                <p className="text-[10px] tracking-wider text-white/45 uppercase">Biggest Move</p>
                <p className="mt-1 font-display text-lg font-extrabold text-white tabular-nums">
                  {data.biggestTxSol} SOL
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============================================================================
 * SLIDE 8: GAS & PAIN — Fees, Failed Swaps, Graveyard
 * ============================================================================ */
export function GasPainSlide({ data }: { data: WrappedData }) {
  const beat = useTwoBeat(1750);

  return (
    <div className="flex h-full flex-col items-center justify-center px-7 text-center">
      <AnimatePresence mode="wait">
        {beat === 1 ? (
          <motion.div
            key="gas-beat1"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.55 }}
            className="space-y-3"
          >
            <h2 className="font-display text-[25px] leading-[1.2] font-extrabold text-[#ff9388]">
              Speed isn&apos;t free.
              <br />
              Neither is slippage.
            </h2>
            <p className="text-sm text-[#ff9388]/75">Let&apos;s check the damage.</p>
          </motion.div>
        ) : (
          <motion.div
            key="gas-beat2"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55 }}
            className="w-full space-y-4"
          >
            <div className="rounded-3xl border border-rose-400/20 bg-black/45 p-5 backdrop-blur-md">
              <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-rose-300/80">
                <Flame className="h-3.5 w-3.5" />
                <span>Total Gas &amp; Priority Fees</span>
              </div>
              <p className="mt-2 font-display text-[38px] leading-none font-black text-white tabular-nums">
                {data.totalFeesSol} <span className="text-xl text-rose-300">SOL</span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <p className="font-display text-2xl font-black text-[#ff8c82] tabular-nums">
                  {data.failedTransactions}
                </p>
                <p className="mt-1 text-[11px] text-white/55">Failed transactions</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <div className="flex items-center justify-center gap-1">
                  <Skull className="h-4 w-4 text-white/60" />
                  <p className="font-display text-2xl font-black text-white tabular-nums">
                    {data.graveyardTokenCount}
                  </p>
                </div>
                <p className="mt-1 text-[11px] text-white/55">Graveyard tokens</p>
              </div>
            </div>

            <p className="pt-1 text-xs text-white/55">
              Still cheaper than one Ethereum mainnet swap.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============================================================================
 * SLIDE 9: CHEMISTRY & ARCHETYPE (test.mp4 00:27 - 00:28)
 * ============================================================================ */
export function ArchetypeSlide({ data }: { data: WrappedData }) {
  const beat = useTwoBeat(2000);

  return (
    <div className="flex h-full flex-col items-center justify-center px-7 text-center">
      <AnimatePresence mode="wait">
        {beat === 1 ? (
          <motion.div
            key="chem-beat1"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.55 }}
            className="space-y-3"
          >
            <h2 className="font-display text-[26px] leading-[1.2] font-extrabold text-[#b3b0ff]">
              You and Solana
              <br />
              had chemistry
            </h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.65 }}
              className="text-sm text-white/65"
            >
              So, what&apos;s your on-chain status?
            </motion.p>
          </motion.div>
        ) : (
          <motion.div
            key="chem-beat2"
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center"
          >
            <UserAvatar profile={data.xProfile} size="xl" ring className="mb-5" />

            <span
              className="rounded-full px-3 py-1 font-display text-[10px] font-extrabold tracking-[0.16em] text-black uppercase"
              style={{ backgroundColor: data.archetype.accent }}
            >
              {data.archetype.badge}
            </span>

            <h2
              className="mt-4 font-display text-[30px] leading-[1.1] font-black tracking-tight"
              style={{ color: data.archetype.accent }}
            >
              {data.archetype.title}
            </h2>

            <p className="mt-3 max-w-[290px] text-xs leading-relaxed text-white/75">
              {data.archetype.subtitle}
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {data.archetype.traits.map((trait) => (
                <span
                  key={trait}
                  className="rounded-full border border-white/15 bg-black/45 px-3 py-1 text-[11px] font-medium text-white/80 backdrop-blur-md"
                >
                  {trait}
                </span>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============================================================================
 * SLIDE 10: SHAREABLE SUMMARY RECEIPT CARD (Download PNG + Share on X)
 * ============================================================================ */
export function SummaryCardSlide({
  data,
  onRestart,
}: {
  data: WrappedData;
  onRestart: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleDownloadPng() {
    if (!cardRef.current) return;
    setSaving(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2.5,
        backgroundColor: "#111113",
      });
      const link = document.createElement("a");
      link.download = `solana-wrapped-${data.year}-${data.xProfile.handle}.png`;
      link.href = dataUrl;
      link.click();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      console.error("PNG export failed", err);
    } finally {
      setSaving(false);
    }
  }

  function handleShareX() {
    const text = `My ${data.year} Solana Wrapped is in:\n\n• Archetype: ${data.archetype.title}\n• ${data.totalTransactions.toLocaleString()} txs across ${data.activeDays} active days\n• #1 Protocol: ${data.topProtocols[0]?.name || "Solana"}\n• #1 Token: $${data.topToken.symbol}\n\nCheck yours 👇`;
    const url = `https://x.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="flex h-full flex-col items-center justify-center px-5 pt-10 pb-4">
      {/* Exportable Card */}
      <motion.div
        ref={cardRef}
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full overflow-hidden rounded-[26px] border border-white/15 bg-[#131317] p-5 shadow-[0_24px_70px_rgba(0,0,0,0.65)]"
      >
        {/* Subtle iridescent corner glow inside card */}
        <div
          className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full blur-[46px]"
          style={{
            background: `radial-gradient(circle, ${data.archetype.accent}66 0%, transparent 72%)`,
          }}
        />
        <div
          className="pointer-events-none absolute -bottom-16 -left-16 h-44 w-44 rounded-full blur-[46px]"
          style={{
            background: "radial-gradient(circle, rgba(139,136,255,0.45) 0%, transparent 72%)",
          }}
        />

        {/* Identity Row */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <UserAvatar profile={data.xProfile} size="md" ring />
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-extrabold text-white">
                {data.xProfile.displayName}
              </p>
              <p className="truncate text-[11px] text-white/55">
                @{data.xProfile.handle} • {data.solDomain || data.shortWallet}
              </p>
            </div>
          </div>
          <SolanaGlyph className="h-5 w-5 shrink-0 text-[#86ef52]" />
        </div>

        {/* Archetype Banner */}
        <div className="relative z-10 mt-4 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1 text-[10px] font-semibold tracking-wider text-white/50 uppercase">
              <Sparkles className="h-3 w-3" style={{ color: data.archetype.accent }} />
              {data.year} Archetype
            </span>
            <span
              className="rounded-full px-2 py-0.5 text-[9px] font-extrabold text-black"
              style={{ backgroundColor: data.archetype.accent }}
            >
              {data.archetype.badge}
            </span>
          </div>
          <p
            className="mt-1 font-display text-xl font-black tracking-tight"
            style={{ color: data.archetype.accent }}
          >
            {data.archetype.title}
          </p>
        </div>

        {/* Bento Stats Grid */}
        <div className="relative z-10 mt-3 grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-white/10 bg-black/35 p-3">
            <p className="text-[10px] text-white/45 uppercase">Transactions</p>
            <p className="mt-0.5 font-display text-lg font-black text-white tabular-nums">
              {data.totalTransactions.toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/35 p-3">
            <p className="text-[10px] text-white/45 uppercase">Active Days</p>
            <p className="mt-0.5 font-display text-lg font-black text-white tabular-nums">
              {data.activeDays} <span className="text-xs font-normal text-white/45">/ 365</span>
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/35 p-3">
            <p className="text-[10px] text-white/45 uppercase">#1 Protocol</p>
            <p className="mt-0.5 truncate font-display text-base font-extrabold text-[#b3b0ff]">
              {data.topProtocols[0]?.name || "Solana"}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/35 p-3">
            <p className="text-[10px] text-white/45 uppercase">#1 Token</p>
            <p className="mt-0.5 truncate font-display text-base font-extrabold text-[#7ef2c8]">
              ${data.topToken.symbol}
            </p>
          </div>
        </div>

        {/* Footer Strip */}
        <div className="relative z-10 mt-3.5 flex items-center justify-between border-t border-white/10 pt-3 text-[10px] text-white/45">
          <span>Peak: {data.peakHourLabel} UTC</span>
          <span>Fees: {data.totalFeesSol} SOL</span>
          <span className="font-display font-bold text-white/65">SOLANA WRAPPED &apos;{String(data.year).slice(-2)}</span>
        </div>
      </motion.div>

      {/* Action Buttons */}
      <div className="mt-4 flex w-full gap-2.5">
        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={saving}
          className="flex flex-1 items-center justify-center gap-2 rounded-full bg-white py-3 text-xs font-bold text-black transition hover:bg-[#d8ff99] active:scale-[0.98]"
        >
          {saved ? <Check className="h-4 w-4" /> : <Download className="h-4 w-4" />}
          <span>{saving ? "Rendering…" : saved ? "Saved PNG" : "Save PNG"}</span>
        </button>

        <button
          type="button"
          onClick={handleShareX}
          className="flex flex-1 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 py-3 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/20 active:scale-[0.98]"
        >
          <Share2 className="h-4 w-4" />
          <span>Share on X</span>
        </button>
      </div>

      <button
        type="button"
        onClick={onRestart}
        className="mt-3 flex items-center gap-1.5 text-xs font-medium text-white/55 transition hover:text-white"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span>Unwrap another wallet</span>
      </button>
    </div>
  );
}
