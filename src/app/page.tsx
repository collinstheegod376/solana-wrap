"use client";

import React, { useState } from "react";
import { WrappedData } from "@/lib/types";
import { EntryScreen } from "@/components/EntryScreen";
import { WrappedStory } from "@/components/WrappedStory";

export default function HomePage() {
  const [wrapped, setWrapped] = useState<WrappedData | null>(null);

  return (
    <main className="relative flex h-dvh w-screen items-center justify-center overflow-hidden bg-[#070709] sm:p-4">
      {/* Subtle desktop ambient glow behind the 9:16 story frame */}
      <div
        className="pointer-events-none hidden sm:block absolute h-[640px] w-[640px] rounded-full opacity-35 blur-[130px]"
        style={{
          background:
            "radial-gradient(circle, rgba(139,136,255,0.45) 0%, rgba(134,239,82,0.22) 50%, transparent 72%)",
        }}
      />

      {/* Mobile-first 9:16 Story Viewport (full-bleed on mobile, crisp phone frame on desktop) */}
      <div className="relative h-full w-full overflow-hidden bg-[#121214] sm:h-[min(850px,94dvh)] sm:w-[min(430px,100%)] sm:rounded-[34px] sm:border sm:border-white/12 sm:shadow-[0_32px_90px_rgba(0,0,0,0.85)]">
        {wrapped ? (
          <WrappedStory data={wrapped} onExit={() => setWrapped(null)} />
        ) : (
          <EntryScreen onComplete={(data) => setWrapped(data)} />
        )}
      </div>
    </main>
  );
}
