import { Archetype, ProtocolStat, TokenStat, WrappedData, XProfile } from "./types";

interface HeliusTokenTransfer {
  mint?: string;
  tokenAmount?: number;
  fromUserAccount?: string;
  toUserAccount?: string;
}

interface HeliusNativeTransfer {
  amount?: number;
  fromUserAccount?: string;
  toUserAccount?: string;
}

interface HeliusTransaction {
  signature: string;
  timestamp: number; // unix seconds
  fee?: number; // lamports
  type?: string;
  source?: string;
  description?: string;
  transactionError?: unknown;
  tokenTransfers?: HeliusTokenTransfer[];
  nativeTransfers?: HeliusNativeTransfer[];
}

const KNOWN_TOKENS: Record<string, string> = {
  So11111111111111111111111111111111111111112: "SOL",
  EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v: "USDC",
  Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB: "USDT",
  JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN: "JUP",
  DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263: "BONK",
  EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm: "WIF",
  "7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr": "POPCAT",
  J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn: "JitoSOL",
  mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So: "mSOL",
  bSo13r4TkiE4KumL71LsHTPpL2euBYLFx6h9HP3piy1: "bSOL",
  "27G8MtK7VtTcCHkpASjSDdkWWYfoqT6ggEuKidVJidD4": "JLP",
  HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3: "PYTH",
  TNSRxcUxoT9xBG3de7PiJyTDYu7kskLqcpddxnEJAS6: "TNSR",
  "4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R": "RAY",
  orcaEKTdK7LKz57vaAYr9QeNsVEPfiu6QeMU1kektZE: "ORCA",
  "85VBFQZC9TZkfaptBWjvUw7YbZjy52A6mjtPGjstQAmQ": "W",
  KMNo3nJsBXfcpJTVhZcXLW7RmTwTt4GVFE7suUBo9sS: "KMNO",
  rndrizKT3MK1iimdxRdWabcF7Zg7AR5T4nud4EkHBof: "RENDER",
  hntyVP6YFm1Hg25TN9WGLqM12b8TQmcknKrdu1oxWux: "HNT",
  "6p6xgHyF7AeE6TZkSmFsko444wqoP15icUSqi2jfGiPN": "TRUMP",
  MEFNBXixkEbait3xn9bkm8WsJzXtVsaJEn4c8Sam21u: "ME",
};

const PROTOCOL_META: Record<string, { name: string; category: string }> = {
  JUPITER: { name: "Jupiter", category: "DEX Aggregator" },
  PUMP_FUN: { name: "Pump.fun", category: "Launchpad" },
  PUMP_AMM: { name: "PumpSwap", category: "AMM" },
  RAYDIUM: { name: "Raydium", category: "AMM" },
  ORCA: { name: "Orca", category: "Concentrated LP" },
  METEORA: { name: "Meteora", category: "Liquidity" },
  TENSOR: { name: "Tensor", category: "NFT Marketplace" },
  MAGIC_EDEN: { name: "Magic Eden", category: "NFT Marketplace" },
  DRIFT: { name: "Drift", category: "Perps & Borrow" },
  KAMINO: { name: "Kamino", category: "Lending & Vaults" },
  MARINADE: { name: "Marinade", category: "Liquid Staking" },
  JITO: { name: "Jito", category: "MEV & Staking" },
  PHANTOM: { name: "Phantom", category: "Wallet" },
  METAPLEX: { name: "Metaplex", category: "NFT Standard" },
  SOLANA_PROGRAM_LIBRARY: { name: "SPL Token", category: "Core Protocol" },
  SYSTEM_PROGRAM: { name: "Solana Transfers", category: "Native SOL" },
  STAKE_PROGRAM: { name: "Native Staking", category: "Staking" },
  LIFINITY: { name: "Lifinity", category: "DEX" },
  PHOENIX: { name: "Phoenix", category: "Orderbook" },
  MARGINFI: { name: "marginfi", category: "Lending" },
  SANCTUM: { name: "Sanctum", category: "LST Router" },
};

