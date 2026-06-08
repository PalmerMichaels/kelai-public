export interface Asset {
  symbol: string;
  name: string;
  theme: string;
  description: string;
}

export interface PriceBar {
  date: string;
  symbol: string;
  close: number;
  volume: number;
}

export interface MarketDataset {
  seed: string;
  generatedAt: string;
  assets: Asset[];
  prices: PriceBar[];
}

export type SignalDirection = "accumulate" | "observe" | "reduce";

export interface AssetMetrics {
  symbol: string;
  latestClose: number;
  periodReturn: number;
  momentum: number;
  annualizedVolatility: number;
  maxDrawdown: number;
  averageVolume: number;
}

export interface StrategySignal {
  symbol: string;
  direction: SignalDirection;
  score: number;
  confidence: number;
  rationale: string[];
  metrics: AssetMetrics;
}

export interface EquityPoint {
  date: string;
  value: number;
  dailyReturn: number;
}

export interface BacktestResult {
  selectedSymbols: string[];
  startingCapital: number;
  endingCapital: number;
  totalReturn: number;
  annualizedVolatility: number;
  maxDrawdown: number;
  winningDays: number;
  equityCurve: EquityPoint[];
}

export interface ResearchReport {
  generatedAt: string;
  datasetSeed: string;
  summary: string;
  signals: StrategySignal[];
  backtest: BacktestResult;
  notes: string[];
  disclaimers: string[];
}
