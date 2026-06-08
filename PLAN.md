# Clean-Room Implementation Plan

## Target Concept

Build an original public TypeScript implementation that demonstrates an AI-assisted quantitative research workspace using only public repository metadata and generic, observable product concepts. The implementation will use synthetic market data, mocked analysis, and local-only workflows.

## Clean-Room Boundaries

- Do not copy proprietary source code, private data, logos, trade dress, marketing copy, visual design, or assets.
- Do not use real broker, exchange, market-data, AI, or portfolio-management integrations.
- Do not bypass access controls or call third-party services.
- Use deterministic synthetic data and seeded examples only.
- Include explicit non-regulated, educational, and non-investment-advice disclaimers.

## Implementation

1. Create a small TypeScript CLI that loads synthetic market data from local seed files.
2. Model a research workflow with assets, prices, generated signals, risk metrics, and a simple backtest.
3. Add a mock AI research assistant that summarizes synthetic signals with deterministic text.
4. Provide a validation script that checks seed data integrity and expected workflow behavior.
5. Document setup, commands, clean-room scope, limitations, and disclaimers in `README.md`.

## Validation

- `npm run build` should type-check and compile the TypeScript sources.
- `npm run validate` should build the project and run deterministic validation assertions.
- The app should run locally with `npm start` and print a synthetic research workspace report.

## Deliverables

- `PLAN.md`
- TypeScript source under `src/`
- Synthetic seed data under `data/`
- Validation script under `src/validation/`
- `README.md` with usage and disclaimers
- Git commit pushed to `origin/main`