export function shortenAddress(addr: string): string {
  if (addr.length <= 10) return addr;
  return `${addr.slice(0, 4)}...${addr.slice(-4)}`;
}

export async function resolveSolDomain(input: string): Promise<{ wallet: string; solDomain: string | null }> {
  const trimmed = input.trim();
  if (!trimmed.toLowerCase().endsWith(".sol")) {
    return { wallet: trimmed, solDomain: null };
  }
  const domain = trimmed.toLowerCase();
  const cleanName = domain.replace(/\.sol$/, "");
  try {
    const res = await fetch(`https://sns-sdk-proxy.bonfida.workers.dev/resolve/${encodeURIComponent(cleanName)}`, {
      next: { revalidate: 3600 },
    });
    if (res.ok) {
      const json = await res.json();
      if (json?.result && typeof json.result === "string") {
        return { wallet: json.result, solDomain: domain };
      }
    }
  } catch {
    // Fall through
  }
  throw new Error(`Could not resolve ${domain}. Try pasting the full Solana address.`);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchHeliusPageWithRetry(url: string, maxRetries = 3): Promise<Response> {
  const backoffMs = [1200, 2500, 4500];
  let lastRes: Response | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const res = await fetch(url, { cache: "no-store" });
    if (res.ok) return res;

    lastRes = res;
    if ((res.status === 429 || res.status >= 500) && attempt < maxRetries) {
      const retryAfter = Number(res.headers.get("retry-after") || "0");
      const waitMs = retryAfter > 0 ? retryAfter * 1000 : backoffMs[attempt] ?? 3000;
      await sleep(waitMs);
      continue;
    }

    return res;
  }

  return lastRes!;
}

export async function fetchHeliusYearTransactions(
  wallet: string,
  apiKey: string,
  year: number,
  maxPages = 15
): Promise<{ transactions: HeliusTransaction[]; isCapped: boolean }> {
  const startOfYear = Math.floor(new Date(`${year}-01-01T00:00:00Z`).getTime() / 1000);
  const endOfYear = Math.floor(new Date(`${year + 1}-01-01T00:00:00Z`).getTime() / 1000);

  const collected: HeliusTransaction[] = [];
  let beforeSignature: string | undefined;
  let isCapped = false;

  for (let page = 0; page < maxPages; page++) {
    // Pace requests (~1.8 req/s) to stay comfortably under Helius free-tier limits
    if (page > 0) {
      await sleep(550);
    }

    const url = new URL(`https://api.helius.xyz/v0/addresses/${wallet}/transactions`);
    url.searchParams.set("api-key", apiKey);
    url.searchParams.set("limit", "100");
    if (beforeSignature) {
      url.searchParams.set("before", beforeSignature);
    }

    const res = await fetchHeliusPageWithRetry(url.toString(), 3);
    if (!res.ok) {
      // If we already gathered transactions on earlier pages, return what we have gracefully
      if (res.status === 429 && collected.length > 0) {
        isCapped = true;
        break;
      }
      if (res.status === 429) {
        throw new Error("Helius rate limit hit (429). Wait a few seconds and try again.");
      }
      const text = await res.text().catch(() => "");
      throw new Error(`Helius API error (${res.status}): ${text.slice(0, 140)}`);
    }

    const batch: HeliusTransaction[] = await res.json();
    if (!Array.isArray(batch) || batch.length === 0) {
      break;
    }

    let passedStartOfYear = false;
    for (const tx of batch) {
      if (tx.timestamp >= startOfYear && tx.timestamp < endOfYear) {
        collected.push(tx);
      } else if (tx.timestamp < startOfYear) {
        passedStartOfYear = true;
      }
    }

    if (passedStartOfYear || batch.length < 100) {
      break;
    }

    beforeSignature = batch[batch.length - 1].signature;
    if (page === maxPages - 1) {
      isCapped = true;
    }
  }

  return { transactions: collected, isCapped };
}

