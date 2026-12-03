"use client";

import React, { useEffect, useState } from "react";

interface KineticNumberProps {
  value: number;
  durationMs?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  onProgress?: (ratio: number) => void;
}

export function KineticNumber({
  value,
  durationMs = 1700,
  decimals = 0,
  prefix = "",
  suffix = "",
  className = "",
  onProgress,
}: KineticNumberProps) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const raw = Math.min(1, elapsed / durationMs);
      // Ease-out quart for snappy launch and silky settle
      const eased = 1 - Math.pow(1 - raw, 4);
      setDisplay(value * eased);
      onProgress?.(raw);

      if (raw < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, durationMs, onProgress]);

  const formatted =
    decimals > 0
      ? display.toLocaleString(undefined, {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })
      : Math.round(display).toLocaleString();

  return (
    <span className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
