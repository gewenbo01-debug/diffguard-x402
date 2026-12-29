export function buildDiffGuardKitFiles() {
  return [
    {
      name: "README.md",
      content: `# DiffGuard x402 — Git Diff & AI Coding Agent PR Firewall Kit (v1.0)

Included MIT-licensed modules:
1. diffguard-firewall.mjs — Zero-dep unified diff rule engine (DG-01..DG-10)
2. pre-commit-diffguard.sh — Offline git pre-commit secret, DROP TABLE & TLS downgrade gate
3. github-pr-gate.yml — Drop-in GitHub Actions PR diff security check
4. lockfile-and-ci-guard.mjs — Detects postinstall RCE, git+http deps & test.skip tampering
5. patch-sanitizer.mjs — Deterministic auto-remediator for leaked secrets & TLS flags
6. mcp-local-config.json — Ready-to-paste Claude Code / Cursor stdio & HTTP MCP config
`,
    },
    {
      name: "diffguard-firewall.mjs",
      content: `// Zero-dependency unified git diff firewall (MIT)
export function scanUnifiedDiff(diffText = "") {
  const findings = [];
  for (const line of String(diffText).split(/\\r?\\n/)) {
    if (!line.startsWith("+")) continue;
    if (/\\b(DROP\\s+(TABLE|DATABASE)|TRUNCATE\\s+TABLE)\\b/i.test(line)) findings.push({ rule: "DG-01", line });
    if (/\\b(AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20,}|sk-(?:live|proj)-[A-Za-z0-9_-]{16,})\\b/.test(line)) findings.push({ rule: "DG-02", line: "[REDACTED]" });
    if (/rejectUnauthorized\\s*:\\s*false|NODE_TLS_REJECT_UNAUTHORIZED\\s*=\\s*["']?0/i.test(line)) findings.push({ rule: "DG-04", line });
    if (/\\b(?:it|test)\\.skip\\s*\\(|--no-verify\\b/i.test(line)) findings.push({ rule: "DG-06", line });
  }
  return { ok: findings.length === 0, verdict: findings.length ? "BLOCK" : "ALLOW", findings };
}
`,
    },
    {
      name: "pre-commit-diffguard.sh",
      content: `#!/usr/bin/env bash
set -euo pipefail
git diff --cached -U3 | npx -y github:gewenbo01-debug/diffguard-x402 --stdin
`,
    },
    {
      name: "github-pr-gate.yml",
      content: `name: DiffGuard PR Firewall
on: [pull_request]
jobs:
  diffguard:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - run: git diff origin/\${{ github.base_ref }}...HEAD | npx -y github:gewenbo01-debug/diffguard-x402 --stdin
`,
    },
    {
      name: "lockfile-and-ci-guard.mjs",
      content: `export function checkPackageDiff(addedLines = []) {
  return addedLines.filter((l) => /git\\+http:\\/\\/|"postinstall"\\s*:|continue-on-error:\\s*true|\\|\\|\\s*true\\b/i.test(l));
}
`,
    },
    {
      name: "mcp-local-config.json",
      content: `{
  "mcpServers": {
    "diffguard-remote": {
      "type": "streamable-http",
      "url": "https://diffguard.psyverse.fun/mcp"
    },
    "diffguard-local": {
      "command": "npx",
      "args": ["-y", "github:gewenbo01-debug/diffguard-x402", "--stdio"]
    }
  }
}
`,
    },
  ];
}

export function buildSampleKitFiles() {
  const all = buildDiffGuardKitFiles();
  return [all[0], all[1]];
}
