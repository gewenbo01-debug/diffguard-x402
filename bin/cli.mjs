#!/usr/bin/env node
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import {
  auditDiffPatch,
  generateDiffFixtures,
  getSampleDiffAudit,
  getSampleHardenPlan,
  hardenDiffPatch,
} from "../src/diffEngine.js";
import { handleMcpRequest } from "../src/mcp.js";

const args = process.argv.slice(2);

function getArg(flag, fallback = null) {
  const idx = args.indexOf(flag);
  if (idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith("--")) return args[idx + 1];
  return fallback;
}

if (args.includes("--stdio")) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const rpc = JSON.parse(trimmed);
      const reply = await handleMcpRequest(rpc);
      if (reply !== null) process.stdout.write(`${JSON.stringify(reply)}\n`);
    } catch (err) {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } })}\n`
      );
    }
  });
} else if (args.includes("--stdin")) {
  const text = fs.readFileSync(0, "utf8");
  const out = auditDiffPatch({ content: text, filename: "stdin.diff" });
  console.log(JSON.stringify(out, null, 2));
  if (out.verdict === "BLOCK") process.exitCode = 1;
} else if (args.includes("--git")) {
  const diff = execSync("git diff --cached -U3", { encoding: "utf8" });
  if (!diff.trim()) {
    console.log(JSON.stringify({ ok: true, verdict: "ALLOW", summary: "No staged git changes." }, null, 2));
  } else {
    const out = auditDiffPatch({ content: diff, filename: "git-staged.diff" });
    console.log(JSON.stringify(out, null, 2));
    if (out.verdict === "BLOCK") process.exitCode = 1;
  }
} else if (args.includes("--audit-patch")) {
  const target = getArg("--audit-patch");
  const scenario = getArg("--scenario", "unsafe_agent_pr");
  if (args.includes("--sample") || !target) {
    console.log(JSON.stringify(getSampleDiffAudit(scenario), null, 2));
  } else {
    const text = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : target;
    const out = auditDiffPatch({ content: text, filename: path.basename(target) });
    console.log(JSON.stringify(out, null, 2));
    if (out.verdict === "BLOCK") process.exitCode = 1;
  }
} else if (args.includes("--audit-pr")) {
  const target = getArg("--audit-pr");
  const scenario = getArg("--scenario", "ci_tampering_lockfile");
  if (args.includes("--sample") || !target) {
    console.log(JSON.stringify(getSampleDiffAudit(scenario), null, 2));
  } else {
    const text = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : target;
    const out = auditDiffPatch({ content: text, filename: path.basename(target) });
    console.log(JSON.stringify(out, null, 2));
    if (out.verdict === "BLOCK") process.exitCode = 1;
  }
} else if (args.includes("--harden")) {
  const target = getArg("--harden");
  if (args.includes("--sample") || !target) {
    console.log(JSON.stringify(getSampleHardenPlan("unsafe_agent_pr"), null, 2));
  } else {
    const text = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : target;
    console.log(JSON.stringify(hardenDiffPatch({ content: text, filename: path.basename(target) }), null, 2));
  }
} else if (args.includes("--fixtures")) {
  console.log(JSON.stringify(generateDiffFixtures({ scenario: getArg("--fixtures", "all") }), null, 2));
} else {
  console.log(`DiffGuard x402 CLI (https://diffguard.psyverse.fun)
Usage:
  diffguard-x402 --stdio
  diffguard-x402 --git
  git diff | diffguard-x402 --stdin
  diffguard-x402 --audit-patch <agent.patch>
  diffguard-x402 --audit-patch --sample [--scenario unsafe_agent_pr|secret_env_commit|clean_feature_diff]
  diffguard-x402 --audit-pr --sample
  diffguard-x402 --harden <agent.patch>
  diffguard-x402 --fixtures [all|unsafe_agent_pr|secret_env_commit|ci_tampering_lockfile]`);
}
