"use client";

import React from "react";
import { motion } from "framer-motion";

export type BackdropVariant =
  | "ripples"
  | "globe"
  | "roller"
  | "diagonal"
  | "clock"
  | "aurora"
  | "tokens"
  | "crimson"
  | "chemistry"
  | "receipt";

interface ThermalBackdropProps {
  variant: BackdropVariant;
}

export function ThermalBackdrop({ variant }: ThermalBackdropProps) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#121214]">
      {/* Ripples & Clock: symmetric top & bottom glowing thermal arcs (exact test.mp4 00:00 & 00:21 vibe) */}
      {(variant === "ripples" || variant === "clock" || variant === "globe") && (
        <>
          <div
            className="animate-thermal-top absolute -top-24 left-1/2 h-[300px] w-[140%] -translate-x-1/2 blur-[26px]"
            style={{
              background:
                "repeating-radial-gradient(ellipse 60% 42% at 50% 10%, #86ef52 0px, #4f46e5 22px, #121214 44px, #8b88ff 64px, #121214 88px)",
              maskImage: "radial-gradient(ellipse 55% 75% at 50% 15%, black 15%, transparent 72%)",
              WebkitMaskImage: "radial-gradient(ellipse 55% 75% at 50% 15%, black 15%, transparent 72%)",
            }}
          />
          <div
            className="animate-thermal-bottom absolute -bottom-24 left-1/2 h-[300px] w-[140%] -translate-x-1/2 blur-[26px]"
            style={{
              background:
                "repeating-radial-gradient(ellipse 60% 42% at 50% 90%, #86ef52 0px, #4f46e5 22px, #121214 44px, #8b88ff 64px, #121214 88px)",
              maskImage: "radial-gradient(ellipse 55% 75% at 50% 85%, black 15%, transparent 72%)",
              WebkitMaskImage: "radial-gradient(ellipse 55% 75% at 50% 85%, black 15%, transparent 72%)",
            }}
          />
        </>
      )}

      {/* Globe: centered iridescent rotating thermal planet (test.mp4 00:04) */}
      {variant === "globe" && (
        <motion.div
          initial={{ scale: 0.72, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.52 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full overflow-hidden shadow-[0_0_80px_rgba(134,239,82,0.22)]"
        >
          <div
            className="animate-spin-slow h-full w-full rounded-full blur-[6px]"
            style={{
              background:
                "conic-gradient(from 0deg, #1b1d2b, #86ef52, #6366f1, #141418, #7dd3fc, #a78bfa, #1b1d2b)",
            }}
          />
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                "radial-gradient(circle at 35% 30%, transparent 25%, rgba(18,18,20,0.82) 78%)",
            }}
          />
        </motion.div>
      )}

      {/* Roller: warm atmospheric rose/violet corner glow */}
      {variant === "roller" && (
        <>
          <div
            className="animate-thermal-top absolute -top-28 -left-24 h-80 w-80 rounded-full blur-[60px]"
            style={{
              background: "radial-gradient(circle, rgba(244,114,100,0.55) 0%, rgba(139,92,246,0.35) 50%, transparent 75%)",
            }}
          />
          <div
            className="animate-thermal-bottom absolute -bottom-28 -right-24 h-96 w-96 rounded-full blur-[70px]"
            style={{
              background: "radial-gradient(circle, rgba(167,139,250,0.5) 0%, rgba(244,114,100,0.3) 50%, transparent 75%)",
            }}
          />
        </>
      )}

      {/* Diagonal: sweeping oil-slick thermal ribbons (test.mp4 00:11-00:17) */}
      {variant === "diagonal" && (
        <>
          <div
            className="animate-diagonal-sweep absolute -top-16 -left-20 h-56 w-[150%] blur-[22px]"
            style={{
              background:
                "linear-gradient(90deg, transparent 5%, #86ef52 20%, #f87171 38%, #60a5fa 55%, #a78bfa 72%, transparent 90%)",
              opacity: 0.72,
            }}
          />
          <div
            className="animate-diagonal-sweep absolute -bottom-16 -right-20 h-64 w-[150%] blur-[24px]"
            style={{
              background:
                "linear-gradient(90deg, transparent 5%, #4ade80 22%, #fb7185 45%, #818cf8 68%, transparent 92%)",
              opacity: 0.75,
              animationDelay: "-4s",
            }}
          />
        </>
      )}

      {/* Aurora & Tokens: rainbow thermal arcs top & bottom (test.mp4 00:23-00:26) */}
      {(variant === "aurora" || variant === "tokens") && (
        <>
          <div
            className="animate-thermal-top absolute -top-32 left-1/2 h-72 w-[155%] -translate-x-1/2 rounded-[100%] blur-[20px]"
            style={{
              background:
                variant === "aurora"
                  ? "radial-gradient(ellipse at 50% 0%, transparent 32%, #f87171 48%, #4ade80 58%, #38bdf8 66%, transparent 78%)"
                  : "radial-gradient(ellipse at 50% 0%, transparent 32%, #a78bfa 48%, #2dd4bf 58%, #bef264 66%, transparent 78%)",
              opacity: 0.85,
            }}
          />
          <div
            className="animate-thermal-bottom absolute -bottom-32 left-1/2 h-72 w-[155%] -translate-x-1/2 rounded-[100%] blur-[20px]"
            style={{
              background:
                variant === "aurora"
                  ? "radial-gradient(ellipse at 50% 100%, transparent 32%, #f87171 48%, #4ade80 58%, #818cf8 66%, transparent 78%)"
                  : "radial-gradient(ellipse at 50% 100%, transparent 32%, #2dd4bf 48%, #818cf8 58%, #bef264 66%, transparent 78%)",
              opacity: 0.85,
            }}
          />
        </>
      )}

      {/* Crimson: Gas & Pain thermal heat signature */}
      {variant === "crimson" && (
        <>
          <div
            className="animate-thermal-top absolute -top-24 left-1/2 h-72 w-[140%] -translate-x-1/2 blur-[32px]"
            style={{
              background:
                "radial-gradient(ellipse at 50% 20%, rgba(251,113,133,0.7) 0%, rgba(239,68,68,0.35) 45%, transparent 75%)",
            }}
          />
          <div
            className="animate-thermal-bottom absolute -bottom-24 left-1/2 h-72 w-[140%] -translate-x-1/2 blur-[34px]"
            style={{
              background:
                "radial-gradient(ellipse at 50% 80%, rgba(249,115,22,0.55) 0%, rgba(244,63,94,0.35) 45%, transparent 75%)",
            }}
          />
        </>
      )}

      {/* Chemistry: holographic iridescent floating charms & aura (test.mp4 00:27) */}
      {variant === "chemistry" && (
        <>
          <div
            className="absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[90px]"
            style={{
              background:
                "conic-gradient(from 90deg, rgba(167,139,250,0.35), rgba(74,222,128,0.28), rgba(248,113,113,0.3), rgba(56,189,248,0.32), rgba(167,139,250,0.35))",
            }}
          />
          <svg
            viewBox="0 0 100 100"
            className="animate-float-gentle absolute top-14 -left-4 h-24 w-24 opacity-85 drop-shadow-[0_12px_24px_rgba(0,0,0,0.6)]"
          >
            <defs>
              <linearGradient id="irid1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#60a5fa" />
                <stop offset="35%" stopColor="#a78bfa" />
                <stop offset="68%" stopColor="#fb7185" />
                <stop offset="100%" stopColor="#86ef52" />
              </linearGradient>
            </defs>
            <polygon points="50,6 92,42 50,94 8,42" fill="url(#irid1)" stroke="rgba(255,255,255,0.45)" strokeWidth="2" />
            <polygon points="50,6 70,42 50,94 30,42" fill="rgba(255,255,255,0.18)" />
          </svg>
          <svg
            viewBox="0 0 100 100"
            className="animate-float-gentle absolute top-16 right-2 h-20 w-20 opacity-85 drop-shadow-[0_12px_24px_rgba(0,0,0,0.6)]"
            style={{ animationDelay: "-2s" }}
          >
            <defs>
              <linearGradient id="irid2" x1="100%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#bef264" />
                <stop offset="50%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#f472b6" />
              </linearGradient>
            </defs>
            <path
              d="M50 6 L61 39 L94 50 L61 61 L50 94 L39 61 L6 50 L39 39 Z"
              fill="url(#irid2)"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="2"
            />
          </svg>
          <svg
            viewBox="0 0 100 100"
            className="animate-float-gentle absolute bottom-20 left-3 h-20 w-20 opacity-80"
            style={{ animationDelay: "-3.2s" }}
          >
            <circle cx="50" cy="50" r="34" fill="none" stroke="url(#irid1)" strokeWidth="14" />
          </svg>
          <svg
            viewBox="0 0 100 100"
            className="animate-float-gentle absolute bottom-16 right-4 h-24 w-24 opacity-85"
            style={{ animationDelay: "-1.2s" }}
          >
            <polygon
              points="58,6 18,56 48,56 38,94 82,42 52,42"
              fill="url(#irid2)"
              stroke="rgba(255,255,255,0.4)"
              strokeWidth="2"
            />
          </svg>
        </>
      )}

      {/* Receipt: subtle dark iridescent halo */}
      {variant === "receipt" && (
        <div
          className="absolute left-1/2 top-1/2 h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[110px]"
          style={{
            background:
              "radial-gradient(circle, rgba(139,136,255,0.28) 0%, rgba(134,239,82,0.16) 45%, transparent 72%)",
          }}
        />
      )}

      {/* Universal film grain overlay */}
      <div className="film-grain absolute inset-0 opacity-[0.22] mix-blend-overlay" />
    </div>
  );
}
