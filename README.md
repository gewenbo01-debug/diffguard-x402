# DiffGuard x402 · Git Diff & AI Coding Agent PR Firewall

[![DiffGuard MCP](https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/diffguard-x402/badges/score.svg)](https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/diffguard-x402)
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-gewenbo01-debug-diffguard-x402-ddd9bcad/badge.svg)](https://www.tensorblock.co/mcp/servers/github-gewenbo01-debug-diffguard-x402-ddd9bcad)


Deterministic sub-5ms unified `git diff`, Pull Request, and pre-commit security firewall catching leaked `.env`/API keys, destructive `DROP TABLE` mutations, `rejectUnauthorized: false` TLS/CORS downgrades, `.skip()`/`|| true` CI tampering, and `git+http://` / `postinstall` lockfile hijacks.

## Links

- **Live:** [diffguard.psyverse.fun](https://diffguard.psyverse.fun)
- **Remote MCP:** `https://diffguard.psyverse.fun/mcp`
- **All-99-Kit Bundle ($59):** [sovereign-ai.psyverse.fun](https://sovereign-ai.psyverse.fun)
- **GitHub:** [github.com/gewenbo01-debug/diffguard-x402](https://github.com/gewenbo01-debug/diffguard-x402)

## Quick Start (Zero-Network Local CLI & Pre-Commit)

```bash
# Audit staged git diff locally before commit (zero network calls)
npx -y github:gewenbo01-debug/diffguard-x402 --git

# Pipe any git diff directly
git diff HEAD~1 | npx -y github:gewenbo01-debug/diffguard-x402 --stdin

# Run calibrated sample audit
npx -y github:gewenbo01-debug/diffguard-x402 --audit-patch --sample

# Local stdio MCP for Claude Code / Cursor
npx -y github:gewenbo01-debug/diffguard-x402 --stdio
```

## Paid x402 Endpoints (Base USDC `eip155:8453`)

- `POST /api/diff/audit-patch` — `$0.002`
- `POST /api/diff/audit-pr` — `$0.002`
- `POST /api/diff/harden` — `$0.003`
- `GET /api/diff/fixtures` — `$0.002`

## Part of Psyverse

Part of the [Psyverse](https://psyverse.fun) portfolio · [Official Payment Portal](https://psyverse.fun/payment).
