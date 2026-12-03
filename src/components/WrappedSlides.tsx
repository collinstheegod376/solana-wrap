"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toPng } from "html-to-image";
import { Download, RotateCcw, Share2, Flame, Sparkles, Check, Hand } from "lucide-react";
import { WrappedData } from "@/lib/types";
import { KineticNumber } from "./KineticNumber";
import { UserAvatar } from "./UserAvatar";

interface SlideProps {
  data: WrappedData;
  onReplay?: () => void;
}

const EASE_SMOOTH: [number, number, number, number] = [0.16, 1, 0.3, 1];

// ---------------------------------------------------------------------------
// SLIDE 1: INTRO — "Buckle up, [name]" (mirrors test.mp4 00:00-00:03)
// ---------------------------------------------------------------------------
export function IntroSlide({ data }: SlideProps) {
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShowHint(true), 1700);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center px-7 text-center">
      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.75, ease: EASE_SMOOTH }}
        className="mb-6"
      >
        <UserAvatar profile={data.xProfile} size="xl" ring />
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, delay: 0.15, ease: EASE_SMOOTH }}
        className="font-display text-[28px] leading-[1.15] font-extrabold tracking-tight text-[#9d98f2]"
      >
        Buckle up, {data.xProfile.displayName}
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.65 }}
        className="mt-3 text-xs font-medium text-white/55"
      >
        @{data.xProfile.handle} • {data.solDomain || data.shortWallet}
      </motion.p>

      <AnimatePresence>
        {showHint && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute bottom-20 flex flex-col items-center gap-2 text-white/75"
          >
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 backdrop-blur-md"
            >
              <Hand className="h-5 w-5 text-white/85" />
            </motion.div>
            <span className="text-xs font-medium tracking-wide text-white/80">Swipe up for more</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// SLIDE 2: NETWORK PULSE — Spinning globe + ticking counter (test.mp4 00:04-00:07)
// ---------------------------------------------------------------------------
export function PulseSlide({ data }: SlideProps) {
  const topPercent = Math.max(1, 100 - data.globalWalletRankPercentile);

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center px-6 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.65, ease: EASE_SMOOTH }}
        className="font-display text-[32px] font-black tracking-tight text-[#a39df5] tabular-nums drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]"
      >
        <KineticNumber startValue={174_015_200} value={174_017_472} durationMs={1800} />
      </motion.div>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.35 }}
        className="mt-2.5 text-sm font-medium text-white/80"
      >
        wallets moved on Solana in {data.year}.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.9 }}
        className="mt-7 rounded-2xl border border-white/12 bg-black/40 px-5 py-3.5 backdrop-blur-md"
      >
        <p className="text-xs text-white/60">You showed up on</p>
        <p className="mt-1 font-display text-xl font-extrabold text-[#b7ff5e]">
          {data.activeDays} days
        </p>
        <p className="mt-0.5 text-[11px] font-medium text-white/65">
          Putting @{data.xProfile.handle} in the <span className="text-white">Top {topPercent}%</span> of Solana.
        </p>
      </motion.div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// SLIDE 3: TIMELINE ROLLER — Date/clock spinner (test.mp4 00:08-00:09)
