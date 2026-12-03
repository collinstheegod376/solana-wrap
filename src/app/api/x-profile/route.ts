import { NextRequest, NextResponse } from "next/server";
import { XProfile } from "@/lib/types";

function parseHandle(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  const urlMatch = trimmed.match(/(?:x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})/i);
  if (urlMatch?.[1]) return urlMatch[1];
  return trimmed.replace(/^@+/, "").replace(/[^A-Za-z0-9_]/g, "").slice(0, 15);
}

export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("handle") || "";
  const handle = parseHandle(raw);

  if (!handle) {
    return NextResponse.json({ error: "Invalid X handle" }, { status: 400 });
  }

  let displayName = handle;
  let remoteAvatar: string | null = null;

  // 1. Try fxtwitter public API for real display name + high-res avatar
  try {
    const res = await fetch(`https://api.fxtwitter.com/${encodeURIComponent(handle)}`, {
      headers: { "User-Agent": "SolanaWrapped/1.0" },
      signal: AbortSignal.timeout(4500),
      next: { revalidate: 1800 },
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.user) {
        displayName = data.user.name || handle;
        if (typeof data.user.avatar_url === "string") {
          remoteAvatar = data.user.avatar_url.replace("_normal", "_400x400");
        }
      }
    }
  } catch {
    // Fall back to unavatar below
  }

  // 2. Fallback to unavatar.io for X PFP
  if (!remoteAvatar) {
    remoteAvatar = `https://unavatar.io/x/${encodeURIComponent(handle)}?fallback=false`;
  }

  const profile: XProfile = {
    handle,
    displayName,
    avatarUrl: `/api/avatar?url=${encodeURIComponent(remoteAvatar)}`,
  };

  return NextResponse.json(profile);
}
