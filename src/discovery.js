import {
  BASE_USDC_ADDRESS,
  CANONICAL_URL,
  DIFFGUARD_GUIDES,
  GITHUB_REPO_URL,
  HUB_URL,
  PAYMENT_PORTAL,
  PAY_TO_ADDRESS,
  PRICING,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
} from "./config.js";
import { generateDiffFixtures, getSampleDiffAudit, getSampleHardenPlan } from "./diffEngine.js";

function buildAccept(amountAtomic, description, resourceUrl) {
  return [
    {
      scheme: "exact",
      network: "eip155:8453",
      amount: String(amountAtomic),
      asset: BASE_USDC_ADDRESS,
      payTo: PAY_TO_ADDRESS,
      maxTimeoutSeconds: 120,
      extra: {
        name: "USD Coin",
        version: "2",
        resource: resourceUrl,
        description,
      },
    },
  ];
}

export function buildX402Catalog(baseUrl = CANONICAL_URL) {
  const endpoints = [
    {
      method: "POST",
      url: `${baseUrl}/api/diff/audit-patch`,
      pricing: "$0.002 USDC (Base)",
      description:
        "Deterministic unified git diff & pre-commit firewall catching DROP TABLE, leaked .env/keys, TLS/CORS downgrades & test-skipping tampering ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.auditPatchAtomic,
        "Git Diff & Pre-Commit Security Audit ($0.002 Base USDC)",
        `${baseUrl}/api/diff/audit-patch`
      ),
    },
    {
      method: "POST",
      url: `${baseUrl}/api/diff/audit-pr`,
      pricing: "$0.002 USDC (Base)",
      description:
        "Multi-file Pull Request diff & lockfile audit catching removed auth checks, postinstall RCE, git+http deps & untested security edits ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.auditPrAtomic,
        "Pull Request Multi-File Diff & Supply-Chain Audit ($0.002 Base USDC)",
        `${baseUrl}/api/diff/audit-pr`
      ),
    },
    {
      method: "POST",
      url: `${baseUrl}/api/diff/harden`,
      pricing: "$0.003 USDC (Base)",
      description:
        "Auto-sanitize unified git diffs by stripping .env hunks, neutralizing DROP TABLE/TLS bypasses & restoring deleted auth/assert lines in <5ms ($0.003 Base USDC)",
      accepts: buildAccept(
        PRICING.hardenAtomic,
        "Deterministic Git Diff Patch Sanitization ($0.003 Base USDC)",
        `${baseUrl}/api/diff/harden`
      ),
    },
    {
      method: "GET",
      url: `${baseUrl}/api/diff/fixtures`,
      pricing: "$0.002 USDC (Base)",
      description:
        "Generate 4 calibrated AI-agent PR regression, secret leak, CI tampering & clean diff chaos fixtures ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.fixturesAtomic,
        "Calibrated Git Diff Security Chaos Fixtures ($0.002 Base USDC)",
        `${baseUrl}/api/diff/fixtures`
      ),
    },
  ];

  return {
    version: "x402/2",
    x402Version: 2,
    service: `${SERVICE_NAME} — Deterministic Git Diff, AI Coding Agent Patch & PR Security Firewall`,
    payTo: PAY_TO_ADDRESS,
    network: "eip155:8453",
    sampleUrl: `${baseUrl}/api/sample/patch`,
    resources: endpoints.map((e) => e.url),
    accepts: endpoints[0].accepts,
    endpoints,
    discovery: {
      mcp: `${baseUrl}/mcp`,
      mcpManifest: `${baseUrl}/.well-known/mcp.json`,
      openapi: `${baseUrl}/openapi.json`,
      llms: `${baseUrl}/llms.txt`,
    },
    hub: HUB_URL,
  };
}

