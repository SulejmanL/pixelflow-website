/**
 * Zero-dependency static security & production-readiness analyzer for n8n workflow JSONs.
 * Shared across the Pixelflow browser sandbox, unit tests, and the standalone CLI / GitHub Action.
 */

export type LintSeverity = "fail" | "warn" | "info";
export type LintCategory = "security" | "reliability";

export type LintRuleMeta = {
  id: string;
  category: LintCategory;
  defaultSeverity: LintSeverity;
  title: string;
  rationale: string;
};

export type LintFinding = {
  ruleId: string;
  severity: LintSeverity;
  category: LintCategory;
  nodeName: string;
  nodeType: string;
  title: string;
  detail: string;
  fix: string;
};

export type NodeInventoryItem = {
  name: string;
  type: string;
  disabled: boolean;
  isTrigger: boolean;
  isExternalIo: boolean;
  hasCredentials: boolean;
  hasErrorHandling: boolean;
  findingCount: number;
};

export type WorkflowLintReport = {
  workflowName: string;
  overallScore: number;
  securityScore: number;
  reliabilityScore: number;
  grade: "PRODUCTION READY" | "NEEDS HARDENING" | "HIGH RISK";
  counts: {
    fail: number;
    warn: number;
    info: number;
    totalNodes: number;
    triggers: number;
    externalCalls: number;
    credentialedNodes: number;
  };
  findings: LintFinding[];
  nodes: NodeInventoryItem[];
};

type RawN8nNode = {
  id?: string;
  name?: string;
  type?: string;
  typeVersion?: number;
  disabled?: boolean;
  retryOnFail?: boolean;
  onError?: string;
  credentials?: Record<string, unknown>;
  parameters?: Record<string, unknown>;
};

type RawN8nWorkflow = {
  id?: string;
  name?: string;
  nodes?: RawN8nNode[];
  connections?: Record<string, Record<string, Array<Array<{ node?: string; type?: string; index?: number }>>>>;
  pinData?: Record<string, unknown>;
  settings?: Record<string, unknown>;
  meta?: Record<string, unknown>;
  versionId?: string;
};

export const LINT_RULES: LintRuleMeta[] = [
  {
    id: "SEC-001",
    category: "security",
    defaultSeverity: "fail",
    title: "Hardcoded API key, bearer token, or secret literal",
    rationale: "Inline secrets in Code or HTTP Request parameters leak into Git history, execution logs, and shared JSON blueprints.",
  },
  {
    id: "SEC-002",
    category: "security",
    defaultSeverity: "warn",
    title: "Unconfigured secret placeholder in node parameters",
    rationale: "Placeholder secret constants in Code nodes bypass n8n's encrypted credential vault and tempt inline key pasting.",
  },
  {
    id: "SEC-003",
    category: "security",
    defaultSeverity: "fail",
    title: "Public Webhook without strict CORS origin allowlist or auth",
    rationale: "Unauthenticated webhooks with wildcard, missing, or localhost allowedOrigins let external sites trigger compute and scrape outputs.",
  },
  {
    id: "SEC-004",
    category: "security",
    defaultSeverity: "fail",
    title: "SSRF risk on dynamic URL fetcher",
    rationale: "Fetching user-supplied URLs without disabling automatic redirects and rejecting private/metadata IPs exposes localhost, Docker, and cloud metadata services.",
  },
  {
    id: "SEC-005",
    category: "security",
    defaultSeverity: "warn",
    title: "Spoofable client IP extraction (cf-connecting-ip / x-forwarded-for[0])",
    rationale: "Attackers can forge CF-Connecting-IP or prepend fake IPs to X-Forwarded-For to bypass per-IP rate limits.",
  },
  {
    id: "SEC-006",
    category: "security",
    defaultSeverity: "warn",
    title: "Raw upstream API or stack error returned to Webhook caller",
    rationale: "Forwarding raw upstream error payloads leaks internal URLs, SQL/schema hints, model names, and quota details.",
  },
  {
    id: "SEC-007",
    category: "security",
    defaultSeverity: "warn",
    title: "Pinned execution payload (pinData) present in exported JSON",
    rationale: "Exported pinData frequently contains real customer emails, session tokens, or internal webhook headers.",
  },
  {
    id: "OPS-001",
    category: "reliability",
    defaultSeverity: "warn",
    title: "External HTTP Request missing explicit timeout",
    rationale: "Unbounded HTTP requests can stall n8n queue workers when upstream LLM or SaaS APIs hang.",
  },
  {
    id: "OPS-002",
    category: "reliability",
    defaultSeverity: "warn",
    title: "External I/O node without retryOnFail or error branch handling",
    rationale: "Transient 429/503 responses crash the entire execution unless retryOnFail or an explicit onError policy is configured.",
  },
  {
    id: "OPS-003",
    category: "reliability",
    defaultSeverity: "warn",
    title: "Missing workflow errorWorkflow or execution payload retention policy",
    rationale: "Production pipelines need an errorWorkflow alert target and controlled execution payload retention.",
  },
  {
    id: "OPS-004",
    category: "reliability",
    defaultSeverity: "fail",
    title: "Broken $('NodeName') or $node reference to non-existent node",
    rationale: "Referencing a renamed or deleted node throws a runtime expression error mid-execution.",
  },
  {
    id: "OPS-005",
    category: "reliability",
    defaultSeverity: "warn",
    title: "Orphan disconnected active node",
    rationale: "Enabled nodes with zero incoming and outgoing connections indicate incomplete wiring or abandoned branches.",
  },
  {
    id: "OPS-006",
    category: "reliability",
    defaultSeverity: "info",
    title: "Generic auto-numbered node names or disabled dead nodes",
    rationale: "Names like 'HTTP Request1' or 'Code2' obscure execution traces and fragile $('NodeName') expressions.",
  },
];

