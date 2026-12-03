"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Loader2, Sparkles, Wallet, AtSign } from "lucide-react";
import { DEMO_PRESETS } from "@/lib/demo-data";
import { soundEngine } from "@/lib/sound";
import { WrappedData, XProfile } from "@/lib/types";
import { ThermalBackdrop } from "./ThermalBackdrop";
import { UserAvatar } from "./UserAvatar";

interface EntryScreenProps {
  onComplete: (data: WrappedData) => void;
}

export function EntryScreen({ onComplete }: EntryScreenProps) {
  const [walletInput, setWalletInput] = useState("");
  const [xInput, setXInput] = useState("");
  const [xPreview, setXPreview] = useState<XProfile | null>(null);
  const [fetchingX, setFetchingX] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("Connecting to Solana…");
  const [error, setError] = useState<string | null>(null);

  // Live debounced X profile lookup when user enters their X handle
  useEffect(() => {
    const cleaned = xInput.trim();
    if (!cleaned) {
      setXPreview(null);
      return;
    }

    const timer = setTimeout(async () => {
      setFetchingX(true);
      try {
        const res = await fetch(`/api/x-profile?handle=${encodeURIComponent(cleaned)}`);
        if (res.ok) {
          const data: XProfile = await res.json();
          setXPreview(data);
        } else {
          setXPreview(null);
        }
      } catch {
        setXPreview(null);
      } finally {
        setFetchingX(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [xInput]);

  async function resolveXProfileIfNeeded(fallbackHandle?: string): Promise<XProfile | undefined> {
    if (xPreview) return xPreview;
    const target = xInput.trim() || fallbackHandle;
    if (!target) return undefined;
    try {
      const res = await fetch(`/api/x-profile?handle=${encodeURIComponent(target)}`);
      if (res.ok) return await res.json();
    } catch {
      // ignore
    }
    return undefined;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!walletInput.trim()) {
      setError("Drop a Solana wallet address or .sol domain first.");
      return;
    }

    setLoading(true);
    setLoadingText("Pulling X profile & resolving wallet…");
    soundEngine.startMusic();

    try {
      const resolvedX = await resolveXProfileIfNeeded();
      setLoadingText("Scanning your 2026 Solana transactions…");

      const res = await fetch("/api/wrap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wallet: walletInput.trim(),
          xProfile: resolvedX,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Could not unwrap this wallet.");
      }

      onComplete(json as WrappedData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDemo(presetId: string, presetXHandle: string) {
    setError(null);
    setLoading(true);
    setLoadingText("Preparing your Wrapped story…");
    soundEngine.startMusic();

    try {
      const resolvedX = await resolveXProfileIfNeeded(presetXHandle);
      const res = await fetch("/api/wrap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          demoId: presetId,
          xProfile: resolvedX,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load demo.");
      onComplete(json as WrappedData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Demo failed to load.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden px-6 py-8">
      <ThermalBackdrop variant="ripples" />

      {/* Header Mark */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SolanaGlyph className="h-5 w-5 text-[#86ef52]" />
          <span className="font-display text-xs font-bold tracking-[0.18em] text-white/80 uppercase">
            SOLANA WRAPPED
          </span>
        </div>
        <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-white/70">
          2026
        </span>
      </div>

      {/* Main Content */}
      <div className="relative z-10 my-auto flex flex-col gap-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-2.5"
        >
          <h1 className="font-display text-[32px] leading-[1.08] font-extrabold tracking-tight text-[#b3b0ff]">
            Your year
            <br />
            <span className="text-white">on Solana.</span>
          </h1>
          <p className="text-sm leading-relaxed text-white/65">
            Drop your wallet address and X handle. We&apos;ll pull your PFP, scan your 2026 blocks,
            and turn it into a story.
          </p>
        </motion.div>

        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-3"
        >
          {/* Wallet Input */}
          <div className="group relative">
            <Wallet className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-white/40 transition-colors group-focus-within:text-[#86ef52]" />
            <input
              type="text"
              value={walletInput}
              onChange={(e) => setWalletInput(e.target.value)}
              placeholder="Solana address or toly.sol"
              disabled={loading}
              className="w-full rounded-2xl border border-white/12 bg-black/45 py-3.5 pr-4 pl-10 text-sm text-white placeholder:text-white/35 backdrop-blur-md transition focus:border-[#86ef52]/60 focus:bg-black/65 focus:outline-none"
            />
          </div>

          {/* X Handle Input + Live PFP Preview */}
          <div className="group relative">
            <AtSign className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-white/40 transition-colors group-focus-within:text-[#b3b0ff]" />
            <input
              type="text"
              value={xInput}
              onChange={(e) => setXInput(e.target.value)}
              placeholder="X handle (e.g. @solana or x.com/...)"
              disabled={loading}
              className="w-full rounded-2xl border border-white/12 bg-black/45 py-3.5 pr-12 pl-10 text-sm text-white placeholder:text-white/35 backdrop-blur-md transition focus:border-[#b3b0ff]/60 focus:bg-black/65 focus:outline-none"
            />
            <div className="absolute top-1/2 right-2.5 -translate-y-1/2">
              {fetchingX ? (
                <Loader2 className="h-4 w-4 animate-spin text-white/50" />
              ) : xPreview ? (
                <UserAvatar profile={xPreview} size="xs" ring />
              ) : null}
            </div>
          </div>

          {xPreview && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2"
            >
              <UserAvatar profile={xPreview} size="sm" ring />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">{xPreview.displayName}</p>
                <p className="truncate text-[11px] text-white/55">@{xPreview.handle}</p>
              </div>
              <span className="rounded-full bg-[#86ef52]/15 px-2 py-0.5 text-[10px] font-semibold text-[#86ef52]">
                PFP Ready
              </span>
            </motion.div>
          )}

          {error && (
            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-white py-3.5 text-sm font-bold text-black transition hover:bg-[#e8ffbe] active:scale-[0.98] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{loadingText}</span>
              </>
            ) : (
              <>
                <span>Unwrap My Year</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </motion.form>

        {/* Demo Presets */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.22 }}
          className="space-y-2.5 pt-2"
        >
          <div className="flex items-center gap-1.5 text-[11px] font-medium tracking-wider text-white/45 uppercase">
            <Sparkles className="h-3 w-3 text-[#86ef52]" />
            <span>Or preview with a demo wallet</span>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {DEMO_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                disabled={loading}
                onClick={() => handleDemo(preset.id, preset.xHandle)}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-left transition hover:border-white/25 hover:bg-white/[0.07] active:scale-[0.99] disabled:opacity-50"
              >
                <div>
                  <p className="text-xs font-semibold text-white">{preset.label}</p>
                  <p className="text-[11px] text-white/50">{preset.tagline}</p>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-white/40" />
              </button>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Footer note */}
      <p className="relative z-10 text-center text-[11px] text-white/35">
        Read-only on-chain analysis • Never connects or signs transactions
      </p>
    </div>
  );
}

export function SolanaGlyph({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 397.7 311.7" fill="currentColor" className={className} aria-hidden="true">
      <path d="M64.6 237.9c2.4-2.4 5.7-3.8 9.2-3.8h317.4c5.8 0 8.7 7 4.6 11.1l-62.7 62.7c-2.4 2.4-5.7 3.8-9.2 3.8H6.5c-5.8 0-8.7-7-4.6-11.1l62.7-62.7z" />
      <path d="M64.6 3.8C67.1 1.4 70.4 0 73.8 0h317.4c5.8 0 8.7 7 4.6 11.1l-62.7 62.7c-2.4 2.4-5.7 3.8-9.2 3.8H6.5c-5.8 0-8.7-7-4.6-11.1L64.6 3.8z" />
      <path d="M333.1 120.1c-2.4-2.4-5.7-3.8-9.2-3.8H6.5c-5.8 0-8.7 7-4.6 11.1l62.7 62.7c2.4 2.4 5.7 3.8 9.2 3.8h317.4c5.8 0 8.7-7 4.6-11.1l-62.7-62.7z" />
    </svg>
  );
}
