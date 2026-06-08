import assert from "node:assert/strict";
import { loadMarketDataset } from "../data.js";
import { getBarsForSymbol } from "../metrics.js";
import { buildResearchReport } from "../workspace.js";

const dataset = loadMarketDataset();
const report = buildResearchReport(dataset);

assert.equal(dataset.assets.length, 4, "expected four synthetic assets");
assert.equal(dataset.prices.length, 48, "expected twelve bars for each synthetic asset");
assert.equal(report.signals.length, dataset.assets.length, "expected one signal per asset");
assert.ok(report.summary.includes("Mock AI research assistant"), "summary should identify mocked AI behavior");
assert.ok(report.backtest.equityCurve.length >= 10, "backtest should include an equity curve");
assert.ok(report.backtest.selectedSymbols.length > 0, "backtest should select at least one symbol");
assert.ok(report.backtest.totalReturn > -0.25 && report.backtest.totalReturn < 0.25, "sample total return should stay bounded");
assert.ok(report.disclaimers.some((line) => line.includes("Not investment advice")), "financial disclaimer is required");

for (const asset of dataset.assets) {
  const bars = getBarsForSymbol(dataset, asset.symbol);
  assert.equal(bars.length, 12, `${asset.symbol} should have twelve bars`);
  assert.ok(bars.every((bar) => bar.symbol === asset.symbol), `${asset.symbol} bars must be symbol-aligned`);
}

console.log("Validation passed: synthetic dataset, mock AI summary, signals, backtest, and disclaimers are intact.");
