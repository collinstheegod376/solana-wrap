import { NextRequest, NextResponse } from "next/server";
import { getDemoPreset } from "@/lib/demo-data";
import {
  aggregateHeliusData,
  fetchHeliusYearTransactions,
  resolveSolDomain,
  shortenAddress,
} from "@/lib/helius";
import { WrappedData, XProfile } from "@/lib/types";

const BASE58_REGEX = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const CACHE_TTL_MS = 10 * 60 * 1000;
const wrapCache = new Map<string, { data: WrappedData; expiresAt: number }>();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawWallet = String(body.wallet || "").trim();
    const demoId = body.demoId ? String(body.demoId) : null;
    const xProfileInput: Partial<XProfile> = body.xProfile || {};
    const year = Number(body.year || process.env.NEXT_PUBLIC_WRAP_YEAR || 2026);

    // Demo preset path
    if (demoId) {
      const demo = getDemoPreset(demoId, xProfileInput);
      return NextResponse.json(demo);
    }

    if (!rawWallet) {
      return NextResponse.json({ error: "Please enter a Solana address or .sol domain." }, { status: 400 });
    }

    const { wallet, solDomain } = await resolveSolDomain(rawWallet);
    if (!BASE58_REGEX.test(wallet)) {
      return NextResponse.json(
        { error: "That doesn't look like a valid Solana address or .sol domain." },
        { status: 400 }
      );
    }

    const xProfile: XProfile = {
      handle: xProfileInput.handle || solDomain?.replace(/\.sol$/, "") || shortenAddress(wallet),
      displayName: xProfileInput.displayName || solDomain || shortenAddress(wallet),
      avatarUrl: xProfileInput.avatarUrl ?? null,
    };

    const apiKey = process.env.HELIUS_API_KEY?.trim();

    if (!apiKey) {
      // Friendly preview fallback when HELIUS_API_KEY is not configured yet
      const base = getDemoPreset("trench", xProfile);
      return NextResponse.json({
        ...base,
        wallet,
        shortWallet: shortenAddress(wallet),
        solDomain,
        year,
        isDemo: true,
        xProfile,
      });
    }

    const cacheKey = `${wallet}:${year}`;
    const cached = wrapCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return NextResponse.json({
        ...cached.data,
        solDomain: solDomain || cached.data.solDomain,
        xProfile,
      });
    }

    const { transactions, isCapped } = await fetchHeliusYearTransactions(wallet, apiKey, year, 15);

    if (transactions.length === 0) {
      return NextResponse.json(
        {
          error: `No transactions found for ${solDomain || shortenAddress(wallet)} in ${year}. Try another wallet or launch Demo Mode.`,
        },
        { status: 404 }
      );
    }

    const wrapped = aggregateHeliusData({
      wallet,
      solDomain,
      year,
      transactions,
      isCapped,
      xProfile,
    });

    wrapCache.set(cacheKey, { data: wrapped, expiresAt: Date.now() + CACHE_TTL_MS });

    return NextResponse.json(wrapped);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to generate Solana Wrapped.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