function formatHour(hour: number): string {
  const period = hour >= 12 ? "PM" : "AM";
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h}:00 ${period}`;
}

function getClockPersona(hour: number): string {
  if (hour >= 0 && hour < 5) return "Certified Late-Night Trencher";
  if (hour >= 5 && hour < 9) return "Dawn Liquidity Sniper";
  if (hour >= 9 && hour < 13) return "Morning Market Opener";
  if (hour >= 13 && hour < 17) return "NY Session Strategist";
  if (hour >= 17 && hour < 21) return "Prime-Time Floor Watcher";
  return "Midnight Candle Chaser";
}

function computeArchetype(params: {
  totalTxs: number;
  swaps: number;
  nftEvents: number;
  topProtocolId: string;
  failedTxs: number;
  uniqueTokens: number;
  percentile: number;
}): Archetype {
  const { totalTxs, swaps, nftEvents, topProtocolId, failedTxs, uniqueTokens, percentile } = params;
  const badge = `TOP ${Math.max(1, 100 - percentile)}% ON-CHAIN`;

  if (nftEvents > swaps && nftEvents >= 15) {
    return {
      id: "jpeg-connoisseur",
      title: "JPEG Connoisseur",
      subtitle: "Floor price is temporary. Provenance and midnight sweeps are forever.",
      badge,
      accent: "#ff7a6b",
      traits: ["Marketplace Regular", "Culture Collector", "Diamond-Handed"],
    };
  }

  if (topProtocolId === "PUMP_FUN" || uniqueTokens >= 45) {
    return {
      id: "trench-sovereign",
      title: "Trench Sovereign",
      subtitle: "You lived on 1-minute candles and treated slippage like a personality trait.",
      badge,
      accent: "#b7ff5e",
      traits: ["Bonding Curve Veteran", `${uniqueTokens} Tokens Touched`, `${failedTxs} Failed Swaps Survived`],
    };
  }

  if (topProtocolId === "JUPITER" && swaps >= 25) {
    return {
      id: "jupiter-maxi",
      title: "Jupiter Maxi",
      subtitle: "If a route doesn't touch Jupiter, did the trade even happen?",
      badge,
      accent: "#72f5c8",
      traits: ["Best-Route Purist", `${swaps} Swaps Executed`, "Zero Hesitation"],
    };
  }

  if (totalTxs < 30) {
    return {
      id: "zen-holder",
      title: "Zen Diamond Hands",
      subtitle: "While CT panicked every 4 hours, you touched grass and held your conviction.",
      badge,
      accent: "#9f9cff",
      traits: ["Low Noise", "High Conviction", "Grass Enthusiast"],
    };
  }

  return {
    id: "solana-native",
    title: "Solana Native",
    subtitle: "400ms finality wasn't just a spec — it was your daily heartbeat.",
    badge,
    accent: "#a594ff",
    traits: ["Multi-Protocol Explorer", `${totalTxs.toLocaleString()} Txs Logged`, "Always On-Chain"],
  };
}

export function aggregateHeliusData(params: {
  wallet: string;
  solDomain: string | null;
  year: number;
  transactions: HeliusTransaction[];
  isCapped: boolean;
  xProfile: XProfile;
}): WrappedData {
  const { wallet, solDomain, year, transactions, isCapped, xProfile } = params;

  const sorted = [...transactions].sort((a, b) => a.timestamp - b.timestamp);
  const totalTransactions = sorted.length;

  const dayCounts = new Map<string, { count: number; ts: number }>();
  const hourCounts = new Array<number>(24).fill(0);
  const monthlyActivity = new Array<number>(12).fill(0);
  const protocolCounts = new Map<string, number>();
  const tokenCounts = new Map<string, number>();

  let totalSwaps = 0;
  let totalNftEvents = 0;
  let totalFeesLamports = 0;
  let failedTransactions = 0;
  let failedFeesLamports = 0;
  let totalSolLamportsMoved = 0;
  let biggestTxLamports = 0;
  let receivedSolLamports = 0;
  let receivedWrappedSol = 0;
  let receivedUsdc = 0;
  let receivedUsdt = 0;

  const WSOL_MINT = "So11111111111111111111111111111111111111112";
  const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
  const USDT_MINT = "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB";

  for (const tx of sorted) {
    const ms = tx.timestamp * 1000;
    const d = new Date(ms);
    const dayKey = d.toISOString().slice(0, 10);
    const prev = dayCounts.get(dayKey);
    dayCounts.set(dayKey, { count: (prev?.count ?? 0) + 1, ts: prev?.ts ?? ms });

    hourCounts[d.getUTCHours()] += 1;
    monthlyActivity[d.getUTCMonth()] += 1;

    const fee = tx.fee ?? 5000;
    totalFeesLamports += fee;

    if (tx.transactionError) {
      failedTransactions += 1;
      failedFeesLamports += fee;
    }

    const type = (tx.type || "").toUpperCase();
    if (type.includes("SWAP")) totalSwaps += 1;
    if (type.includes("NFT") || type.includes("COMPRESSED_NFT")) totalNftEvents += 1;

    const src = (tx.source || "UNKNOWN").toUpperCase();
    if (src && src !== "UNKNOWN") {
      protocolCounts.set(src, (protocolCounts.get(src) ?? 0) + 1);
    }

    if (Array.isArray(tx.tokenTransfers)) {
      const seenInTx = new Set<string>();
      for (const tt of tx.tokenTransfers) {
        if (tt.mint && !seenInTx.has(tt.mint)) {
          seenInTx.add(tt.mint);
          tokenCounts.set(tt.mint, (tokenCounts.get(tt.mint) ?? 0) + 1);
        }
        const amt = typeof tt.tokenAmount === "number" ? Math.abs(tt.tokenAmount) : 0;
        if (amt > 0 && tt.toUserAccount === wallet && tt.fromUserAccount !== wallet) {
          if (tt.mint === USDC_MINT) receivedUsdc += amt;
          else if (tt.mint === USDT_MINT) receivedUsdt += amt;
          else if (tt.mint === WSOL_MINT) receivedWrappedSol += amt;
        }
      }
    }

    if (Array.isArray(tx.nativeTransfers)) {
      let txSolLamports = 0;
      for (const nt of tx.nativeTransfers) {
        const lamports = Math.abs(nt.amount ?? 0);
        if (nt.fromUserAccount === wallet || nt.toUserAccount === wallet) {
          txSolLamports += lamports;
        }
        if (nt.toUserAccount === wallet && nt.fromUserAccount !== wallet) {
          receivedSolLamports += lamports;
        }
      }
      totalSolLamportsMoved += txSolLamports;
      if (txSolLamports > biggestTxLamports) {
        biggestTxLamports = txSolLamports;
      }
    }
  }

  // Active days & longest streak
  const sortedDays = Array.from(dayCounts.keys()).sort();
  const activeDays = sortedDays.length;
  let longestStreakDays = activeDays > 0 ? 1 : 0;
  let currentStreak = 1;
  for (let i = 1; i < sortedDays.length; i++) {
    const prevDate = new Date(sortedDays[i - 1]).getTime();
    const curDate = new Date(sortedDays[i]).getTime();
    if (Math.round((curDate - prevDate) / 86400000) === 1) {
      currentStreak += 1;
      if (currentStreak > longestStreakDays) longestStreakDays = currentStreak;
    } else {
      currentStreak = 1;
    }
  }

  // Peak day
  let peakDayTimestamp = sorted[0]?.timestamp ? sorted[0].timestamp * 1000 : new Date(`${year}-01-01`).getTime();
  let peakDayTxCount = 0;
  for (const val of dayCounts.values()) {
    if (val.count > peakDayTxCount) {
      peakDayTxCount = val.count;
      peakDayTimestamp = val.ts;
    }
  }

  // Peak hour
  let peakHour = 0;
  let peakHourVal = -1;
  hourCounts.forEach((c, h) => {
    if (c > peakHourVal) {
      peakHourVal = c;
      peakHour = h;
    }
  });

  // Top protocols
  const protocolEntries = Array.from(protocolCounts.entries())
    .filter(([k]) => k !== "SYSTEM_PROGRAM")
    .sort((a, b) => b[1] - a[1]);
  const fallbackProtocols =
    protocolEntries.length > 0 ? protocolEntries : Array.from(protocolCounts.entries()).sort((a, b) => b[1] - a[1]);

  const top5Raw = fallbackProtocols.slice(0, 5);
  const top5Sum = top5Raw.reduce((acc, [, c]) => acc + c, 0) || 1;
  const topProtocols: ProtocolStat[] = top5Raw.map(([id, count]) => {
    const meta = PROTOCOL_META[id] ?? {
      name: id
        .split("_")
        .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
        .join(" "),
      category: "Solana App",
    };
    return {
      id,
      name: meta.name,
      count,
      share: Math.max(1, Math.round((count / top5Sum) * 100)),
      category: meta.category,
    };
  });

  // Top tokens
  const tokenEntries = Array.from(tokenCounts.entries())
    .filter(([mint]) => mint !== "So11111111111111111111111111111111111111112")
    .sort((a, b) => b[1] - a[1]);

  const topTokens: TokenStat[] = tokenEntries.slice(0, 5).map(([mint, txCount]) => ({
    symbol: KNOWN_TOKENS[mint] ?? `${mint.slice(0, 4)}…${mint.slice(-3)}`,
    mint,
    txCount,
  }));

  const topToken: TokenStat = topTokens[0] ?? {
    symbol: "SOL",
    mint: "So11111111111111111111111111111111111111112",
    txCount: totalTransactions,
  };

  // Percentile estimate based on tx count
  const globalWalletRankPercentile =
    totalTransactions >= 2000
      ? 98
      : totalTransactions >= 1000
      ? 95
      : totalTransactions >= 400
      ? 89
      : totalTransactions >= 100
      ? 78
      : totalTransactions >= 25
      ? 62
      : 40;

  const firstTx = sorted[0];
  const firstTxTimestamp = firstTx ? firstTx.timestamp * 1000 : new Date(`${year}-01-01T00:00:00Z`).getTime();
  const firstTxSummary = firstTx?.description
    ? firstTx.description.slice(0, 56)
    : `First ${year} transaction on Solana`;

  const walletAgeDays = Math.max(
    1,
    Math.floor((Date.now() - firstTxTimestamp) / (1000 * 60 * 60 * 24))
  );

  const archetype = computeArchetype({
    totalTxs: totalTransactions,
    swaps: totalSwaps,
    nftEvents: totalNftEvents,
    topProtocolId: topProtocols[0]?.id ?? "",
    failedTxs: failedTransactions,
    uniqueTokens: tokenCounts.size,
    percentile: globalWalletRankPercentile,
  });

  return {
    wallet,
    shortWallet: shortenAddress(wallet),
    solDomain,
    year,
    isDemo: false,
    isCapped,
    scannedTxCount: totalTransactions,
    xProfile,
    activeDays,
    totalDaysInYear: 365,
    globalWalletRankPercentile,
    firstTxTimestamp,
    firstTxSummary,
    peakDayTimestamp,
    peakDayTxCount,
    totalTransactions,
    totalSwaps,
    totalNftEvents,
    monthlyActivity,
    peakHour,
    peakHourLabel: formatHour(peakHour),
    clockPersona: getClockPersona(peakHour),
    longestStreakDays,
    walletAgeDays,
    uniqueProtocols: protocolCounts.size,
    topProtocols,
    uniqueTokens: tokenCounts.size,
    topToken,
    topTokens,
    solVolumeMoved: Number((totalSolLamportsMoved / 1e9).toFixed(2)),
    biggestTxSol: Number((biggestTxLamports / 1e9).toFixed(2)),
    receivedSol: Number((receivedSolLamports / 1e9 + receivedWrappedSol).toFixed(2)),
    receivedUsdc: Number(receivedUsdc.toFixed(2)),
    receivedUsdt: Number(receivedUsdt.toFixed(2)),
    totalFeesSol: Number((totalFeesLamports / 1e9).toFixed(4)),
    failedTransactions,
    failedFeesSol: Number((failedFeesLamports / 1e9).toFixed(4)),
    graveyardTokenCount: Math.max(0, Math.floor(tokenCounts.size * 0.42)),
    archetype,
  };
}
