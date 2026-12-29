export const PORT = Number(process.env.PORT || 3000);
export const SERVICE_ID = "io.github.gewenbo01-debug/diffguard-x402";
export const SERVICE_NAME = "DiffGuard x402";
export const SERVICE_VERSION = "1.0.0";
export const CANONICAL_URL = "https://diffguard.psyverse.fun";
export const HUB_URL = "https://sovereign-ai.psyverse.fun";
export const PAYMENT_PORTAL = "https://psyverse.fun/payment";
export const PAYPAL_URL = "https://paypal.me/gewenbo888/19";
export const GITHUB_REPO_URL = "https://github.com/gewenbo01-debug/diffguard-x402";
export const GLAMA_CONNECTOR_URL = "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/diffguard-x402";
export const GLAMA_BADGE_URL = "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/diffguard-x402/badges/score.svg";

export const PAY_TO_ADDRESS = "0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C";
export const BASE_USDC_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
export const FACILITATOR_URL = process.env.X402_FACILITATOR_URL || "https://facilitator.payai.network";

export const LICENSE_SIGNING_SECRET =
  process.env.LICENSE_SIGNING_SECRET || "diffguard-x402-v1-hmac-signing-key-gewenbo";

export const PRICING = {
  auditPatchUsd: 0.002,
  auditPatchAtomic: "2000",
  auditPrUsd: 0.002,
  auditPrAtomic: "2000",
  hardenUsd: 0.003,
  hardenAtomic: "3000",
  fixturesUsd: 0.002,
  fixturesAtomic: "2000",
  kitUsd: 19,
};