export function buildMcpManifest(baseUrl = CANONICAL_URL) {
  return {
    name: SERVICE_ID,
    displayName: SERVICE_NAME,
    version: SERVICE_VERSION,
    description:
      "Git Diff, AI coding agent patch & PR security firewall catching leaked secrets, DROP TABLE, TLS/auth downgrades, CI test.skip tampering & lockfile hijacks via x402 ($0.002), Streamable HTTP MCP & CLI.",
    url: baseUrl,
    remotes: [{ type: "streamable-http", url: `${baseUrl}/mcp` }],
    x402: {
      network: "eip155:8453",
      asset: BASE_USDC_ADDRESS,
      payTo: PAY_TO_ADDRESS,
      endpoints: [
        { path: "/api/diff/audit-patch", method: "POST", priceUsd: "0.002", amountAtomic: PRICING.auditPatchAtomic },
        { path: "/api/diff/audit-pr", method: "POST", priceUsd: "0.002", amountAtomic: PRICING.auditPrAtomic },
        { path: "/api/diff/harden", method: "POST", priceUsd: "0.003", amountAtomic: PRICING.hardenAtomic },
        { path: "/api/diff/fixtures", method: "GET", priceUsd: "0.002", amountAtomic: PRICING.fixturesAtomic },
      ],
    },
    repository: GITHUB_REPO_URL,
  };
}

export function buildOpenApiSpec(baseUrl = CANONICAL_URL) {
  const samplePatch = getSampleDiffAudit("unsafe_agent_pr");
  const samplePr = getSampleDiffAudit("ci_tampering_lockfile");
  const sampleHarden = getSampleHardenPlan("unsafe_agent_pr");
  const sampleFixtures = generateDiffFixtures({ scenario: "all" });

  return {
    openapi: "3.1.0",
    info: {
      title: SERVICE_NAME,
      version: SERVICE_VERSION,
      description:
        "Deterministic Git Diff, AI Coding Agent Patch & PR Security Firewall via x402 ($0.002) & MCP.",
      contact: { name: "Psyverse", url: PAYMENT_PORTAL },
      "x-guidance": `1. Test FREE /api/health, /api/sample/patch, /api/sample/pr, /api/sample/harden, /api/sample/fixtures, or /mcp first. 2. Paid x402 routes require EIP-3009 Base USDC to ${PAY_TO_ADDRESS} via PAYMENT-SIGNATURE ($0.002-$0.003). 3. Self-host the $19 DiffGuard Kit via POST /api/verify-tx.`,
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/health": {
        get: {
          operationId: "getHealth",
          summary: "Service health and endpoint pricing",
          security: [],
          responses: { "200": { description: "Healthy service status JSON" } },
        },
      },
      "/api/sample/patch": {
        get: {
          operationId: "getSamplePatchAudit",
          summary: "Free calibrated AI agent DROP TABLE & TLS downgrade diff audit sample",
          security: [],
          responses: { "200": { description: "Deterministic git diff audit JSON" } },
        },
      },
      "/api/sample/pr": {
        get: {
          operationId: "getSamplePrAudit",
          summary: "Free calibrated CI test.skip tampering & lockfile hijack PR audit sample",
          security: [],
          responses: { "200": { description: "Deterministic PR diff audit JSON" } },
        },
      },
      "/api/sample/harden": {
        get: {
          operationId: "getSampleDiffHarden",
          summary: "Free calibrated patch sanitization diff preview",
          security: [],
          responses: { "200": { description: "Sanitized diff JSON" } },
        },
      },
      "/api/sample/fixtures": {
        get: {
          operationId: "getSampleDiffFixtures",
          summary: "Free calibrated git diff security chaos fixtures",
          security: [],
          responses: { "200": { description: "Chaos fixtures JSON" } },
        },
      },
      "/api/diff/audit-patch": {
        post: {
          operationId: "auditDiffPatch",
          summary: "Audit unified git diff patch for secrets, DROP TABLE, TLS/CORS downgrades & deleted guards ($0.002 Base USDC)",
          "x-payment-info": {
            protocols: ["x402"],
            pricingMode: "fixed",
            price: "0.002",
            currency: "USDC",
            network: "eip155:8453",
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    content: { type: "string" },
                    filename: { type: "string" },
                    repo: { type: "string" },
                  },
                },
                example: {
                  content: "+DROP TABLE IF EXISTS user_sessions;\n+process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';",
                  filename: "agent-hotfix.patch",
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Deterministic diff patch audit JSON",
              content: { "application/json": { example: samplePatch } },
            },
            "402": { description: "Payment Required (x402 EIP-3009 Base USDC)" },
          },
        },
      },
      "/api/diff/audit-pr": {
        post: {
          operationId: "auditPrFiles",
          summary: "Audit multi-file PR patches, GitHub PR refs, CI workflows & package.json diffs ($0.002 Base USDC)",
          "x-payment-info": {
            protocols: ["x402"],
            pricingMode: "fixed",
            price: "0.002",
            currency: "USDC",
            network: "eip155:8453",
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    files: { type: "array", items: { type: "object" } },
                    content: { type: "string" },
                    repo: { type: "string" },
                  },
                },
                example: {
                  content: "diff --git a/.github/workflows/ci.yml b/.github/workflows/ci.yml\n+      - run: npm test || true",
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Deterministic PR audit JSON",
              content: { "application/json": { example: samplePr } },
            },
            "402": { description: "Payment Required (x402 EIP-3009 Base USDC)" },
          },
        },
      },
      "/api/diff/harden": {
        post: {
          operationId: "hardenDiffPatch",
          summary: "Strip .env hunks, secrets, DROP TABLE & TLS/test-skip bypasses from unified diff ($0.003 Base USDC)",
          "x-payment-info": {
            protocols: ["x402"],
            pricingMode: "fixed",
            price: "0.003",
            currency: "USDC",
            network: "eip155:8453",
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    content: { type: "string" },
                    filename: { type: "string" },
                  },
                },
                example: {
                  content: "+rejectUnauthorized: false\n+DROP TABLE users;",
                  filename: "agent.patch",
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Sanitized patch output JSON",
              content: { "application/json": { example: sampleHarden } },
            },
            "402": { description: "Payment Required (x402 EIP-3009 Base USDC)" },
          },
        },
      },
      "/api/diff/fixtures": {
        get: {
          operationId: "getDiffFixtures",
          summary: "Generate calibrated git diff security chaos fixtures ($0.002 Base USDC)",
          parameters: [
            {
              name: "scenario",
              in: "query",
              required: false,
              schema: { type: "string", default: "all" },
              description: "Fixture scenario key or 'all'",
            },
          ],
          "x-payment-info": {
            protocols: ["x402"],
            pricingMode: "fixed",
            price: "0.002",
            currency: "USDC",
            network: "eip155:8453",
          },
          responses: {
            "200": {
              description: "Git diff chaos fixtures JSON",
              content: { "application/json": { example: sampleFixtures } },
            },
            "402": { description: "Payment Required (x402 EIP-3009 Base USDC)" },
          },
        },
      },
    },
  };
}

