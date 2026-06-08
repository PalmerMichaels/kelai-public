import { readFileSync } from "node:fs";
import path from "node:path";
import type { Asset, MarketDataset, PriceBar } from "./types.js";

export function loadMarketDataset(
  filePath = path.resolve(process.cwd(), "data", "synthetic-market.json"),
): MarketDataset {
  const parsed = JSON.parse(readFileSync(filePath, "utf8")) as unknown;
  assertMarketDataset(parsed);
  return parsed;
}

export function assertMarketDataset(value: unknown): asserts value is MarketDataset {
  if (!isRecord(value)) {
    throw new Error("Dataset must be a JSON object.");
  }

  if (typeof value.seed !== "string" || value.seed.length === 0) {
    throw new Error("Dataset must include a non-empty seed.");
  }

  if (typeof value.generatedAt !== "string" || Number.isNaN(Date.parse(value.generatedAt))) {
    throw new Error("Dataset must include a valid generatedAt timestamp.");
  }

  if (!Array.isArray(value.assets) || value.assets.length === 0) {
    throw new Error("Dataset must include at least one asset.");
  }

  if (!Array.isArray(value.prices) || value.prices.length === 0) {
    throw new Error("Dataset must include price bars.");
  }

  value.assets.forEach(assertAsset);
  value.prices.forEach(assertPriceBar);

  const symbols = new Set(value.assets.map((asset) => asset.symbol));
  for (const bar of value.prices) {
    if (!symbols.has(bar.symbol)) {
      throw new Error(`Price bar references unknown symbol ${bar.symbol}.`);
    }
  }
}

function assertAsset(value: unknown): asserts value is Asset {
  if (!isRecord(value)) {
    throw new Error("Asset must be an object.");
  }

  for (const field of ["symbol", "name", "theme", "description"] as const) {
    if (typeof value[field] !== "string" || value[field].length === 0) {
      throw new Error(`Asset field ${field} must be a non-empty string.`);
    }
  }
}

function assertPriceBar(value: unknown): asserts value is PriceBar {
  if (!isRecord(value)) {
    throw new Error("Price bar must be an object.");
  }

  if (typeof value.date !== "string" || Number.isNaN(Date.parse(value.date))) {
    throw new Error("Price bar date must be valid.");
  }

  if (typeof value.symbol !== "string" || value.symbol.length === 0) {
    throw new Error("Price bar symbol must be a non-empty string.");
  }

  if (typeof value.close !== "number" || value.close <= 0) {
    throw new Error("Price bar close must be a positive number.");
  }

  if (typeof value.volume !== "number" || value.volume <= 0) {
    throw new Error("Price bar volume must be a positive number.");
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