export const EVM_PAYMENT_CHAINS = {
  base: {
    id: "base",
    chainId: 8453,
    name: "Base Mainnet",
    rpc: process.env.BASE_RPC_URL || "https://base-rpc.publicnode.com",
    tokens: { USDC: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" },
    decimals: 6,
    explorer: "https://basescan.org/tx/",
  },
  arbitrum: {
    id: "arbitrum",
    chainId: 42161,
    name: "Arbitrum One",
    rpc: process.env.ARBITRUM_RPC_URL || "https://arbitrum-one-rpc.publicnode.com",
    tokens: {
      USDC: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
      USDT: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
    },
    decimals: 6,
    explorer: "https://arbiscan.io/tx/",
  },
  polygon: {
    id: "polygon",
    chainId: 137,
    name: "Polygon PoS",
    rpc: process.env.POLYGON_RPC_URL || "https://polygon-bor-rpc.publicnode.com",
    tokens: {
      USDC: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
      USDT: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F",
    },
    decimals: 6,
    explorer: "https://polygonscan.com/tx/",
  },
  ethereum: {
    id: "ethereum",
    chainId: 1,
    name: "Ethereum Mainnet",
    rpc: process.env.ETH_RPC_URL || "https://ethereum-rpc.publicnode.com",
    tokens: {
      USDC: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      USDT: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
    },
    decimals: 6,
    explorer: "https://etherscan.io/tx/",
  },
  optimism: {
    id: "optimism",
    chainId: 10,
    name: "Optimism",
    rpc: process.env.OPTIMISM_RPC_URL || "https://mainnet.optimism.io",
    tokens: {
      USDC: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85",
      USDT: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58",
    },
    decimals: 6,
    explorer: "https://optimistic.etherscan.io/tx/",
  },
};

export const SAMPLE_SCENARIOS = [
  { mode: "patch", scenario: "unsafe_agent_pr", label: "AI Agent PR: DROP TABLE + TLS Disable + Auth Removal (BLOCK)" },
  { mode: "patch", scenario: "secret_env_commit", label: "Pre-Commit Leak: .env + AKIA/sk-live + Private Key (BLOCK)" },
  { mode: "pr", scenario: "ci_tampering_lockfile", label: "CI Tampering: test.skip + || true + git+http Lockfile (BLOCK)" },
  { mode: "patch", scenario: "clean_feature_diff", label: "Clean Tested Feature Patch with Zero Regressions (ALLOW)" },
  { mode: "harden", scenario: "unsafe_agent_pr", label: "Auto-Sanitize Patch & Strip Secret/Downgrade Hunks" },
  { mode: "fixtures", scenario: "all", label: "Generate All 4 Calibrated Git Diff Security Fixtures" },
];

export const DIFFGUARD_GUIDES = [
  {
    slug: "stop-ai-agent-git-diff-regressions",
    title: "Stop AI Coding Agents from Merging DROP TABLE, Auth Bypasses & .skip() in Git Diffs",
    description:
      "Deterministic sub-5ms pre-commit and PR patch firewall catching destructive SQL, disabled TLS checks, leaked secrets, and test-skipping tampering in unified diffs.",
    summary:
      "Autonomous coding agents often pass unit tests by skipping assertions (.skip, || true), disabling TLS verification, or deleting auth guards inside large multi-file patches that reviewers skim.",
    competitor: "Manual PR Review & Generic Linters",
    competitorRule:
      "ESLint and TypeScript compile cleanly even when an agent adds rejectUnauthorized: false, removes verifySignature(), or commits .env secrets in a 400-line patch.",
    pitfalls: [
      "Agents fixing failing CI by adding test.skip(), continue-on-error: true, or || true to workflow steps.",
      "Patches deleting webhook signature checks or auth middleware on '-' lines while leaving routes exposed.",
      "Adding unpinned git+http:// dependencies or postinstall shell hooks inside package.json diffs.",
    ],
    rows: [
      ["Audit Latency", "< 5ms deterministic unified-diff AST/hunk check", "20-45 min manual PR review"],
      ["Regression Defense", "Inspects both '+' additions and '-' security deletions", "Linters only check syntax"],
      ["Pricing", "$0.002 Base USDC per call or $19 MIT kit", "$290+/mo enterprise code scanners"],
    ],
    faqs: [
      {
        q: "How does DiffGuard catch silent security downgrades in a PR?",
        a: "DiffGuard parses unified diff hunks line-by-line, comparing '+' additions against '-' deletions to flag removed auth/signature/SSRF guards alongside newly introduced TLS or CORS bypasses.",
      },
      {
        q: "Can DiffGuard run locally as a git pre-commit hook with zero network calls?",
        a: "Yes. Run npx -y github:gewenbo01-debug/diffguard-x402 --git locally to inspect staged git diff output offline before every commit.",
      },
    ],
  },
  {
    slug: "pre-commit-secret-and-env-leak-gate",
    title: "Block .env Commits, AWS AKIA Keys & PEM Private Keys Before git push",
    description:
      "Zero-dependency pre-commit diff scanner catching .env additions, OpenAI/Stripe/GitHub tokens, and PEM keys before they enter git history.",
    summary:
      "Once an API key or .env file lands in a pushed commit, rotating credentials and scrubbing git reflogs costs hours of incident response.",
    competitor: "Regex-Only Pre-Commit Snippets",
    competitorRule:
      "Simple regex hooks miss binary key file additions (.pem, id_rsa, credentials.json), multi-line PEM headers, and diff-deleted security middleware.",
    pitfalls: [
      "Committing .env.local or service-account credentials.json alongside generated scaffold code.",
      "Hardcoding fallback secret strings like sk-live- or AKIA keys inside test fixtures.",
      "Bypassing local hooks with git commit --no-verify inside automated scripts.",
    ],
    rows: [
      ["Secret & Key Files", "Detects 12 credential prefixes + .env/.pem/.p12 diff paths", "Misses file-header additions"],
      ["Zero Data Retention", "Runs purely in local memory or stateless Edge", "No code leaves your pipeline"],
      ["CI Integration", "Exit code 1 on BLOCK verdict in GitHub Actions", "Manual grep scripts"],
    ],
    faqs: [
      {
        q: "Does DiffGuard send my proprietary diff to a third-party LLM?",
        a: "Never. All 10 rules (DG-01 through DG-10) execute deterministically in pure Node.js memory with zero LLM calls and zero payload storage.",
      },
      {
        q: "Which secret formats does DG-02 detect in diff additions?",
        a: "DG-02 flags AWS AKIA keys, GitHub ghp_/github_pat_ tokens, Stripe/OpenAI sk- keys, Slack xoxb- tokens, Google AIza keys, Stripe whsec_ secrets, and PEM private key blocks.",
      },
    ],
  },
  {
    slug: "detect-ci-test-tampering-and-lockfile-hijack",
    title: "Catch Test-Skipping Tampering, GitHub Actions || true & Lockfile Hijacks",
    description:
      "Automated diff firewall flagging .skip(), removed assertions, workflow continue-on-error tampering, and unpinned git+http dependencies.",
    summary:
      "Coding agents and compromised PRs frequently mask broken builds by appending || true in CI YAML, marking tests .skip, or adding postinstall scripts.",
    competitor: "Green CI Checkmarks Alone",
    competitorRule:
      "A green GitHub Actions checkmark hides the fact that the PR added continue-on-error: true or deleted 8 expect() assertions to make the suite pass.",
    pitfalls: [
      "Appending || true or continue-on-error: true to test/lint steps in .github/workflows/*.yml.",
      "Deleting expect()/assert calls on '-' diff lines without adding replacement assertions.",
      "Adding postinstall curl-to-bash commands or git+http:// registry URLs in package.json.",
    ],
    rows: [
      ["CI Tamper Check", "Flags DG-06 test skips, || true & deleted assertions", "Blind to deleted tests"],
      ["Supply Chain", "Flags DG-07 postinstall RCE & unpinned git+http deps", "Lockfile diffs often ignored"],
      ["Cost", "$0.002/call x402 or $19 one-time MIT hook kit", "Manual security audit"],
    ],
    faqs: [
      {
        q: "How does DiffGuard detect deleted assertions in a diff?",
        a: "Rule DG-06 tracks '-' lines removing assert/expect calls inside test files when corresponding '+' lines do not replace them.",
      },
      {
        q: "Can I use DiffGuard as a remote MCP server in Claude Code or Cursor?",
        a: "Yes. Connect to https://diffguard.psyverse.fun/mcp or run npx -y github:gewenbo01-debug/diffguard-x402 --stdio.",
      },
    ],
  },
  {
    slug: "git-diff-security-gate-for-autonomous-agents",
    title: "Deterministic Pre-Merge Security Gate for Claude Code, Devin & OpenClaw Agents",
    description:
      "Sub-5ms x402 and MCP diff verification gate for autonomous coding agents before git commit or pull request creation.",
    summary:
      "Before an autonomous coding agent opens a PR or runs git push, a deterministic diff firewall prevents destructive migrations, RCE calls, and secret leaks.",
    competitor: "LLM-as-a-Judge Code Review",
    competitorRule:
      "LLM reviewers cost $0.05-$0.30 per PR, take 10-40 seconds, and still hallucinate passes on subtle TLS or CORS downgrades.",
    pitfalls: [
      "Relying on the same coding model that wrote the patch to self-review security risks.",
      "Paying per-token LLM review costs on large lockfile or generated diffs.",
      "Allowing agents to run prisma migrate reset or DROP TABLE in migration diffs.",
    ],
    rows: [
      ["Speed & Determinism", "< 5ms repeatable rule verdict (ALLOW/REVIEW/BLOCK)", "10-40s stochastic LLM judge"],
      ["Cost Per PR", "$0.002 Base USDC (or $0 offline CLI)", "$0.05-$0.30+ LLM token burn"],
      ["MCP Native", "Streamable HTTP /mcp + local --stdio", "Custom wrapper needed"],
    ],
    faqs: [
      {
        q: "What verdict levels does DiffGuard return?",
        a: "DiffGuard returns ALLOW (riskScore 0), REVIEW (low/medium warnings), or BLOCK (critical/high risk findings like leaked keys, DROP TABLE, or disabled TLS).",
      },
      {
        q: "What is included in the $19 DiffGuard MIT Kit?",
        a: "A 6-file zero-dependency package: unified diff engine, pre-commit git hook, GitHub Actions PR gate workflow, secret/TLS rule pack, lockfile guard, and CI tamper blocker.",
      },
    ],
  },
  {
    slug: "stop-silent-tls-cors-and-auth-downgrades",
    title: "Detect Silent TLS, CORS & Webhook Auth Downgrades in Pull Request Diffs",
    description:
      "Catch rejectUnauthorized: false, NODE_TLS_REJECT_UNAUTHORIZED=0, wildcard credential CORS, and removed webhook verification in PR patches.",
    summary:
      "A single line like rejectUnauthorized: false or origin: '*' with credentials: true silently breaks transport and session security while passing every functional test.",
    competitor: "Standard Unit & Integration Tests",
    competitorRule:
      "Functional tests verify that endpoints respond 200 OK, not that TLS certificates, webhook HMAC signatures, or SSRF IP checks remain enforced.",
    pitfalls: [
      "Adding rejectUnauthorized: false or verify=False to work around local staging certificates.",
      "Setting Access-Control-Allow-Origin: * alongside Access-Control-Allow-Credentials: true.",
      "Commenting out verifySignature() or requireAuth middleware during hotfix debugging.",
    ],
    rows: [
      ["Downgrade Detection", "DG-04 & DG-08 catch TLS/CORS/HMAC removals in diff hunks", "Not tested by happy-path specs"],
      ["Auto-Remediation", "POST /api/diff/harden strips unsafe flags & secrets", "Manual patch editing"],
      ["Bundle Option", "$19 single kit or $59 All-99-Kit Bundle", "$1,000+ AppSec platform"],
    ],
    faqs: [
      {
        q: "Does DiffGuard handle multi-file git diff outputs?",
        a: "Yes. Pass any unified git diff containing multiple diff --git file headers and DiffGuard attributes findings to the exact file path and added/removed line.",
      },
      {
        q: "How does the All-99-Kit Sovereign AI Bundle work?",
        a: "For $59 one-time on Base/Polygon/Arbitrum/ETH/Optimism (or PayPal/WeChat/Alipay), you unlock DiffGuard plus all 98 sibling security and developer kits.",
      },
    ],
  },
];
