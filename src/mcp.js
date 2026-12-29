import { CANONICAL_URL, PRICING, SERVICE_ID, SERVICE_NAME, SERVICE_VERSION } from "./config.js";
import {
  auditDiffPatch,
  auditLiveDiffUrl,
  auditPrFiles,
  auditPublicGithubPr,
  getSampleDiffAudit,
  getSampleHardenPlan,
  hardenDiffPatch,
  validateDiffInput,
} from "./diffEngine.js";
import { buildPaymentRequiredBody, extractPaymentHeader, verifyAndSettleX402 } from "./x402.js";

const TOOL_LIST = [
  {
    name: "audit_diff_patch",
    description:
      "Deterministic git diff & pre-commit firewall: flags DROP TABLE, leaked env-file/API keys, TLS/CORS downgrades, RCE eval/curl|bash & removed auth checks in unified diffs.",
    annotations: {
      title: "Git Diff & Pre-Commit Firewall",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        content: { type: "string", maxLength: 524288, description: "Unified git diff text" },
        url: { type: "string", format: "uri", description: "Optional public https:// .diff/.patch URL" },
        repo: { type: "string", description: "Optional GitHub owner/repo or owner/repo#123 PR ref" },
        filename: { type: "string", description: "Patch filename (e.g. agent-hotfix.patch)" },
        sample: { type: "boolean", description: "Return calibrated AI agent PR regression sample" },
      },
    },
  },
  {
    name: "audit_pr_files",
    description:
      "Inspect multi-file pull request diffs for CI test.skip tampering, || true workflow overrides, postinstall RCE, git+http deps & untested auth/payment edits.",
    annotations: {
      title: "Pull Request Multi-File Diff Auditor",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        files: {
          type: "array",
          items: { type: "object" },
          description: "Array of { path, patch } objects from PR files API",
        },
        content: { type: "string", maxLength: 524288, description: "Optional multi-file unified git diff" },
        repo: { type: "string", description: "Optional GitHub PR ref (owner/repo#123)" },
        sample: { type: "boolean", description: "Return calibrated CI tampering & lockfile hijack sample" },
      },
    },
  },
  {
    name: "harden_diff_patch",
    description:
      "Sanitize unified git diffs by stripping env-file/PEM hunks, removing DROP TABLE/TLS bypasses & restoring deleted auth or assertion lines in <5ms.",
    annotations: {
      title: "Deterministic Git Diff Sanitizer",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        content: { type: "string", maxLength: 524288, description: "Unified git diff to sanitize" },
        filename: { type: "string", description: "Patch filename (default patch.diff)" },
        sample: { type: "boolean", description: "Return calibrated patch sanitization sample" },
      },
    },
  },
  {
    name: "get_diffguard_health",
    description: "Check DiffGuard x402 service health, Base USDC treasury address, and deterministic diff rule engine status.",
    annotations: {
      title: "DiffGuard Service Health",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
  },
];

export const MCP_TOOLS = TOOL_LIST;

function jsonRpcResult(id, result) {
  return { jsonrpc: "2.0", id: id ?? null, result };
}

function jsonRpcError(id, code, message) {
  return { jsonrpc: "2.0", id: id ?? null, error: { code, message } };
}

async function runWithOptionalX402({ headers, baseUrl, pathname, amountAtomic, description, runner }) {
  const paymentPayload = extractPaymentHeader(headers);
  if (paymentPayload) {
    const resourceUrl = `${baseUrl}${pathname}`;
    const settled = await verifyAndSettleX402({ paymentPayload, amountAtomic, resourceUrl, description });
    if (!settled.ok) {
      return {
        isError: true,
        content: [{ type: "text", text: JSON.stringify(buildPaymentRequiredBody({ amountAtomic, resourceUrl, description })) }],
      };
    }
  }
  const out = await runner();
  return { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] };
}

