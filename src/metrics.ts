import type {
  Asset,
  AssetMetrics,
  BacktestResult,
  EquityPoint,
  MarketDataset,
  PriceBar,
  SignalDirection,
  StrategySignal,
} from "./types.js";

const ANNUAL_TRADING_DAYS = 252;
const STARTING_CAPITAL = 100_000;

export function getBarsForSymbol(dataset: MarketDataset, symbol: string): PriceBar[] {
  return dataset.prices
    .filter((bar) => bar.symbol === symbol)
    .sort((left, right) => left.date.localeCompare(right.date));
}

export function computeAssetMetrics(dataset: MarketDataset, asset: Asset): AssetMetrics {
  const bars = getBarsForSymbol(dataset, asset.symbol);
  if (bars.length < 2) {
    throw new Error(`Need at least two price bars for ${asset.symbol}.`);
  }

  const closes = bars.map((bar) => bar.close);
  const returns = computeReturns(closes);
  const latestClose = closes.at(-1) ?? closes[0];
  const lookbackStart = Math.max(0, closes.length - 6);

  return {
    symbol: asset.symbol,
    latestClose: round(latestClose, 2),
    periodReturn: round(latestClose / closes[0] - 1, 4),
    momentum: round(latestClose / closes[lookbackStart] - 1, 4),
    annualizedVolatility: round(standardDeviation(returns) * Math.sqrt(ANNUAL_TRADING_DAYS), 4),
    maxDrawdown: round(calculateMaxDrawdown(closes), 4),
    averageVolume: Math.round(mean(bars.map((bar) => bar.volume))),
  };
}

export function createStrategySignal(asset: Asset, metrics: AssetMetrics): StrategySignal {
  const riskPenalty = metrics.annualizedVolatility * 12 + metrics.maxDrawdown * 35;
  const score = clamp(round(50 + metrics.momentum * 320 + metrics.periodReturn * 110 - riskPenalty, 1), 0, 100);
  const direction = chooseDirection(metrics);
  const confidence = clamp(round(0.5 + Math.abs(metrics.momentum) * 3 - metrics.annualizedVolatility * 0.15, 3), 0.35, 0.95);

  return {
    symbol: asset.symbol,
    direction,
    score,
    confidence,
    rationale: buildRationale(asset, metrics, direction),
    metrics,
  };
}

export function runBacktest(dataset: MarketDataset, signals: StrategySignal[]): BacktestResult {
  const selected = selectBacktestSignals(signals);
  const barsBySymbol = new Map(selected.map((signal) => [signal.symbol, getBarsForSymbol(dataset, signal.symbol)]));
  const dates = getCommonDates([...barsBySymbol.values()]);
  const weights = buildWeights(selected);

  let value = STARTING_CAPITAL;
  const equityCurve: EquityPoint[] = [{ date: dates[0], value, dailyReturn: 0 }];

  for (let dateIndex = 1; dateIndex < dates.length; dateIndex += 1) {
    const currentDate = dates[dateIndex];
    const previousDate = dates[dateIndex - 1];
    let dailyReturn = 0;

    for (const signal of selected) {
      const bars = barsBySymbol.get(signal.symbol) ?? [];
      const previous = bars.find((bar) => bar.date === previousDate);
      const current = bars.find((bar) => bar.date === currentDate);
      if (!previous || !current) {
        throw new Error(`Missing aligned bars for ${signal.symbol}.`);
      }
      dailyReturn += (weights.get(signal.symbol) ?? 0) * (current.close / previous.close - 1);
    }

    value *= 1 + dailyReturn;
    equityCurve.push({ date: currentDate, value: round(value, 2), dailyReturn: round(dailyReturn, 5) });
  }

  const dailyReturns = equityCurve.slice(1).map((point) => point.dailyReturn);

  return {
    selectedSymbols: selected.map((signal) => signal.symbol),
    startingCapital: STARTING_CAPITAL,
    endingCapital: round(value, 2),
    totalReturn: round(value / STARTING_CAPITAL - 1, 4),
    annualizedVolatility: round(standardDeviation(dailyReturns) * Math.sqrt(ANNUAL_TRADING_DAYS), 4),
    maxDrawdown: round(calculateMaxDrawdown(equityCurve.map((point) => point.value)), 4),
    winningDays: dailyReturns.filter((dailyReturn) => dailyReturn > 0).length,
    equityCurve,
  };
}

export function computeReturns(values: number[]): number[] {
  const returns: number[] = [];
  for (let index = 1; index < values.length; index += 1) {
    returns.push(values[index] / values[index - 1] - 1);
  }
  return returns;
}

export function calculateMaxDrawdown(values: number[]): number {
  let peak = values[0];
  let maxDrawdown = 0;

  for (const value of values) {
    peak = Math.max(peak, value);
    maxDrawdown = Math.min(maxDrawdown, value / peak - 1);
  }

  return Math.abs(maxDrawdown);
}

function chooseDirection(metrics: AssetMetrics): SignalDirection {
  if (metrics.periodReturn < -0.03 || metrics.maxDrawdown > 0.09) {
    return "reduce";
  }

  if (metrics.momentum >= 0.035 && metrics.annualizedVolatility <= 0.55) {
    return "accumulate";
  }

  return "observe";
}

function buildRationale(asset: Asset, metrics: AssetMetrics, direction: SignalDirection): string[] {
  const directionReason = {
    accumulate: "positive synthetic momentum with controlled short-window volatility",
    observe: "mixed synthetic signals that merit monitoring rather than action",
    reduce: "synthetic risk controls flagged drawdown or negative return pressure",
  }[direction];

  return [
    `${asset.theme} theme: ${directionReason}`,
    `period return ${formatPercent(metrics.periodReturn)}, momentum ${formatPercent(metrics.momentum)}`,
    `annualized volatility ${formatPercent(metrics.annualizedVolatility)}, max drawdown ${formatPercent(metrics.maxDrawdown)}`,
  ];
}

function selectBacktestSignals(signals: StrategySignal[]): StrategySignal[] {
  const preferred = signals.filter((signal) => signal.direction === "accumulate");
  const fallback = signals.filter((signal) => signal.direction === "observe");
  const candidates = preferred.length > 0 ? preferred : fallback;
  return [...candidates].sort((left, right) => right.score - left.score).slice(0, 3);
}

function buildWeights(signals: StrategySignal[]): Map<string, number> {
  const adjustedScores = signals.map((signal) => Math.max(signal.score, 1));
  const totalScore = adjustedScores.reduce((total, score) => total + score, 0);
  return new Map(signals.map((signal, index) => [signal.symbol, adjustedScores[index] / totalScore]));
}

function getCommonDates(barGroups: PriceBar[][]): string[] {
  const [firstGroup, ...remainingGroups] = barGroups;
  if (!firstGroup || firstGroup.length < 2) {
    throw new Error("Backtest needs at least one selected symbol with two price bars.");
  }

  return firstGroup
    .map((bar) => bar.date)
    .filter((date) => remainingGroups.every((bars) => bars.some((bar) => bar.date === date)))
    .sort();
}

function mean(values: number[]): number {
  return values.reduce((total, value) => total + value, 0) / values.length;
}

function standardDeviation(values: number[]): number {
  if (values.length === 0) {
    return 0;
  }

  const average = mean(values);
  const variance = mean(values.map((value) => (value - average) ** 2));
  return Math.sqrt(variance);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function round(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function formatPercent(value: number): string {
  return `${(value * 100).toFixed(2)}%`;
}
