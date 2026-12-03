"use client";

import React, { useState } from "react";
import { XProfile } from "@/lib/types";

interface UserAvatarProps {
  profile: XProfile;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  ring?: boolean;
  className?: string;
}

const SIZE_MAP = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-12 w-12 text-sm",
  lg: "h-20 w-20 text-xl",
  xl: "h-24 w-24 text-2xl",
};

export function UserAvatar({ profile, size = "md", ring = false, className = "" }: UserAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const initials = (profile.displayName || profile.handle || "SOL")
    .replace(/^@/, "")
    .slice(0, 2)
    .toUpperCase();

  const showImage = Boolean(profile.avatarUrl) && !imgFailed;

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full ${
        ring
          ? "p-[2.5px] bg-gradient-to-tr from-[#86ef52] via-[#8b88ff] to-[#fb7185] shadow-[0_0_28px_rgba(139,136,255,0.4)]"
          : ""
      } ${className}`}
    >
      <div
        className={`relative flex items-center justify-center overflow-hidden rounded-full bg-[#1b1b22] font-display font-bold text-white ${SIZE_MAP[size]}`}
      >
        {showImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profile.avatarUrl!}
            alt={`@${profile.handle}`}
            crossOrigin="anonymous"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#4f46e5] via-[#7c3aed] to-[#10b981]">
            {initials}
          </div>
        )}
      </div>
    </div>
  );
}
