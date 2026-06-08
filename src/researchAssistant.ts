import type { BacktestResult, StrategySignal } from "./types.js";

export function composeMockResearchSummary(signals: StrategySignal[], backtest: BacktestResult): string {
  const leaders = signals
    .filter((signal) => signal.direction === "accumulate")
    .map((signal) => signal.symbol);
  const watched = signals
    .filter((signal) => signal.direction === "observe")
    .map((signal) => signal.symbol);

  const leaderText = leaders.length > 0 ? leaders.join(", ") : "no assets";
  const watchText = watched.length > 0 ? watched.join(", ") : "no assets";

  return [
    `Mock AI research assistant selected ${leaderText} for the sample synthetic strategy.`,
    `The workspace keeps ${watchText} on the research watchlist.`,
    `The deterministic backtest ended at ${formatCurrency(backtest.endingCapital)} with ${formatPercent(backtest.totalReturn)} total return.`,
  ].join(" ");
}

export function formatSignalCard(signal: StrategySignal): string {
  return [
    `${signal.symbol}: ${signal.direction.toUpperCase()} score=${signal.score.toFixed(1)} confidence=${(signal.confidence * 100).toFixed(1)}%`,
    ...signal.rationale.map((line) => `  - ${line}`),
  ].join("\n");
}

export function formatPercent(value: number): string {
  return `${(value * 100).toFixed(2)}%`;
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}
