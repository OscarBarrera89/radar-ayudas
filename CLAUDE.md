# Radar de ayudas

Finds Spanish public grants and subsidies (BOE open data and the National Grants Database), extracts the key facts with an LLM (amount, deadline, who can apply, region) and answers questions with citations to the official source.

## How we work

- Spec-driven: `docs/spec.md` (what and why) → `docs/plan.md` (small tasks) → one branch and one pull request per task. A human reviews and merges every pull request.
- Tests for the logic; evals for the quality of the LLM output, run in CI.
- What people read is in Spanish: README, `docs/`, `NEXT.md`, `JOURNAL.md`, the demo page and pull requests. Code, comments and commit messages are in English.
- `NEXT.md` holds the next concrete step. `JOURNAL.md` gets one line per working session.
- Never commit secrets: API keys live in `.env`, which git ignores.

## Planned stack

TypeScript · NestJS (hexagonal architecture) · PostgreSQL + pgvector · Claude API · Docker · AWS · MCP server.