const SECRET_PATTERNS: { label: string; re: RegExp }[] = [
  { label: "OpenAI / Project API key", re: /\bsk-(?:proj-|live-|test-)?[A-Za-z0-9_-]{18,}\b/ },
  { label: "Anthropic API key", re: /\bsk-ant-[A-Za-z0-9_-]{18,}\b/ },
  { label: "Google / Gemini API key", re: /\bAIzaSy[A-Za-z0-9_-]{25,}\b/ },
  { label: "Slack Bot / User token", re: /\bxox[baprs]-[0-9A-Za-z-]{18,}\b/ },
  { label: "GitHub Personal Access Token", re: /\b(?:ghp_[A-Za-z0-9]{24,}|github_pat_[A-Za-z0-9_]{24,})\b/ },
  { label: "Stripe Live key", re: /\b(?:sk_live|rk_live)_[A-Za-z0-9]{18,}\b/ },
  { label: "Hardcoded Bearer token", re: /Bearer\s+[A-Za-z0-9._~+/-]{22,}/ },
  {
    label: "Inline secret assignment",
    re: /\b(?:api[_-]?key|client[_-]?secret|access[_-]?token|auth[_-]?token|turnstile[_-]?secret)\b\s*[:=]\s*["'](?!\{\{|PASTE_|YOUR_|REPLACE_|CHANGE_ME|TODO|<)[A-Za-z0-9._~+/-]{16,}["']/i,
  },
];

const PLACEHOLDER_SECRET_RE =
  /\b(?:PASTE_[A-Z0-9_]*_HERE|YOUR_[A-Z0-9_]*(?:KEY|SECRET|TOKEN)|REPLACE_WITH_[A-Z0-9_]*(?:KEY|SECRET|TOKEN)|CHANGE_ME_SECRET)\b/i;

const GENERIC_NODE_NAME_RE =
  /^(?:HTTP Request|Code|Set|Edit Fields|If|Switch|Merge|Function|Webhook|Respond to Webhook|No Operation, do nothing|Wait|Split Out|Aggregate)\s*\d*$/i;

const EXTERNAL_IO_TYPE_RE =
  /(?:httpRequest|postgres|mysql|mongoDb|redis|googleSheets|slack|discord|telegram|gmail|emailSend|airtable|notion|hubspot|salesforce|zendesk|intercom|stripe|supabase|openAi|lmChat|chainLlm|agent)/i;

function isTriggerNode(type: string): boolean {
  const lower = type.toLowerCase();
  return (
    lower.includes("trigger") ||
    lower.endsWith(".webhook") ||
    lower.endsWith(". start") ||
    lower.endsWith(".start") ||
    lower.includes("executeWorkflowTrigger".toLowerCase())
  );
}

function isStickyNote(type: string): boolean {
  return type.toLowerCase().includes("stickynote");
}

function isSubNode(type: string): boolean {
  const lower = type.toLowerCase();
  return (
    lower.includes("nodes-langchain.lm") ||
    lower.includes("nodes-langchain.memory") ||
    lower.includes("nodes-langchain.tool") ||
    lower.includes("nodes-langchain.outputparser") ||
    lower.includes("nodes-langchain.embeddings") ||
    lower.includes("nodes-langchain.vectorstore") ||
    lower.includes("nodes-langchain.textsplitter") ||
    lower.includes("nodes-langchain.document")
  );
}

function collectStrings(val: unknown, out: string[] = []): string[] {
  if (typeof val === "string") {
    out.push(val);
  } else if (Array.isArray(val)) {
    for (const item of val) collectStrings(item, out);
  } else if (val && typeof val === "object") {
    for (const v of Object.values(val as Record<string, unknown>)) {
      collectStrings(v, out);
    }
  }
  return out;
}

function hasDynamicHostExpression(urlStr: string): boolean {
  const trimmed = urlStr.trim().replace(/^=/, "").trim();
  if (!trimmed.includes("{{") && !trimmed.includes("$json") && !trimmed.includes("$(")) {
    return false;
  }
  // Static trusted scheme + fixed domain before path (e.g. https://generativelanguage.googleapis.com/v1beta/{{ $json.m }})
  if (
    /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}\//i.test(trimmed) ||
    /^\{\{\s*['"`]https:\/\/[a-z0-9.-]+\.[a-z]{2,}\//i.test(trimmed)
  ) {
    return false;
  }
  return true;
}

export function parseWorkflowJson(rawText: string): { ok: true; workflow: RawN8nWorkflow } | { ok: false; error: string } {
  const trimmed = rawText.replace(/^\uFEFF/, "").trim();
  if (!trimmed) {
    return { ok: false, error: "Paste an n8n workflow JSON or upload a .json file first." };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Invalid JSON syntax";
    return { ok: false, error: `Could not parse JSON (${msg}). Export the workflow as JSON from n8n first.` };
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ok: false, error: "Expected a JSON object representing an n8n workflow." };
  }
  const wf = parsed as RawN8nWorkflow;
  if (!Array.isArray(wf.nodes)) {
    return { ok: false, error: 'Invalid n8n workflow format: missing top-level "nodes" array.' };
  }
  return { ok: true, workflow: wf };
}

export function lintN8nWorkflow(input: string | RawN8nWorkflow): WorkflowLintReport {
  let wf: RawN8nWorkflow;
  if (typeof input === "string") {
    const parsed = parseWorkflowJson(input);
    if (!parsed.ok) {
      throw new Error(parsed.error);
    }
    wf = parsed.workflow;
  } else {
    wf = input;
  }

  const nodes = Array.isArray(wf.nodes) ? wf.nodes : [];
  const connections = wf.connections && typeof wf.connections === "object" ? wf.connections : {};
  const settings = wf.settings && typeof wf.settings === "object" ? wf.settings : {};

  const findings: LintFinding[] = [];
  const findingCountByNode = new Map<string, number>();

  const addFinding = (f: LintFinding) => {
    findings.push(f);
    findingCountByNode.set(f.nodeName, (findingCountByNode.get(f.nodeName) ?? 0) + 1);
  };

  // Build graph of connected node names (incoming + outgoing across main AND ai_* ports)
  const allNodeNames = new Set<string>();
  const incomingCount = new Map<string, number>();
  const outgoingCount = new Map<string, number>();

  for (const n of nodes) {
    const name = String(n.name ?? "").trim();
    if (name) {
      allNodeNames.add(name);
      incomingCount.set(name, 0);
      outgoingCount.set(name, 0);
    }
  }

  for (const [sourceName, portMap] of Object.entries(connections)) {
    if (!portMap || typeof portMap !== "object") continue;
    for (const branches of Object.values(portMap)) {
      if (!Array.isArray(branches)) continue;
      for (const branch of branches) {
        if (!Array.isArray(branch)) continue;
        for (const edge of branch) {
          const targetName = String(edge?.node ?? "").trim();
          if (!targetName) continue;
          outgoingCount.set(sourceName, (outgoingCount.get(sourceName) ?? 0) + 1);
          incomingCount.set(targetName, (incomingCount.get(targetName) ?? 0) + 1);
        }
      }
    }
  }

  // SEC-007: Pinned execution data
  if (wf.pinData && typeof wf.pinData === "object" && Object.keys(wf.pinData).length > 0) {
    const pinnedNodes = Object.keys(wf.pinData);
    addFinding({
      ruleId: "SEC-007",
      severity: "warn",
      category: "security",
      nodeName: "(Workflow JSON)",
      nodeType: "workflow.pinData",
      title: `Exported JSON contains pinData on ${pinnedNodes.length} node(s)`,
      detail: `Pinned payloads found for: ${pinnedNodes.slice(0, 4).join(", ")}${pinnedNodes.length > 4 ? "..." : ""}. Exported pinData routinely leaks live customer emails, headers, and tokens.`,
      fix: 'Unpin test payloads before exporting to Git, or click "Download Git-Safe .json" below to strip pinData automatically.',
    });
  }

  let triggersCount = 0;
  let externalCallsCount = 0;
  let credentialedCount = 0;
  let hasWebhookTrigger = false;
  let disabledNodesCount = 0;
  const genericNamedNodes: string[] = [];

  const inventory: NodeInventoryItem[] = [];

  for (const node of nodes) {
    const name = String(node.name ?? "Unnamed Node").trim();
    const type = String(node.type ?? "unknown").trim();
    if (isStickyNote(type)) continue;

    const disabled = Boolean(node.disabled);
    const trigger = isTriggerNode(type);
    const externalIo = EXTERNAL_IO_TYPE_RE.test(type);
    const hasCreds = Boolean(node.credentials && Object.keys(node.credentials).length > 0);
    const hasErrorHandling =
      Boolean(node.retryOnFail) ||
      node.onError === "continueErrorOutput" ||
      node.onError === "continueRegularOutput";

    if (trigger) triggersCount++;
    if (externalIo) externalCallsCount++;
    if (hasCreds) credentialedCount++;
    if (type.toLowerCase().endsWith(".webhook")) hasWebhookTrigger = true;
    if (disabled) disabledNodesCount++;

    const params = (node.parameters ?? {}) as Record<string, unknown>;
    const paramStrings = collectStrings(params);
    const combinedParams = paramStrings.join("\n");

    // SEC-001 & SEC-002: Secrets and placeholders
    let matchedRealSecret = false;
    for (const pat of SECRET_PATTERNS) {
      const m = combinedParams.match(pat.re);
      if (m && !PLACEHOLDER_SECRET_RE.test(m[0])) {
        matchedRealSecret = true;
        const preview = `${m[0].slice(0, 7)}...${m[0].slice(-3)}`;
        addFinding({
          ruleId: "SEC-001",
          severity: "fail",
          category: "security",
          nodeName: name,
          nodeType: type,
          title: `Hardcoded ${pat.label} detected`,
          detail: `Found inline secret token (${preview}) inside "${name}" parameters.`,
          fix: "Move the token into n8n's encrypted Credentials store (e.g. Header Auth / Bearer Auth) and remove the literal from node parameters.",
        });
        break;
      }
    }

    if (!matchedRealSecret && PLACEHOLDER_SECRET_RE.test(combinedParams)) {
      addFinding({
        ruleId: "SEC-002",
        severity: "warn",
        category: "security",
        nodeName: name,
        nodeType: type,
        title: "Inline secret placeholder constant in node code/parameters",
        detail: `"${name}" defines a placeholder constant (e.g. PASTE_*_HERE / YOUR_*_KEY) instead of binding an n8n credential.`,
        fix: "Replace inline secret constants in Code nodes with an HTTP Request node bound to an n8n Credential or $env variable.",
      });
    }

    // SEC-003: Webhook CORS & Auth
    if (!disabled && type.toLowerCase().endsWith(".webhook")) {
      const auth = String(params.authentication ?? "none");
      const opts = (params.options ?? {}) as Record<string, unknown>;
      const origins = String(opts.allowedOrigins ?? "").trim();

      if ((auth === "none" || !auth) && (!origins || origins === "*")) {
        addFinding({
          ruleId: "SEC-003",
          severity: "fail",
          category: "security",
          nodeName: name,
          nodeType: type,
          title: "Unauthenticated Webhook allows wildcard or unrestricted CORS origins",
          detail: `Webhook "${name}" has authentication="${auth || "none"}" and allowedOrigins="${origins || "(unset)"}". Any third-party webpage or script can invoke it.`,
          fix: "Set options.allowedOrigins strictly to your production domains (e.g. https://yourdomain.com) or enable Header/JWT Webhook authentication.",
        });
      } else if (/localhost|127\.0\.0\.1|\.netlify\.app|ngrok/i.test(origins)) {
        addFinding({
          ruleId: "SEC-003",
          severity: "warn",
          category: "security",
          nodeName: name,
          nodeType: type,
          title: "Dev or preview origin left in Webhook allowedOrigins",
          detail: `Webhook "${name}" still trusts non-production origin(s): "${origins}".`,
          fix: "Remove localhost, ngrok, and retired preview domains from allowedOrigins before production deployment.",
        });
      }
    }

    // SEC-004: SSRF checks on HTTP Request & Code httpRequest/fetch
    if (!disabled && type.toLowerCase().endsWith(".httprequest")) {
      const urlVal = String(params.url ?? "");
      const opts = (params.options ?? {}) as Record<string, unknown>;
      const redirectOpt = opts.redirect as Record<string, unknown> | undefined;
      const followRedirectsDisabled =
        opts.followRedirect === false ||
        (redirectOpt && redirectOpt.redirect && (redirectOpt.redirect as Record<string, unknown>).followRedirects === false);

      if (hasDynamicHostExpression(urlVal) && !followRedirectsDisabled) {
        addFinding({
          ruleId: "SEC-004",
          severity: "fail",
          category: "security",
          nodeName: name,
          nodeType: type,
          title: "SSRF risk: dynamic URL in HTTP Request with redirects enabled",
          detail: `"${name}" fetches a dynamic host (${urlVal.slice(0, 70)}) without disabling redirects or validating DNS/private IP ranges.`,
          fix: "Validate the hostname against DNS (rejecting RFC1918, 127.0.0.0/8, 169.254.169.254, IPv6 ULA/link-local), restrict ports to 80/443, and disable automatic redirects.",
        });
      }

      // OPS-001: Missing timeout on HTTP Request
      if (opts.timeout === undefined || opts.timeout === null || opts.timeout === "") {
        addFinding({
          ruleId: "OPS-001",
          severity: "warn",
          category: "reliability",
          nodeName: name,
          nodeType: type,
          title: "HTTP Request has no explicit timeout",
          detail: `"${name}" leaves options.timeout unset, allowing slow upstream endpoints to stall execution workers.`,
          fix: "Configure an explicit timeout in milliseconds (e.g. 8000–30000 ms) under HTTP Request -> Options -> Timeout.",
        });
      }
    }

    if (!disabled && type.toLowerCase().endsWith(".code")) {
      const jsCode = String(params.jsCode ?? params.pythonCode ?? "");
      const callsHttp = /(?:helpers\.httpRequest|\bfetch\s*\()/.test(jsCode);
      if (callsHttp) {
        const hasStaticOnlyUrls =
          !/(?:url\s*:(?!\s*['"]https:\/\/[a-z0-9.-]+\.[a-z]{2,}(?:\/|['"]))|fetch\s*\((?!\s*['"]https:\/\/[a-z0-9.-]+\.[a-z]{2,}(?:\/|['"])))/.test(
            jsCode,
          );
        const hasSsrfGuard = /followRedirect\s*:\s*false/.test(jsCode) && /(?:169\.254|127\.|isPriv|dns-query)/.test(jsCode);
        if (!hasStaticOnlyUrls && !hasSsrfGuard) {
          addFinding({
            ruleId: "SEC-004",
            severity: "fail",
            category: "security",
            nodeName: name,
            nodeType: type,
            title: "Dynamic HTTP fetch in Code node lacks full SSRF guard",
            detail: `"${name}" performs dynamic HTTP requests in JavaScript without enforcing followRedirect: false + DNS/private-IP blocking.`,
            fix: "Resolve target hostnames first, reject private/loopback/link-local/metadata IPs, block non-80/443 ports, and set followRedirect: false on every hop.",
          });
        }
      }
    }

    // SEC-005: Spoofable client IP header
    if (
      /cf-connecting-ip/i.test(combinedParams) ||
      /x-forwarded-for['"\]]?\s*(?:\|\|\s*['"]['"]\s*)?\)\.split\(\s*['"],['"]\s*\)\s*\[\s*0\s*\]/i.test(combinedParams)
    ) {
      addFinding({
        ruleId: "SEC-005",
        severity: "warn",
        category: "security",
        nodeName: name,
        nodeType: type,
        title: "Rate-limit or audit logic trusts spoofable client IP header",
        detail: `"${name}" reads cf-connecting-ip or the leftmost entry of x-forwarded-for, which clients can forge when calling non-Cloudflare origins.`,
        fix: "Read the proxy-appended tail of x-forwarded-for (xff[xff.length - 1]) or x-real-ip set by your trusted reverse proxy.",
      });
    }

    // SEC-006: Raw upstream error leakage in Respond to Webhook
    if (!disabled && type.toLowerCase().endsWith(".respondtowebhook")) {
      if (/(?:\$json\.error\.message|\$json\.stack|err\.stack|error\.stack|\$json\.cause)/i.test(combinedParams)) {
        addFinding({
          ruleId: "SEC-006",
          severity: "warn",
          category: "security",
          nodeName: name,
          nodeType: type,
          title: "Webhook response exposes raw upstream error or stack trace",
          detail: `"${name}" interpolates raw upstream error/stack fields directly into the HTTP response body.`,
          fix: "Log upstream diagnostics internally and return a safe, user-friendly error message to external callers.",
        });
      }
    }

    // OPS-002: Unhandled fallible external node
    if (!disabled && externalIo && !trigger && !isSubNode(type) && !hasErrorHandling) {
      addFinding({
        ruleId: "OPS-002",
        severity: "warn",
        category: "reliability",
        nodeName: name,
        nodeType: type,
        title: "External integration node lacks retryOnFail and onError policy",
        detail: `"${name}" (${type}) will abort the entire workflow run on transient network or 429/503 API errors.`,
        fix: 'Enable Retry On Fail (e.g. 2–3 tries with backoff) or set On Error to "Continue (using error output)" with a fallback branch.',
      });
    }

    // OPS-004: Broken $('NodeName') or $node['NodeName'] references
    const refRegexes = [
      /\$\(\s*['"]([^'"]+)['"]\s*\)/g,
      /\$node\[\s*['"]([^'"]+)['"]\s*\]/g,
    ];
    const missingRefs = new Set<string>();
    for (const rx of refRegexes) {
      let m: RegExpExecArray | null;
      while ((m = rx.exec(combinedParams)) !== null) {
        const refName = m[1].trim();
        if (refName && !allNodeNames.has(refName)) {
          missingRefs.add(refName);
        }
      }
    }
    if (missingRefs.size > 0) {
      const list = Array.from(missingRefs);
      addFinding({
        ruleId: "OPS-004",
        severity: "fail",
        category: "reliability",
        nodeName: name,
        nodeType: type,
        title: `Broken expression reference to missing node: "${list[0]}"`,
        detail: `"${name}" references ${list.map((r) => `$('${r}')`).join(", ")}, which does not exist in workflow.nodes.`,
        fix: "Update the expression or Code node after renaming upstream nodes so runtime lookups do not throw.",
      });
    }

    // OPS-005: Orphan active node
    const inc = incomingCount.get(name) ?? 0;
    const out = outgoingCount.get(name) ?? 0;
    if (!disabled && nodes.length > 1 && inc === 0 && out === 0 && !isSubNode(type)) {
      addFinding({
        ruleId: "OPS-005",
        severity: "warn",
        category: "reliability",
        nodeName: name,
        nodeType: type,
        title: "Disconnected orphan node on canvas",
        detail: `"${name}" is enabled but has zero incoming and zero outgoing connections.`,
        fix: "Wire the node into the execution graph or delete unused experimental nodes before shipping.",
      });
    }

    // Collect OPS-006 generic node names
    if (GENERIC_NODE_NAME_RE.test(name)) {
      genericNamedNodes.push(name);
    }

    inventory.push({
      name,
      type,
      disabled,
      isTrigger: trigger,
      isExternalIo: externalIo,
      hasCredentials: hasCreds,
      hasErrorHandling,
      findingCount: 0,
    });
  }

  // OPS-003: Workflow-level errorWorkflow & execution data saving
  const hasErrorWorkflow = Boolean(settings.errorWorkflow);
  const saveSuccess = String(settings.saveDataSuccessExecution ?? "all");
  if (!hasErrorWorkflow && inventory.length >= 3) {
    addFinding({
      ruleId: "OPS-003",
      severity: "warn",
      category: "reliability",
      nodeName: "(Workflow Settings)",
      nodeType: "workflow.settings",
      title: "No errorWorkflow configured in workflow settings",
      detail: "Unattended failures will not trigger a central Slack, PagerDuty, or email alert pipeline.",
      fix: "Assign a central Error Trigger alerting workflow under Workflow Settings -> Error Workflow.",
    });
  }
  if (hasWebhookTrigger && saveSuccess !== "none") {
    addFinding({
      ruleId: "OPS-003",
      severity: "info",
      category: "reliability",
      nodeName: "(Workflow Settings)",
      nodeType: "workflow.settings",
      title: "Public Webhook saves full execution payloads on every successful run",
      detail: `saveDataSuccessExecution is "${saveSuccess}". High-traffic webhooks bloat SQLite/Postgres storage and retain customer payloads longer than needed.`,
      fix: 'Set settings.saveDataSuccessExecution to "none" (keeping saveDataErrorExecution: "all" for failure debugging).',
    });
  }

  // OPS-006: Aggregate generic node names & disabled nodes so reports stay concise
  if (genericNamedNodes.length > 0) {
    addFinding({
      ruleId: "OPS-006",
      severity: "info",
      category: "reliability",
      nodeName: genericNamedNodes.slice(0, 3).join(", "),
      nodeType: "naming",
      title: `${genericNamedNodes.length} node(s) use default auto-numbered names`,
      detail: `Generic names (${genericNamedNodes.slice(0, 5).join(", ")}) make execution logs and $('NodeName') expressions hard to audit.`,
      fix: 'Rename nodes using clear verb-noun labels (e.g. "Verify Turnstile Token", "Fetch Gemini Triage").',
    });
  }
  if (disabledNodesCount > 0) {
    addFinding({
      ruleId: "OPS-006",
      severity: "info",
      category: "reliability",
      nodeName: `(${disabledNodesCount} disabled node${disabledNodesCount > 1 ? "s" : ""})`,
      nodeType: "hygiene",
      title: `${disabledNodesCount} disabled dead-weight node(s) left in workflow`,
      detail: "Disabled nodes clutter reviews and can still contain stale credentials or test URLs.",
      fix: "Remove deprecated nodes before committing production blueprints to version control.",
    });
  }

  // Update per-node finding counts
  for (const item of inventory) {
    item.findingCount = findingCountByNode.get(item.name) ?? 0;
  }

  // Sort findings: fail -> warn -> info
  const sevRank: Record<LintSeverity, number> = { fail: 0, warn: 1, info: 2 };
  findings.sort((a, b) => sevRank[a.severity] - sevRank[b.severity]);

  // Compute pillar & overall scores (0-100)
  let secPenalty = 0;
  let relPenalty = 0;
  for (const f of findings) {
    const weight = f.severity === "fail" ? 26 : f.severity === "warn" ? 11 : 4;
    if (f.category === "security") secPenalty += weight;
    else relPenalty += weight;
  }

  const securityScore = Math.max(0, 100 - secPenalty);
  const reliabilityScore = Math.max(0, 100 - relPenalty);
  const overallScore = Math.round(securityScore * 0.6 + reliabilityScore * 0.4);

  const failCount = findings.filter((f) => f.severity === "fail").length;
  const warnCount = findings.filter((f) => f.severity === "warn").length;
  const infoCount = findings.filter((f) => f.severity === "info").length;

  const grade: WorkflowLintReport["grade"] =
    failCount > 0 || overallScore < 65
      ? "HIGH RISK"
      : overallScore < 86
        ? "NEEDS HARDENING"
        : "PRODUCTION READY";

  return {
    workflowName: String(wf.name || "Untitled n8n Workflow").trim(),
    overallScore,
    securityScore,
    reliabilityScore,
    grade,
    counts: {
      fail: failCount,
      warn: warnCount,
      info: infoCount,
      totalNodes: inventory.length,
      triggers: triggersCount,
      externalCalls: externalCallsCount,
      credentialedNodes: credentialedCount,
    },
    findings,
    nodes: inventory,
  };
}

function scrubSecretsInValue(val: unknown): unknown {
  if (typeof val === "string") {
    let out = val;
    for (const pat of SECRET_PATTERNS) {
      out = out.replace(new RegExp(pat.re.source, pat.re.flags.includes("g") ? pat.re.flags : `${pat.re.flags}g`), "[REDACTED_SECRET]");
    }
    return out;
  }
  if (Array.isArray(val)) return val.map(scrubSecretsInValue);
  if (val && typeof val === "object") {
    const copy: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      copy[k] = scrubSecretsInValue(v);
    }
    return copy;
  }
  return val;
}

/**
 * Produces a sanitized copy of an n8n workflow safe to commit to Git or share publicly:
 * strips pinData, instance metadata, workflow/version IDs, credential IDs, and inline secrets.
 */
export function sanitizeWorkflowForGit(rawText: string): string {
  const parsed = parseWorkflowJson(rawText);
  if (!parsed.ok) throw new Error(parsed.error);

  const clone = JSON.parse(JSON.stringify(parsed.workflow)) as RawN8nWorkflow;
  delete clone.pinData;
  delete clone.id;
  delete clone.versionId;
  if (clone.meta && typeof clone.meta === "object") {
    delete (clone.meta as Record<string, unknown>).instanceId;
    if (Object.keys(clone.meta).length === 0) delete clone.meta;
  }

  if (Array.isArray(clone.nodes)) {
    clone.nodes = clone.nodes.map((node) => {
      const next = { ...node };
      if (next.credentials && typeof next.credentials === "object") {
        const cleanCreds: Record<string, unknown> = {};
        for (const [credType, credObj] of Object.entries(next.credentials)) {
          const c = (credObj && typeof credObj === "object" ? credObj : {}) as Record<string, unknown>;
          cleanCreds[credType] = {
            id: "REPLACE_CREDENTIAL_ID",
            name: String(c.name ?? `${credType} account`),
          };
        }
        next.credentials = cleanCreds;
      }
      if (next.parameters) {
        next.parameters = scrubSecretsInValue(next.parameters) as Record<string, unknown>;
      }
      return next;
    });
  }

  return `${JSON.stringify(clone, null, 2)}\n`;
}

/** Built-in sample workflows for instant 1-click browser testing (synthetic tokens assembled at runtime). */
export function getSampleVulnerableWorkflowJson(): string {
  const syntheticKey = `sk-test-${"DEMO0123".repeat(3)}`;
  return JSON.stringify(
    {
      name: "Lead Scraper & AI Enrichment (Unsecured Draft)",
      nodes: [
        {
          id: "1",
          name: "Webhook",
          type: "n8n-nodes-base.webhook",
          typeVersion: 2,
          position: [0, 240],
          parameters: {
            httpMethod: "POST",
            path: "lead-enrich",
            responseMode: "responseNode",
            options: {
              allowedOrigins: "*",
            },
          },
        },
        {
          id: "2",
          name: "Code1",
          type: "n8n-nodes-base.code",
          typeVersion: 2,
          position: [220, 240],
          parameters: {
            jsCode: `const ip = $input.first().json.headers['cf-connecting-ip'];\nconst prev = $('Old Enrichment Node').first().json;\nreturn [{ json: { ip, targetUrl: $input.first().json.body.websiteUrl, prev } }];`,
          },
        },
        {
          id: "3",
          name: "HTTP Request1",
          type: "n8n-nodes-base.httpRequest",
          typeVersion: 4.2,
          position: [440, 240],
          parameters: {
            method: "GET",
            url: "={{ $json.targetUrl }}",
            options: {},
          },
        },
        {
          id: "4",
          name: "Call OpenAI",
          type: "n8n-nodes-base.httpRequest",
          typeVersion: 4.2,
          position: [660, 240],
          parameters: {
            method: "POST",
            url: "https://api.openai.com/v1/chat/completions",
            headerParameters: {
              parameters: [
                {
                  name: "Authorization",
                  value: `Bearer ${syntheticKey}`,
                },
              ],
            },
            options: {},
          },
        },
        {
          id: "5",
          name: "Respond to Webhook",
          type: "n8n-nodes-base.respondToWebhook",
          typeVersion: 1.1,
          position: [880, 240],
          parameters: {
            respondWith: "json",
            responseBody: "={{ JSON.stringify({ ok: false, debug: $json.error.message }) }}",
          },
        },
        {
          id: "6",
          name: "Unused Legacy Sync",
          type: "n8n-nodes-base.httpRequest",
          typeVersion: 4.2,
          position: [440, 460],
          parameters: {
            method: "POST",
            url: "https://api.hubapi.com/crm/v3/objects/contacts",
            options: { timeout: 10000 },
          },
          retryOnFail: true,
        },
      ],
      pinData: {
        Webhook: [{ json: { email: "vip-buyer@acmecorp.com", body: { websiteUrl: "https://acmecorp.com" } } }],
      },
      connections: {
        Webhook: { main: [[{ node: "Code1", type: "main", index: 0 }]] },
        Code1: { main: [[{ node: "HTTP Request1", type: "main", index: 0 }]] },
        "HTTP Request1": { main: [[{ node: "Call OpenAI", type: "main", index: 0 }]] },
        "Call OpenAI": { main: [[{ node: "Respond to Webhook", type: "main", index: 0 }]] },
      },
      settings: {
        executionOrder: "v1",
      },
    },
    null,
    2,
  );
}

export function getSampleHardenedWorkflowJson(): string {
  return JSON.stringify(
    {
      name: "Hardened SaaS Lead Enrichment & Slack Triage",
      nodes: [
        {
          id: "1",
          name: "Receive Lead Webhook",
          type: "n8n-nodes-base.webhook",
          typeVersion: 2,
          position: [0, 240],
          parameters: {
            httpMethod: "POST",
            path: "lead-triage",
            responseMode: "responseNode",
            options: {
              allowedOrigins: "https://pixelflow.cloud,https://www.pixelflow.cloud",
            },
          },
          onError: "continueRegularOutput",
        },
        {
          id: "2",
          name: "Validate Origin, Rate Limit & SSRF Guard",
          type: "n8n-nodes-base.code",
          typeVersion: 2,
          position: [240, 240],
          parameters: {
            jsCode:
              "const h = $input.first().json.headers || {};\nconst xff = String(h['x-forwarded-for'] || '').split(',').map((s) => s.trim()).filter(Boolean);\nconst ip = xff[xff.length - 1] || h['x-real-ip'] || 'unknown';\nconst host = 'acmecorp.com';\nconst dns = await this.helpers.httpRequest({ method: 'GET', url: 'https://cloudflare-dns.com/dns-query?name=' + encodeURIComponent(host) + '&type=A', headers: { Accept: 'application/dns-json' }, timeout: 4000, followRedirect: false });\nconst isPriv = (ipAddr) => /^(10\\.|127\\.|169\\.254\\.|192\\.168\\.|0\\.)/.test(ipAddr);\nif (!dns?.Answer?.length || dns.Answer.some((r) => isPriv(r.data))) {\n  return [{ json: { ok: false } }];\n}\nreturn [{ json: { ok: true, ip, safeUrl: 'https://' + host } }];",
          },
        },
        {
          id: "3",
          name: "Classify ICP with Gemini",
          type: "n8n-nodes-base.httpRequest",
          typeVersion: 4.2,
          position: [480, 240],
          credentials: {
            httpHeaderAuth: { id: "REPLACE_CREDENTIAL_ID", name: "Gemini API Header Auth" },
          },
          retryOnFail: true,
          onError: "continueRegularOutput",
          parameters: {
            method: "POST",
            url: "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent",
            authentication: "genericCredentialType",
            genericAuthType: "httpHeaderAuth",
            options: {
              timeout: 15000,
            },
          },
        },
        {
          id: "4",
          name: "Return Safe JSON Response",
          type: "n8n-nodes-base.respondToWebhook",
          typeVersion: 1.1,
          position: [720, 240],
          parameters: {
            respondWith: "json",
            responseBody: "={{ JSON.stringify({ ok: true, status: 'queued' }) }}",
          },
        },
      ],
      connections: {
        "Receive Lead Webhook": { main: [[{ node: "Validate Origin, Rate Limit & SSRF Guard", type: "main", index: 0 }]] },
        "Validate Origin, Rate Limit & SSRF Guard": { main: [[{ node: "Classify ICP with Gemini", type: "main", index: 0 }]] },
        "Classify ICP with Gemini": { main: [[{ node: "Return Safe JSON Response", type: "main", index: 0 }]] },
      },
      settings: {
        executionOrder: "v1",
        errorWorkflow: "ops-central-error-alert",
        saveDataSuccessExecution: "none",
        saveDataErrorExecution: "all",
      },
    },
    null,
    2,
  );
}
