import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  auditDiffPatch,
  generateDiffFixtures,
  getSampleDiffAudit,
  hardenDiffPatch,
  parseGithubTarget,
  validateDiffInput,
} from "../src/diffEngine.js";
import { routeRequest } from "../src/router.js";
import { buildZipBuffer, evaluateTransferReceipt, signKitToken, verifyKitToken } from "../src/txVerifier.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

// 1. Deterministic engine checks
const prAudit = getSampleDiffAudit("unsafe_agent_pr");
assert.equal(prAudit.verdict, "BLOCK");
assert.ok(prAudit.findings.some((f) => f.ruleId === "DG-01"));
assert.ok(prAudit.findings.some((f) => f.ruleId === "DG-04"));
assert.ok(prAudit.findings.some((f) => f.ruleId === "DG-08"));

const envAudit = getSampleDiffAudit("secret_env_commit");
assert.equal(envAudit.verdict, "BLOCK");
assert.ok(envAudit.findings.some((f) => f.ruleId === "DG-02"));
assert.ok(envAudit.findings.some((f) => f.ruleId === "DG-03"));

const ciAudit = getSampleDiffAudit("ci_tampering_lockfile");
assert.equal(ciAudit.verdict, "BLOCK");
assert.ok(ciAudit.findings.some((f) => f.ruleId === "DG-06"));
assert.ok(ciAudit.findings.some((f) => f.ruleId === "DG-07"));

const cleanAudit = getSampleDiffAudit("clean_feature_diff");
assert.equal(cleanAudit.verdict, "ALLOW");
assert.equal(cleanAudit.riskScore, 0);
assert.equal(cleanAudit.readinessScore, 100);

const hardened = hardenDiffPatch({
  content: `+DROP TABLE users;\n+rejectUnauthorized: false`,
  filename: "agent.patch",
});
assert.equal(hardened.postAudit.verdict, "ALLOW");
assert.equal(hardened.postAudit.riskScore, 0);

const fullHarden = hardenDiffPatch({
  content: `diff --git a/.env b/.env\n+++ b/.env\n+AWS_KEY=AKIAIOSFODNN7EXAMPLE123\ndiff --git a/src/auth.js b/src/auth.js\n+++ b/src/auth.js\n-  verifySignature(req);\n+  rejectUnauthorized: false\ndiff --git a/test/auth.test.js b/test/auth.test.js\n+++ b/test/auth.test.js\n+  assert.equal(1, 1);`,
  filename: "mixed.patch",
});
assert.equal(fullHarden.postAudit.verdict, "ALLOW");
assert.equal(fullHarden.postAudit.riskScore, 0);

const fixtures = generateDiffFixtures({ scenario: "all" });
assert.equal(fixtures.fixturesCount, 4);

assert.ok(validateDiffInput({ url: "http://169.254.169.254/latest/meta-data" }));
assert.ok(validateDiffInput({ repo: "http://127.0.0.1/a/b" }));
assert.equal(parseGithubTarget("https://github.com/gewenbo01-debug/diffguard-x402/pull/12")?.prNumber, 12);
assert.equal(validateDiffInput({ repo: "gewenbo01-debug/diffguard-x402" }), null);

// 2. ZIP & HMAC & Multi-Chain ERC20 receipt verification
const zipBuf = buildZipBuffer();
assert.equal(zipBuf.readUInt32LE(0), 0x04034b50);
const tok = signKitToken({ txHash: "0x" + "a".repeat(64), chain: "base", symbol: "USDC", amountUsd: 19 });
assert.equal(verifyKitToken(tok).valid, true);
assert.equal(verifyKitToken(tok + "x").valid, false);

const polyReceipt = {
  status: "0x1",
  logs: [
    {
      address: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
      topics: [
        "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
        "0x" + "0".repeat(64),
        "0x000000000000000000000000240c74a953fc04fe8cd713c68b53e94d9b449f8c",
      ],
      data: "0x" + (19000000).toString(16).padStart(64, "0"),
    },
  ],
};
assert.equal(evaluateTransferReceipt({ receipt: polyReceipt, chainKey: "polygon" }).ok, true);

// 3. HTTP server & x402 / MCP integration checks
const server = http.createServer((req, res) => routeRequest(req, res));
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const base = `http://127.0.0.1:${port}`;

try {
  const getPaths = [
    "/",
    "/icon.svg",
    "/robots.txt",
    "/sitemap.xml",
    "/llms.txt",
    "/.well-known/x402.json",
    "/.well-known/mcp.json",
    "/openapi.json",
    "/api/health",
    "/api/sample/patch",
    "/api/sample/pr",
    "/api/sample/harden",
    "/api/sample/fixtures",
    "/api/kit-manifest",
    "/api/sample-kit",
    "/badge.svg?scenario=unsafe_agent_pr",
    "/report?scenario=unsafe_agent_pr",
    "/guides/stop-ai-agent-git-diff-regressions",
  ];
  for (const p of getPaths) {
    const r = await fetch(`${base}${p}`);
    assert.equal(r.status, 200, `GET ${p} failed`);
    const h = await fetch(`${base}${p}`, { method: "HEAD" });
    assert.equal(h.status, 200, `HEAD ${p} failed`);
  }

  for (const paid of ["/api/diff/audit-patch", "/api/diff/audit-pr", "/api/diff/harden"]) {
    const r = await fetch(`${base}${paid}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: "+DROP TABLE users;" }),
    });
    assert.equal(r.status, 402, `POST ${paid} should return 402`);
    assert.ok(r.headers.get("payment-required"), `POST ${paid} missing PAYMENT-REQUIRED`);
  }

  const fRes = await fetch(`${base}/api/diff/fixtures`);
  assert.equal(fRes.status, 402);
  assert.ok(fRes.headers.get("payment-required"));

  const mcpInit = await fetch(`${base}/mcp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize" }),
  });
  assert.equal(mcpInit.status, 200);
  const initJson = await mcpInit.json();
  assert.equal(initJson.result.serverInfo.name, "io.github.gewenbo01-debug/diffguard-x402");

  const mcpTools = await fetch(`${base}/mcp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list" }),
  });
  const toolsJson = await mcpTools.json();
  assert.equal(toolsJson.result.tools.length, 4);
  assert.ok(toolsJson.result.tools.every((t) => t.annotations?.readOnlyHint === true));
} finally {
  server.close();
}

// 4. CLI & stdio roundtrip
const cliSample = spawnSync("node", [path.join(ROOT, "bin/cli.mjs"), "--audit-patch", "--sample"], {
  encoding: "utf8",
});
assert.equal(cliSample.status, 0);
assert.equal(JSON.parse(cliSample.stdout).verdict, "BLOCK");

const stdioOut = spawnSync(
  "node",
  [path.join(ROOT, "bin/cli.mjs"), "--stdio"],
  {
    input: JSON.stringify({ jsonrpc: "2.0", id: 9, method: "tools/list" }) + "\n",
    encoding: "utf8",
  }
);
assert.equal(stdioOut.status, 0);
assert.equal(JSON.parse(stdioOut.stdout.trim()).result.tools.length, 4);

console.log("ALL DIFFGUARD-X402 TESTS PASSED!");
