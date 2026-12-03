"use client";

import React, { useEffect, useRef, useState } from "react";

interface KineticNumberProps {
  value: number;
  startValue?: number;
  durationMs?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  onProgress?: (ratio: number) => void;
}

export function KineticNumber({
  value,
  startValue = 0,
  durationMs = 1700,
  decimals = 0,
  prefix = "",
  suffix = "",
  className = "",
  onProgress,
}: KineticNumberProps) {
  const [display, setDisplay] = useState(startValue);
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    const delta = value - startValue;

    const tick = (now: number) => {
      const elapsed = now - start;
      const raw = Math.min(1, elapsed / durationMs);
      // Ease-out quart for snappy launch and silky settle
      const eased = 1 - Math.pow(1 - raw, 4);
      setDisplay(startValue + delta * eased);
      onProgressRef.current?.(raw);

      if (raw < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, startValue, durationMs]);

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