export async function handleMcpRequest(rpc, { baseUrl = CANONICAL_URL, headers = {} } = {}) {
  if (!rpc || typeof rpc !== "object") return jsonRpcError(null, -32600, "Invalid JSON-RPC request");
  const { id, method, params } = rpc;

  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return null;
  }

  if (method === "initialize") {
    return jsonRpcResult(id, {
      protocolVersion: "2024-11-05",
      capabilities: { tools: {} },
      serverInfo: { name: SERVICE_ID, title: SERVICE_NAME, version: SERVICE_VERSION },
    });
  }

  if (method === "ping") {
    return jsonRpcResult(id, {});
  }

  if (method === "tools/list") {
    return jsonRpcResult(id, { tools: TOOL_LIST });
  }

  if (method === "tools/call") {
    const name = params?.name;
    const args = params?.arguments || {};

    if (name === "get_diffguard_health") {
      return jsonRpcResult(id, {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                ok: true,
                service: SERVICE_ID,
                version: SERVICE_VERSION,
                canonicalUrl: CANONICAL_URL,
                tools: TOOL_LIST.length,
                rules: 10,
                pricingUsd: { auditPatch: 0.002, auditPr: 0.002, harden: 0.003, fixtures: 0.002 },
              },
              null,
              2
            ),
          },
        ],
      });
    }

    if (name === "audit_diff_patch") {
      if (!args.sample && !args.content && !args.url && !args.repo) {
        return jsonRpcResult(id, {
          isError: true,
          content: [{ type: "text", text: "Provide content, url, repo, or set sample=true." }],
        });
      }
      const validationErr = validateDiffInput(args);
      if (validationErr) return jsonRpcResult(id, { isError: true, content: [{ type: "text", text: validationErr }] });
      const res = await runWithOptionalX402({
        headers,
        baseUrl,
        pathname: "/api/diff/audit-patch",
        amountAtomic: PRICING.auditPatchAtomic,
        description: "Git Diff & Pre-Commit Security Audit",
        runner: async () => {
          if (args.url) return auditLiveDiffUrl(args.url);
          if (args.repo) return auditPublicGithubPr(args.repo);
          if (args.sample) return getSampleDiffAudit("unsafe_agent_pr");
          return auditDiffPatch({ content: args.content, filename: args.filename || "patch.diff" });
        },
      });
      return jsonRpcResult(id, res);
    }

    if (name === "audit_pr_files") {
      if (!args.sample && !args.content && !args.files && !args.repo) {
        return jsonRpcResult(id, {
          isError: true,
          content: [{ type: "text", text: "Provide files[], content, repo, or set sample=true." }],
        });
      }
      const validationErr = validateDiffInput(args);
      if (validationErr) return jsonRpcResult(id, { isError: true, content: [{ type: "text", text: validationErr }] });
      const res = await runWithOptionalX402({
        headers,
        baseUrl,
        pathname: "/api/diff/audit-pr",
        amountAtomic: PRICING.auditPrAtomic,
        description: "Pull Request Multi-File Diff & Supply-Chain Audit",
        runner: async () => {
          if (args.repo) return auditPublicGithubPr(args.repo);
          if (args.sample) return getSampleDiffAudit("ci_tampering_lockfile");
          if (Array.isArray(args.files)) return auditPrFiles({ files: args.files });
          return auditDiffPatch({ content: args.content || "", filename: "pull-request.diff" });
        },
      });
      return jsonRpcResult(id, res);
    }

    if (name === "harden_diff_patch") {
      if (!args.sample && !args.content) {
        return jsonRpcResult(id, {
          isError: true,
          content: [{ type: "text", text: "Provide content or set sample=true." }],
        });
      }
      const validationErr = args.content ? validateDiffInput({ content: args.content }) : null;
      if (validationErr) return jsonRpcResult(id, { isError: true, content: [{ type: "text", text: validationErr }] });
      const res = await runWithOptionalX402({
        headers,
        baseUrl,
        pathname: "/api/diff/harden",
        amountAtomic: PRICING.hardenAtomic,
        description: "Deterministic Git Diff Patch Sanitization",
        runner: async () =>
          args.sample
            ? getSampleHardenPlan("unsafe_agent_pr")
            : hardenDiffPatch({ content: args.content, filename: args.filename || "patch.diff" }),
      });
      return jsonRpcResult(id, res);
    }

    return jsonRpcError(id, -32601, `Unknown tool: ${name}`);
  }

  return jsonRpcError(id, -32601, `Method not found: ${method}`);
}
