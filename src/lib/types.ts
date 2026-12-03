export interface XProfile {
  handle: string;
  displayName: string;
  avatarUrl: string | null;
}

export interface ProtocolStat {
  id: string;
  name: string;
  count: number;
  share: number;
  category: string;
}

export interface TokenStat {
  symbol: string;
  mint: string;
  txCount: number;
}

export interface Archetype {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  accent: string;
  traits: string[];
}

export interface WrappedData {
  wallet: string;
  shortWallet: string;
  solDomain: string | null;
  year: number;
  isDemo: boolean;
  isCapped?: boolean;
  scannedTxCount: number;
  xProfile: XProfile;

  // Slide 2: Network Pulse
  activeDays: number;
  totalDaysInYear: number;
  globalWalletRankPercentile: number;

  // Slide 3: Timeline Roller
  firstTxTimestamp: number;
  firstTxSummary: string;
  peakDayTimestamp: number;
  peakDayTxCount: number;

  // Slide 4: The Tally
  totalTransactions: number;
  totalSwaps: number;
  totalNftEvents: number;
  monthlyActivity: number[];

  // Slide 5: On-Chain Clock & Streak
  peakHour: number;
  peakHourLabel: string;
  clockPersona: string;
  longestStreakDays: number;
  walletAgeDays: number;

  // Slide 6: Top Protocols
  uniqueProtocols: number;
  topProtocols: ProtocolStat[];

  // Slide 7: Token Obsession
  uniqueTokens: number;
  topToken: TokenStat;
  topTokens: TokenStat[];
  solVolumeMoved: number;
  biggestTxSol: number;

  // Slide 8: Inflows Received (SOL, USDC, USDT)
  receivedSol: number;
  receivedUsdc: number;
  receivedUsdt: number;

  // Slide 8: Gas & Pain
  totalFeesSol: number;
  failedTransactions: number;
  failedFeesSol: number;
  graveyardTokenCount: number;

  // Slide 9: Archetype
  archetype: Archetype;
}
