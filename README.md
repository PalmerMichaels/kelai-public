# AI Quant Research Workspace Demo

This repository contains a clean-room public TypeScript implementation of an AI-assisted quantitative research workspace concept. It demonstrates deterministic synthetic market data, rule-based mock AI summaries, simple strategy signals, and a local backtest report.

## Clean-Room Scope

- Original implementation written for this public repository.
- Uses only synthetic seed data in `data/synthetic-market.json`.
- Uses a local rule-based mock assistant; no external AI provider is called.
- Does not include real broker, exchange, portfolio, trading, or market-data integrations.
- Does not copy proprietary source, private data, logos, branding, marketing copy, visual design, or assets.

## Non-Regulated Disclaimer

This project is for education and software demonstration only. It is not investment advice, not a recommendation, not a solicitation, and not a regulated financial product. Synthetic outputs are not suitable for trading or financial decision-making.

## Requirements

- Node.js 20 or newer
- npm

## Setup

```bash
npm install
```

## Run

```bash
npm run build
npm start
```

The CLI prints a synthetic research workspace report with asset signals, a mock AI summary, and a deterministic sample backtest.

## Validate

```bash
npm run validate
```

The validation script compiles the TypeScript project and checks seed data integrity, signal generation, backtest output, and required disclaimers.

## Project Structure

- `PLAN.md`: clean-room implementation plan
- `data/synthetic-market.json`: deterministic synthetic market seed data
- `src/data.ts`: dataset loader and runtime validation
- `src/metrics.ts`: synthetic metrics, signals, and backtest logic
- `src/researchAssistant.ts`: deterministic mock AI narrative formatting
- `src/workspace.ts`: report assembly and text rendering
- `src/validation/validate.ts`: validation assertions

## Scope Limitations

- Backtesting is intentionally simplified and excludes fees, slippage, taxes, liquidity, corporate actions, survivorship bias, and execution constraints.
- Synthetic symbols and prices are fictional and should not be mapped to real securities.
- The mock assistant is deterministic and does not perform real model inference.
- The app is local-only and does not sync with GitHub Projects or any external service.
