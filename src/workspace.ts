import { loadMarketDataset } from "./data.js";
import { computeAssetMetrics, createStrategySignal, runBacktest } from "./metrics.js";
import { composeMockResearchSummary, formatCurrency, formatPercent, formatSignalCard } from "./researchAssistant.js";
import type { MarketDataset, ResearchReport } from "./types.js";

export function buildResearchReport(dataset: MarketDataset = loadMarketDataset()): ResearchReport {
  const signals = dataset.assets
    .map((asset) => createStrategySignal(asset, computeAssetMetrics(dataset, asset)))
    .sort((left, right) => right.score - left.score);
  const backtest = runBacktest(dataset, signals);

  return {
    generatedAt: new Date().toISOString(),
    datasetSeed: dataset.seed,
    summary: composeMockResearchSummary(signals, backtest),
    signals,
    backtest,
    notes: [
      "Synthetic prices are deterministic examples and do not represent real securities.",
      "The mock AI text is rule-based and local; no external model or API is called.",
      "The sample backtest is intentionally simple and does not include fees, slippage, taxes, liquidity, or survivorship effects.",
    ],
    disclaimers: [
      "Educational clean-room demo only.",
      "Not investment advice, not a recommendation, and not a regulated financial product.",
      "No real trading, brokerage, exchange, market-data, or AI-provider integration is included.",
    ],
  };
}

export function formatResearchReport(report: ResearchReport): string {
  return [
    "AI Quant Research Workspace Demo",
    "================================",
    `Dataset seed: ${report.datasetSeed}`,
    `Generated: ${report.generatedAt}`,
    "",
    "Summary",
    report.summary,
    "",
    "Strategy Signals",
    ...report.signals.map(formatSignalCard),
    "",
    "Backtest",
    `Selected symbols: ${report.backtest.selectedSymbols.join(", ")}`,
    `Starting capital: ${formatCurrency(report.backtest.startingCapital)}`,
    `Ending capital: ${formatCurrency(report.backtest.endingCapital)}`,
    `Total return: ${formatPercent(report.backtest.totalReturn)}`,
    `Annualized volatility: ${formatPercent(report.backtest.annualizedVolatility)}`,
    `Max drawdown: ${formatPercent(report.backtest.maxDrawdown)}`,
    `Winning days: ${report.backtest.winningDays}`,
    "",
    "Notes",
    ...report.notes.map((note) => `- ${note}`),
    "",
    "Clean-Room Disclaimers",
    ...report.disclaimers.map((disclaimer) => `- ${disclaimer}`),
  ].join("\n");
}