export function buildLlmsTxt(baseUrl = CANONICAL_URL) {
  return `# ${SERVICE_NAME}
> Deterministic sub-5ms Git Diff, AI Coding Agent Patch & PR Security Firewall (Base USDC x402 + Streamable HTTP MCP + Zero-Network CLI).

- Live Web: ${baseUrl}/
- Remote MCP: ${baseUrl}/mcp
- x402 Discovery: ${baseUrl}/.well-known/x402.json
- OpenAPI 3.1: ${baseUrl}/openapi.json
- GitHub: ${GITHUB_REPO_URL}
- CLI: npx -y github:gewenbo01-debug/diffguard-x402 --audit-patch --sample

## Free Endpoints
- GET ${baseUrl}/api/health
- GET ${baseUrl}/api/sample/patch
- GET ${baseUrl}/api/sample/pr
- GET ${baseUrl}/api/sample/harden
- GET ${baseUrl}/api/sample/fixtures
- GET ${baseUrl}/api/sample-kit

## Paid x402 Endpoints (Base USDC eip155:8453 -> ${PAY_TO_ADDRESS})
- POST ${baseUrl}/api/diff/audit-patch ($0.002)
- POST ${baseUrl}/api/diff/audit-pr ($0.002)
- POST ${baseUrl}/api/diff/harden ($0.003)
- GET ${baseUrl}/api/diff/fixtures ($0.002)

## Guides
${DIFFGUARD_GUIDES.map((g) => `- ${baseUrl}/guides/${g.slug}: ${g.title}`).join("\n")}
`;
}