// ---------------------------------------------------------------------------
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function TimelineSlide({ data }: SlideProps) {
  const [phase, setPhase] = useState<"rolling" | "first" | "peak">("rolling");
  const [displayDate, setDisplayDate] = useState("1 January");
  const [displayTime, setDisplayTime] = useState("00:00");

  useEffect(() => {
    const firstDate = new Date(data.firstTxTimestamp);
    const peakDate = new Date(data.peakDayTimestamp);

    const fmtDate = (d: Date) => `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
    const fmtTime = (d: Date) =>
      `${String(d.getUTCHours()).padStart(2, "0")} : ${String(d.getUTCMinutes()).padStart(2, "0")}`;

    let ticks = 0;
    const roller = setInterval(() => {
      ticks += 1;
      const m = MONTHS[ticks % 12];
      const day = ((ticks * 7) % 28) + 1;
      const hh = String((ticks * 3) % 24).padStart(2, "0");
      const mm = String((ticks * 11) % 60).padStart(2, "0");
      setDisplayDate(`${day} ${m}`);
      setDisplayTime(`${hh} : ${mm}`);

      if (ticks >= 16) {
        clearInterval(roller);
        setDisplayDate(fmtDate(firstDate));
        setDisplayTime(fmtTime(firstDate));
        setPhase("first");
      }
    }, 65);

    const peakTimer = setTimeout(() => {
      setDisplayDate(fmtDate(peakDate));
      setDisplayTime(fmtTime(peakDate));
      setPhase("peak");
    }, 2800);

    return () => {
      clearInterval(roller);
      clearTimeout(peakTimer);
    };
  }, [data.firstTxTimestamp, data.peakDayTimestamp]);

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center px-6 text-center">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-5 flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 backdrop-blur-md"
      >
        <UserAvatar profile={data.xProfile} size="xs" />
        <span className="text-[11px] font-medium text-white/75">
          {phase === "peak" ? "Your wildest day on-chain" : "Let's start at the very beginning"}
        </span>
      </motion.div>

      <motion.div
        key={phase}
        initial={{ opacity: 0.6, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="font-display text-[30px] leading-tight font-black text-[#f4978e]"
      >
        {displayDate}
      </motion.div>

      <div className="mt-1 font-display text-[36px] font-black tracking-wider text-[#f4978e]/90 tabular-nums">
        {displayTime}
      </div>

      <AnimatePresence mode="wait">
        {phase === "first" && (
          <motion.p
            key="first-desc"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mt-5 max-w-[270px] text-xs leading-relaxed text-white/70"
          >
            Your first {data.year} signature: <span className="text-white">{data.firstTxSummary}</span>
          </motion.p>
        )}
        {phase === "peak" && (
          <motion.div
            key="peak-desc"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 rounded-2xl border border-[#f4978e]/30 bg-[#f4978e]/10 px-5 py-3 backdrop-blur-md"
          >
            <p className="font-display text-lg font-extrabold text-white">
              {data.peakDayTxCount} transactions
            </p>
            <p className="mt-0.5 text-[11px] text-white/70">
              fired in a single 24-hour window. Something had you locked in.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// SLIDE 4: THE TALLY — 2-beat reveal + escalating reaction counter (test.mp4 00:10-00:17)
// ---------------------------------------------------------------------------
export function TallySlide({ data }: SlideProps) {
  const [beat, setBeat] = useState<1 | 2>(1);
  const [reaction, setReaction] = useState("Warming up");

  useEffect(() => {
    const t = setTimeout(() => setBeat(2), 1800);
    return () => clearTimeout(t);
  }, []);

  const handleProgress = (ratio: number) => {
    if (ratio < 0.28) setReaction("Nice");
    else if (ratio < 0.62) setReaction("Locked in");
    else if (ratio < 0.9) setReaction("Certified degen");
    else setReaction("Bravo");
  };

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center px-6 text-center">
      <AnimatePresence mode="wait">
        {beat === 1 ? (
          <motion.div
            key="tally-b1"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18, scale: 0.96 }}
            transition={{ duration: 0.5, ease: EASE_SMOOTH }}
          >
            <h2 className="font-display text-[26px] leading-[1.18] font-extrabold text-[#dce87a]">
              You signed a lot
              <br />
              this year
            </h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.65 }}
              className="mt-3 text-sm font-medium text-[#dce87a]/80"
            >
              We kept a tally.
            </motion.p>
          </motion.div>
        ) : (
          <motion.div
            key="tally-b2"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: EASE_SMOOTH }}
            className="flex flex-col items-center"
          >
            <motion.span
              key={reaction}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-3 text-xs font-semibold tracking-wide text-[#9f9cf5]"
            >
              {reaction}
            </motion.span>

            <KineticNumber
              value={data.totalTransactions}
              durationMs={1900}
              onProgress={handleProgress}
              className="font-display text-[54px] leading-none font-black tracking-tight text-[#9d98f2] tabular-nums"
            />

            <p className="mt-3 font-display text-sm font-bold text-[#9d98f2]/90">
              transactions signed
            </p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.4 }}
              className="mt-7 flex items-center gap-4 text-xs text-white/65"
            >
              <span>
                <strong className="text-white">{data.totalSwaps.toLocaleString()}</strong> swaps
              </span>
              <span className="h-1 w-1 rounded-full bg-white/30" />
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

// ---------------------------------------------------------------------------
// SLIDE 5: ON-CHAIN CLOCK & STREAK — "When do you really trade?" (test.mp4 00:18-00:22)
// ---------------------------------------------------------------------------
export function ClockSlide({ data }: SlideProps) {
  const [beat, setBeat] = useState<1 | 2>(1);

  useEffect(() => {
    const t = setTimeout(() => setBeat(2), 1800);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center px-6 text-center">
      <AnimatePresence mode="wait">
        {beat === 1 ? (
          <motion.div
            key="clock-b1"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.5, ease: EASE_SMOOTH }}
          >
            <h2 className="font-display text-[25px] leading-[1.2] font-extrabold text-[#9b96f2]">
              When are you really
              <br />
              awake, {data.xProfile.displayName}?
            </h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.65 }}
              className="mt-3 text-xs font-medium text-white/60"
            >
              Like, deep inside the mempool?
            </motion.p>
          </motion.div>
        ) : (
          <motion.div
            key="clock-b2"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: EASE_SMOOTH }}
            className="flex flex-col items-center"
          >
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#9b96f2]">
              Your peak hour (UTC)
            </p>
            <div className="font-display text-[52px] leading-none font-black tracking-tight text-[#9d98f2]">
              {data.peakHourLabel}
            </div>
            <p className="mt-4 font-display text-sm font-bold text-[#b7ff5e]">
              {data.clockPersona}
            </p>
            <p className="mt-2 max-w-[260px] text-xs leading-relaxed text-white/65">
              Your longest daily on-chain streak lasted{" "}
              <span className="font-semibold text-white">{data.longestStreakDays} days straight</span>.
              Sleep is optional when blocks hit every 400ms.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// SLIDE 6: TOP PROTOCOLS — Hairline-ruled Top 5 editorial list (test.mp4 00:23-00:26)
// ---------------------------------------------------------------------------
export function ProtocolsSlide({ data }: SlideProps) {
  const [beat, setBeat] = useState<1 | 2>(1);

  useEffect(() => {
    const t = setTimeout(() => setBeat(2), 1850);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="relative flex h-full w-full flex-col justify-center px-6">
      <AnimatePresence mode="wait">
        {beat === 1 ? (
          <motion.div
            key="proto-b1"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.5, ease: EASE_SMOOTH }}
            className="text-center"
          >
            <h2 className="font-display text-[24px] leading-[1.2] font-extrabold text-[#e88378]">
              You jumped between
              <br />
              {data.uniqueProtocols} protocols
            </h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.65 }}
              className="mt-3 text-xs font-medium text-[#e88378]/80"
            >
              Your Phantom popup must be exhausted.
            </motion.p>
          </motion.div>
        ) : (
          <motion.div
            key="proto-b2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45 }}
            className="w-full"
          >
            <p className="mb-4 text-center font-display text-xs font-bold uppercase tracking-[0.18em] text-[#e88378]">
              Your top protocols
            </p>

            <div className="divide-y divide-[#e88378]/35 border-y border-[#e88378]/35">
              {data.topProtocols.slice(0, 5).map((proto, idx) => (
                <motion.div
                  key={proto.id}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.11, duration: 0.45, ease: EASE_SMOOTH }}
                  className="flex items-center justify-between py-3.5"
                >
                  <div className="flex items-baseline gap-3.5 min-w-0">
                    <span className="w-4 font-display text-sm font-bold text-[#e88378]/70">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`truncate font-display font-extrabold tracking-tight ${
                          idx === 0 ? "text-[22px] text-white" : "text-[18px] text-[#e88378]"
                        }`}
                      >
                        {proto.name}
                      </p>
                      <p className="text-[11px] text-white/45">{proto.category}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 pl-2">
                    <p className="font-display text-xs font-bold text-white/90 tabular-nums">
                      {proto.count.toLocaleString()}
                    </p>
                    <p className="text-[10px] text-white/45">{proto.share}%</p>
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

// ---------------------------------------------------------------------------
// SLIDE 7: TOKEN OBSESSION — Top token + SOL volume moved
// ---------------------------------------------------------------------------
export function TokensSlide({ data }: SlideProps) {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center px-6 text-center">
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-xs font-semibold uppercase tracking-[0.2em] text-[#72f5c8]"
      >
        Token Obsession
      </motion.p>

      <motion.h2
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12 }}
        className="mt-2 font-display text-[22px] font-extrabold text-white"
      >
        You touched <span className="text-[#b7ff5e]">{data.uniqueTokens}</span> unique tokens
      </motion.h2>

      <motion.div
        initial={{ scale: 0.88, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.6, ease: EASE_SMOOTH }}
        className="mt-6 w-full rounded-3xl border border-white/12 bg-black/45 p-5 backdrop-blur-md"
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/50">
          #1 Most Traded Ticker
        </p>
        <p className="mt-1.5 font-display text-[38px] leading-none font-black text-[#b7ff5e]">
          ${data.topToken.symbol}
        </p>
        <p className="mt-2 text-xs text-white/65">
          Appeared in <span className="font-semibold text-white">{data.topToken.txCount}</span> of your transactions
        </p>

        <div className="mt-4 flex flex-wrap justify-center gap-1.5">
          {data.topTokens.slice(1, 5).map((t) => (
            <span
              key={t.mint}
              className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-white/75"
            >
              ${t.symbol}
            </span>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55 }}
        className="mt-4 grid w-full grid-cols-2 gap-3"
      >
        <div className="rounded-2xl border border-white/10 bg-black/35 p-3.5 backdrop-blur-md">
          <p className="text-[10px] uppercase tracking-wider text-white/50">SOL Moved</p>
          <p className="mt-1 font-display text-lg font-extrabold text-white">
            <KineticNumber value={data.solVolumeMoved} decimals={1} /> SOL
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-black/35 p-3.5 backdrop-blur-md">
          <p className="text-[10px] uppercase tracking-wider text-white/50">Biggest Move</p>
          <p className="mt-1 font-display text-lg font-extrabold text-[#72f5c8]">
            {data.biggestTxSol.toLocaleString()} SOL
          </p>
        </div>
      </motion.div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// SLIDE 8: INFLOWS — Total SOL, USDC & USDT received this year
// ---------------------------------------------------------------------------
export function InflowsSlide({ data }: SlideProps) {
  const [beat, setBeat] = useState<1 | 2>(1);

  useEffect(() => {
    const t = setTimeout(() => setBeat(2), 1750);
    return () => clearTimeout(t);
  }, []);

  const inflows = [
    {
      symbol: "SOL",
      label: "Solana Received",
      amount: data.receivedSol,
      decimals: 2,
      prefix: "",
      suffix: " SOL",
      accent: "#b7ff5e",
      badgeBg: "bg-[#b7ff5e]/15 text-[#b7ff5e] border-[#b7ff5e]/30",
    },
    {
      symbol: "USDC",
      label: "USD Coin Received",
      amount: data.receivedUsdc,
      decimals: 2,
      prefix: "$",
      suffix: "",
      accent: "#60a5fa",
      badgeBg: "bg-[#60a5fa]/15 text-[#93c5fd] border-[#60a5fa]/30",
    },
    {
      symbol: "USDT",
      label: "Tether Received",
      amount: data.receivedUsdt,
      decimals: 2,
      prefix: "$",
      suffix: "",
      accent: "#34d399",
      badgeBg: "bg-[#34d399]/15 text-[#6ee7b7] border-[#34d399]/30",
    },
  ];

  const totalStables = data.receivedUsdc + data.receivedUsdt;

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center px-6 text-center">
      <AnimatePresence mode="wait">
        {beat === 1 ? (
          <motion.div
            key="inflows-b1"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.5, ease: EASE_SMOOTH }}
          >
            <h2 className="font-display text-[26px] leading-[1.18] font-extrabold text-[#b7ff5e]">
              Let&apos;s talk inflows,
              <br />
              {data.xProfile.displayName}
            </h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="mt-3 text-xs font-medium text-white/65"
            >
              Everything that landed in your wallet in {data.year}.
            </motion.p>
          </motion.div>
        ) : (
          <motion.div
            key="inflows-b2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45 }}
            className="w-full"
          >
            <p className="mb-5 font-display text-xs font-bold uppercase tracking-[0.18em] text-[#b7ff5e]">
              Total Received in {data.year}
            </p>

            <div className="space-y-3">
              {inflows.map((item, idx) => (
                <motion.div
                  key={item.symbol}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.14, duration: 0.5, ease: EASE_SMOOTH }}
                  className="flex items-center justify-between rounded-2xl border border-white/12 bg-black/45 px-4 py-4 backdrop-blur-md"
                >
                  <div className="flex items-center gap-3 text-left">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-xl border font-display text-[11px] font-black ${item.badgeBg}`}
                    >
                      {item.symbol}
                    </span>
                    <div>
                      <p className="font-display text-sm font-extrabold text-white">{item.symbol}</p>
                      <p className="text-[11px] text-white/50">{item.label}</p>
                    </div>
                  </div>
                  <div
                    className="font-display text-lg font-black tabular-nums"
                    style={{ color: item.accent }}
                  >
                    <KineticNumber
                      value={item.amount}
                      decimals={item.decimals}
                      prefix={item.prefix}
                      suffix={item.suffix}
                      durationMs={1500}
                    />
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.85 }}
              className="mt-5 text-xs text-white/55"
            >
              Combined stablecoins received:{" "}
              <span className="font-semibold text-white">
                ${totalStables.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// SLIDE 9: GAS & PAIN — Fees burned, failed txs, graveyard
// ---------------------------------------------------------------------------
export function GasPainSlide({ data }: SlideProps) {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center px-6 text-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-400/30 bg-rose-500/15 text-rose-300"
      >
        <Flame className="h-6 w-6" />
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-300"
      >
        Gas, Slippage &amp; Scars
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="mt-3 font-display text-[44px] leading-none font-black text-rose-300 tabular-nums"
      >
        <KineticNumber value={data.totalFeesSol} decimals={2} suffix=" SOL" />
      </motion.div>
      <p className="mt-2 text-xs text-white/65">burned on network &amp; priority fees</p>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
        className="mt-7 w-full space-y-2.5"
      >
        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/40 px-4 py-3.5 backdrop-blur-md">
          <div className="text-left">
            <p className="text-xs font-semibold text-white">Failed Transactions</p>
            <p className="text-[11px] text-white/50">Slippage &amp; congested blocks claimed these</p>
          </div>
          <span className="font-display text-lg font-extrabold text-rose-300">
            {data.failedTransactions}
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/40 px-4 py-3.5 backdrop-blur-md">
          <div className="text-left">
            <p className="text-xs font-semibold text-white">Memecoin Graveyard</p>
            <p className="text-[11px] text-white/50">Tokens left resting in peace</p>
          </div>
          <span className="font-display text-lg font-extrabold text-orange-300">
            {data.graveyardTokenCount}
          </span>
        </div>
      </motion.div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// SLIDE 9: CHEMISTRY / ARCHETYPE — Floating charms + X PFP reveal (test.mp4 00:27-00:28)
// ---------------------------------------------------------------------------
export function ArchetypeSlide({ data }: SlideProps) {
  const [beat, setBeat] = useState<1 | 2>(1);

  useEffect(() => {
    const t = setTimeout(() => setBeat(2), 1900);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center px-6 text-center">
      <AnimatePresence mode="wait">
        {beat === 1 ? (
          <motion.div
            key="arch-b1"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.55, ease: EASE_SMOOTH }}
          >
            <h2 className="font-display text-[25px] leading-[1.2] font-extrabold text-[#a7a3ff]">
              You and Solana
              <br />
              had chemistry
            </h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="mt-3 text-xs font-medium text-white/65"
            >
              So, what&apos;s your on-chain status?
            </motion.p>
          </motion.div>
        ) : (
          <motion.div
            key="arch-b2"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: EASE_SMOOTH }}
            className="flex flex-col items-center"
          >
            <UserAvatar profile={data.xProfile} size="xl" ring className="mb-4" />

            <span
              className="rounded-full px-3 py-1 font-display text-[10px] font-bold tracking-[0.16em] text-[#111113]"
              style={{ backgroundColor: data.archetype.accent }}
            >
              {data.archetype.badge}
            </span>

            <h2
              className="mt-3.5 font-display text-[28px] leading-tight font-black"
              style={{ color: data.archetype.accent }}
            >
              {data.archetype.title}
            </h2>

            <p className="mt-2.5 max-w-[270px] text-xs leading-relaxed text-white/75">
              {data.archetype.subtitle}
            </p>

            <div className="mt-5 flex flex-wrap justify-center gap-1.5">
              {data.archetype.traits.map((trait) => (
                <span
                  key={trait}
                  className="rounded-full border border-white/15 bg-black/45 px-3 py-1 text-[11px] font-medium text-white/85 backdrop-blur-md"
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

// ---------------------------------------------------------------------------
// SLIDE 10: SHAREABLE RECEIPT CARD — Download PNG + Share on X
// ---------------------------------------------------------------------------
export function ReceiptSlide({ data, onReplay }: SlideProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const handleDownloadPng = async () => {
    if (!cardRef.current || downloading) return;
    setDownloading(true);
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
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 2500);
    } catch {
      // Fallback: ignore if browser blocks canvas
    } finally {
      setDownloading(false);
    }
  };

  const handleShareX = () => {
    const text = [
      `My ${data.year} Solana Wrapped is in ✦`,
      ``,
      `Archetype: ${data.archetype.title} (${data.archetype.badge})`,
      `Transactions: ${data.totalTransactions.toLocaleString()}`,
      `Top App: ${data.topProtocols[0]?.name || "Solana"}`,
      `#1 Token: $${data.topToken.symbol}`,
      `Peak Hour: ${data.peakHourLabel} UTC`,
      ``,
      `#SolanaWrapped`,
    ].join("\n");

    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center px-5 py-14">
      {/* Captureable Summary Card */}
      <motion.div
        ref={cardRef}
        initial={{ opacity: 0, y: 18, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: EASE_SMOOTH }}
        className="relative w-full overflow-hidden rounded-3xl border border-white/15 bg-[#141418] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
      >
        {/* Subtle iridescent corner sheen inside the exported card */}
        <div
          className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full blur-[45px]"
          style={{
            background: `radial-gradient(circle, ${data.archetype.accent}55, transparent 70%)`,
          }}
        />
        <div
          className="pointer-events-none absolute -bottom-16 -left-16 h-44 w-44 rounded-full blur-[45px]"
          style={{
            background: "radial-gradient(circle, rgba(139,136,255,0.35), transparent 70%)",
          }}
        />

        {/* Identity Row */}
        <div className="relative z-10 flex items-center justify-between gap-3">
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
          <span className="shrink-0 rounded-full border border-white/15 bg-white/5 px-2 py-0.5 font-display text-[10px] font-bold text-white/80">
            {data.year}
          </span>
        </div>

        {/* Archetype Banner */}
        <div className="relative z-10 mt-4 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">
              On-Chain Persona
            </p>
            <p
              className="font-display text-base font-black"
              style={{ color: data.archetype.accent }}
            >
              {data.archetype.title}
            </p>
          </div>
          <Sparkles className="h-5 w-5" style={{ color: data.archetype.accent }} />
        </div>

        {/* 2x2 Bento Stats */}
        <div className="relative z-10 mt-3 grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-white/10 bg-black/35 p-3">
            <p className="text-[10px] uppercase tracking-wider text-white/45">Transactions</p>
            <p className="mt-1 font-display text-lg font-extrabold text-white tabular-nums">
              {data.totalTransactions.toLocaleString()}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/35 p-3">
            <p className="text-[10px] uppercase tracking-wider text-white/45">Top Protocol</p>
            <p className="mt-1 truncate font-display text-lg font-extrabold text-[#a7a3ff]">
              {data.topProtocols[0]?.name || "Solana"}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/35 p-3">
            <p className="text-[10px] uppercase tracking-wider text-white/45">#1 Token</p>
            <p className="mt-1 truncate font-display text-lg font-extrabold text-[#b7ff5e]">
              ${data.topToken.symbol}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/35 p-3">
            <p className="text-[10px] uppercase tracking-wider text-white/45">Peak Hour</p>
            <p className="mt-1 font-display text-lg font-extrabold text-[#f4978e]">
              {data.peakHourLabel}
            </p>
          </div>
        </div>

        {/* Footer Strip */}
        <div className="relative z-10 mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[10px] text-white/45">
          <span className="font-display font-bold tracking-wider uppercase text-white/70">
            SOLANA WRAPPED
          </span>
          <span>
            {data.activeDays} active days • {data.totalFeesSol} SOL gas
          </span>
        </div>
      </motion.div>

      {/* Action Buttons */}
      <div className="mt-4 flex w-full gap-2.5">
        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={downloading}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-white py-3 font-display text-xs font-bold text-[#111113] transition hover:bg-[#e5e4ff] active:scale-[0.98] cursor-pointer"
        >
          {downloaded ? <Check className="h-4 w-4 text-emerald-600" /> : <Download className="h-4 w-4" />}
          <span>{downloaded ? "Saved PNG" : downloading ? "Saving…" : "Save Card"}</span>
        </button>

        <button
          type="button"
          onClick={handleShareX}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/10 py-3 font-display text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/15 active:scale-[0.98] cursor-pointer"
        >
          <Share2 className="h-4 w-4" />
          <span>Share on X</span>
        </button>
      </div>

      {onReplay && (
        <button
          type="button"
          onClick={onReplay}
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-white/50 transition hover:text-white cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Wrap another wallet</span>
        </button>
      )}
    </div>
  );
}
