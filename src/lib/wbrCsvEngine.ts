/**
 * Zero-dependency SupportOps Weekly Business Review (WBR) CSV Analytics Engine.
 * Parses Intercom, Zendesk, Freshdesk, Jira Service Management, or custom CSV ticket exports
 * 100% locally in the browser and computes P50/P90 FRT & TTR, SLA attainment, WoW deltas,
 * Pareto ticket drivers, and executive Slack/Notion WBR summaries.
 */

export type NormalizedPriority = "P1" | "P2" | "P3" | "P4";

export type SlaTargetsMinutes = Record<NormalizedPriority, number>;

export const DEFAULT_SLA_TARGETS: SlaTargetsMinutes = {
  P1: 15,
  P2: 60,
  P3: 240,
  P4: 720,
};

export type PriorityBreakdownRow = {
  priority: NormalizedPriority;
  slaTargetMin: number;
  count: number;
  sharePct: number;
  p50FrtMin: number;
  p90FrtMin: number;
  slaMetCount: number;
  slaBreachCount: number;
  slaAttainmentPct: number;
};

export type TagDriverRow = {
  tag: string;
  count: number;
  sharePct: number;
  p50FrtMin: number;
  p50TtrHrs: number;
  slaBreaches: number;
  isTier1Candidate: boolean;
  estMonthlyHoursSaved: number;
};

export type WowComparison = {
  hasTwoPeriods: boolean;
  currentCount: number;
  previousCount: number;
  volumeDeltaPct: number;
  currentP50FrtMin: number;
  previousP50FrtMin: number;
  frtDeltaMin: number;
  currentSlaPct: number;
  previousSlaPct: number;
  slaDeltaPts: number;
};

export type WbrReport = {
  datasetLabel: string;
  totalTickets: number;
  resolvedCount: number;
  resolutionRatePct: number;
  openBacklogCount: number;
  agingOver24h: number;
  agingOver72h: number;
  p50FrtMin: number;
  p90FrtMin: number;
  p50TtrHrs: number;
  p90TtrHrs: number;
  overallSlaPct: number;
  totalSlaBreaches: number;
  csatPct: number | null;
  csatResponses: number;
  detectedColumns: string[];
  wow: WowComparison;
  byPriority: PriorityBreakdownRow[];
  topDrivers: TagDriverRow[];
  narrative: {
    wins: string[];
    risks: string[];
    actions: string[];
  };
  markdownBrief: string;
};

export type WbrPresetId = "healthy-saas" | "release-regression" | "tier1-backlog";

function detectDelimiter(headerLine: string): string {
  const commas = (headerLine.match(/,/g) ?? []).length;
  const semis = (headerLine.match(/;/g) ?? []).length;
  const tabs = (headerLine.match(/\t/g) ?? []).length;
  if (tabs > commas && tabs >= semis) return "\t";
  if (semis > commas) return ";";
  return ",";
}

/** RFC-4180 compliant CSV parser supporting UTF-8 BOM, quoted multiline values, and `,` / `;` / `\t`. */
export function parseCsvTable(rawCsv: string): { headers: string[]; rows: string[][] } {
  const clean = rawCsv.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
  if (!clean) return { headers: [], rows: [] };

  const firstNewline = clean.indexOf("\n");
  const firstLine = firstNewline === -1 ? clean : clean.slice(0, firstNewline);
  const delim = detectDelimiter(firstLine);

  const allRows: string[][] = [];
  let curRow: string[] = [];
  let curField = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          curField += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        curField += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delim) {
      curRow.push(curField.trim());
      curField = "";
    } else if (ch === "\n") {
      curRow.push(curField.trim());
      if (curRow.some((cell) => cell.length > 0)) {
        allRows.push(curRow);
      }
      curRow = [];
      curField = "";
    } else {
      curField += ch;
    }
  }
  curRow.push(curField.trim());
  if (curRow.some((cell) => cell.length > 0)) {
    allRows.push(curRow);
  }

  if (allRows.length < 2) {
    return { headers: allRows[0] ?? [], rows: [] };
  }
  return {
    headers: allRows[0].map((h) => h.trim()),
    rows: allRows.slice(1),
  };
}

export function percentile(sortedValues: number[], p: number): number {
  if (sortedValues.length === 0) return 0;
  if (sortedValues.length === 1) return Number(sortedValues[0].toFixed(1));
  const idx = (p / 100) * (sortedValues.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  const frac = idx - lo;
  const val = sortedValues[lo] + (sortedValues[hi] - sortedValues[lo]) * frac;
  return Number(val.toFixed(1));
}

function findColumnIndex(headers: string[], patterns: RegExp[]): number {
  const norm = headers.map((h) => h.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""));
  for (const pat of patterns) {
    const idx = norm.findIndex((h) => pat.test(h));
    if (idx !== -1) return idx;
  }
  return -1;
}

function normalizePriority(raw: string): NormalizedPriority {
  const v = raw.trim().toLowerCase();
  if (/^(p1|sev[-_ ]?1|urgent|critical|blocker|1)$/.test(v)) return "P1";
  if (/^(p2|sev[-_ ]?2|high|major|2)$/.test(v)) return "P2";
  if (/^(p4|sev[-_ ]?4|low|minor|trivial|4)$/.test(v)) return "P4";
  return "P3";
}

function normalizeStatus(raw: string, hasResolvedTimestamp: boolean): "resolved" | "open" {
  const v = raw.trim().toLowerCase();
  if (/^(resolved|closed|solved|done|completed|auto_replied|deflected)$/.test(v)) return "resolved";
  if (/^(open|pending|new|in_progress|escalated|on_hold|waiting)$/.test(v)) return "open";
  return hasResolvedTimestamp ? "resolved" : "open";
}

function parseCsatPositive(raw: string): boolean | null {
  const v = raw.trim().toLowerCase();
  if (!v || v === "-" || v === "n/a" || v === "null" || v === "unrated") return null;
  if (/^(good|satisfied|positive|happy|yes|true)$/.test(v)) return true;
  if (/^(bad|unsatisfied|dissatisfied|negative|unhappy|no|false)$/.test(v)) return false;
  const num = Number(v.replace(/%$/, ""));
  if (Number.isFinite(num)) {
    if (num <= 5) return num >= 4;
    return num >= 80;
  }
  return null;
}

const TIER1_TAG_RE =
  /(?:how[-_ ]?to|faq|password|2fa|sso|billing[-_ ]?invoice|csv|import|export|rate[-_ ]?limit|setup|onboarding|docs|api[-_ ]?key)/i;

type ParsedTicket = {
  createdMs: number | null;
  frtMin: number;
  ttrHrs: number | null;
  priority: NormalizedPriority;
  status: "resolved" | "open";
  tag: string;
  csatPositive: boolean | null;
};

export function analyzeWbrCsv(
  rawCsv: string,
  options: { datasetLabel?: string; slaTargets?: SlaTargetsMinutes } = {},
): WbrReport {
  const { headers, rows } = parseCsvTable(rawCsv);
  if (headers.length < 2 || rows.length === 0) {
    throw new Error("CSV must include a header row and at least 1 ticket row.");
  }

  const slaTargets = options.slaTargets ?? DEFAULT_SLA_TARGETS;

  const createdIdx = findColumnIndex(headers, [/^(created|created_at|opened_at|submitted_at|date|timestamp)$/]);
  const firstRespAtIdx = findColumnIndex(headers, [/^(first_response_at|first_reply_at|responded_at)$/]);
  const resolvedAtIdx = findColumnIndex(headers, [/^(resolved_at|closed_at|solved_at|completed_at)$/]);
  const frtMinIdx = findColumnIndex(headers, [
    /^(frt|frt_min|frt_minutes|first_response_minutes|first_reply_time_minutes|first_reply_minutes|first_response_time_min)$/,
    /first_re(sponse|ply).*min/,
  ]);
  const ttrHrsIdx = findColumnIndex(headers, [
    /^(ttr|ttr_hrs|ttr_hours|resolution_hours|resolution_time_hours|full_resolution_hours|time_to_resolve_hours)$/,
    /resolution.*hour/,
  ]);
  const ttrMinIdx = findColumnIndex(headers, [/resolution.*min/]);
  const prioIdx = findColumnIndex(headers, [/^(priority|severity|urgency|tier)$/]);
  const statusIdx = findColumnIndex(headers, [/^(status|state|ticket_status)$/]);
  const tagIdx = findColumnIndex(headers, [/^(tag|tags|category|topic|issue_type|driver|type)$/]);
  const csatIdx = findColumnIndex(headers, [/^(csat|satisfaction|csat_score|rating|satisfaction_rating)$/]);

  const detectedColumns: string[] = [];
  if (createdIdx !== -1) detectedColumns.push(`Created (${headers[createdIdx]})`);
  if (frtMinIdx !== -1) detectedColumns.push(`FRT min (${headers[frtMinIdx]})`);
  else if (firstRespAtIdx !== -1) detectedColumns.push(`FRT timestamp (${headers[firstRespAtIdx]})`);
  if (ttrHrsIdx !== -1) detectedColumns.push(`TTR hrs (${headers[ttrHrsIdx]})`);
  else if (resolvedAtIdx !== -1) detectedColumns.push(`Resolved timestamp (${headers[resolvedAtIdx]})`);
  if (prioIdx !== -1) detectedColumns.push(`Priority (${headers[prioIdx]})`);
  if (statusIdx !== -1) detectedColumns.push(`Status (${headers[statusIdx]})`);
  if (tagIdx !== -1) detectedColumns.push(`Tag (${headers[tagIdx]})`);
  if (csatIdx !== -1) detectedColumns.push(`CSAT (${headers[csatIdx]})`);

  const tickets: ParsedTicket[] = [];

  for (const r of rows) {
    const rawCreated = createdIdx !== -1 ? Date.parse(r[createdIdx] ?? "") : Number.NaN;
    const createdMs = Number.isFinite(rawCreated) ? rawCreated : null;

    let frtMin = 0;
    if (frtMinIdx !== -1 && r[frtMinIdx] !== undefined && r[frtMinIdx] !== "") {
      const n = Number(String(r[frtMinIdx]).replace(/[^0-9.-]/g, ""));
      frtMin = Number.isFinite(n) && n >= 0 ? n : 0;
    } else if (createdMs !== null && firstRespAtIdx !== -1) {
      const respMs = Date.parse(r[firstRespAtIdx] ?? "");
      if (Number.isFinite(respMs) && respMs >= createdMs) {
        frtMin = (respMs - createdMs) / 60000;
      }
    }

    let ttrHrs: number | null = null;
    if (ttrHrsIdx !== -1 && r[ttrHrsIdx] !== undefined && r[ttrHrsIdx] !== "") {
      const n = Number(String(r[ttrHrsIdx]).replace(/[^0-9.-]/g, ""));
      if (Number.isFinite(n) && n >= 0) ttrHrs = n;
    } else if (ttrMinIdx !== -1 && r[ttrMinIdx] !== undefined && r[ttrMinIdx] !== "") {
      const n = Number(String(r[ttrMinIdx]).replace(/[^0-9.-]/g, ""));
      if (Number.isFinite(n) && n >= 0) ttrHrs = n / 60;
    } else if (createdMs !== null && resolvedAtIdx !== -1 && r[resolvedAtIdx]) {
      const resMs = Date.parse(r[resolvedAtIdx] ?? "");
      if (Number.isFinite(resMs) && resMs >= createdMs) {
        ttrHrs = (resMs - createdMs) / 3600000;
      }
    }

    const priority = prioIdx !== -1 ? normalizePriority(r[prioIdx] ?? "") : "P3";
    const status = normalizeStatus(statusIdx !== -1 ? (r[statusIdx] ?? "") : "", ttrHrs !== null);
    const rawTag = tagIdx !== -1 ? (r[tagIdx] ?? "") : "";
    const primaryTag = (rawTag.split(/[|,;]/)[0] ?? "").trim().toLowerCase() || "unclassified";
    const csatPositive = csatIdx !== -1 ? parseCsatPositive(r[csatIdx] ?? "") : null;

    tickets.push({
      createdMs,
      frtMin,
      ttrHrs,
      priority,
      status,
      tag: primaryTag,
      csatPositive,
    });
  }

  const totalTickets = tickets.length;
  const resolvedTickets = tickets.filter((t) => t.status === "resolved");
  const openTickets = tickets.filter((t) => t.status === "open");
  const resolutionRatePct = Number(((resolvedTickets.length / totalTickets) * 100).toFixed(1));

  const validTimestamps = tickets.map((t) => t.createdMs).filter((ms): ms is number => ms !== null);
  const maxCreatedMs = validTimestamps.length > 0 ? Math.max(...validTimestamps) : Date.now();
  const minCreatedMs = validTimestamps.length > 0 ? Math.min(...validTimestamps) : maxCreatedMs;

  let agingOver24h = 0;
  let agingOver72h = 0;
  for (const t of openTickets) {
    if (t.createdMs !== null) {
      const ageHrs = (maxCreatedMs - t.createdMs) / 3600000;
      if (ageHrs >= 24) agingOver24h++;
      if (ageHrs >= 72) agingOver72h++;
    }
  }

  const allFrts = tickets.map((t) => t.frtMin).sort((a, b) => a - b);
  const allTtrs = tickets
    .map((t) => t.ttrHrs)
    .filter((h): h is number => h !== null)
    .sort((a, b) => a - b);

  const p50FrtMin = percentile(allFrts, 50);
  const p90FrtMin = percentile(allFrts, 90);
  const p50TtrHrs = percentile(allTtrs, 50);
  const p90TtrHrs = percentile(allTtrs, 90);

  let slaMetTotal = 0;
  const priorities: NormalizedPriority[] = ["P1", "P2", "P3", "P4"];
  const byPriority: PriorityBreakdownRow[] = priorities.map((p) => {
    const group = tickets.filter((t) => t.priority === p);
    const target = slaTargets[p];
    const frts = group.map((t) => t.frtMin).sort((a, b) => a - b);
    const met = group.filter((t) => t.frtMin <= target).length;
    slaMetTotal += met;
    const breaches = group.length - met;
    return {
      priority: p,
      slaTargetMin: target,
      count: group.length,
      sharePct: Number(((group.length / totalTickets) * 100).toFixed(1)),
      p50FrtMin: percentile(frts, 50),
      p90FrtMin: percentile(frts, 90),
      slaMetCount: met,
      slaBreachCount: breaches,
      slaAttainmentPct: group.length > 0 ? Number(((met / group.length) * 100).toFixed(1)) : 100,
    };
  });

  const overallSlaPct = Number(((slaMetTotal / totalTickets) * 100).toFixed(1));
  const totalSlaBreaches = totalTickets - slaMetTotal;

  const rated = tickets.filter((t) => t.csatPositive !== null);
  const posRated = rated.filter((t) => t.csatPositive === true).length;
  const csatPct = rated.length > 0 ? Number(((posRated / rated.length) * 100).toFixed(1)) : null;

  // Week-over-Week split when date span >= 8 days
  const spanDays = (maxCreatedMs - minCreatedMs) / 86400000;
  let wow: WowComparison = {
    hasTwoPeriods: false,
    currentCount: totalTickets,
    previousCount: 0,
    volumeDeltaPct: 0,
    currentP50FrtMin: p50FrtMin,
    previousP50FrtMin: 0,
    frtDeltaMin: 0,
    currentSlaPct: overallSlaPct,
    previousSlaPct: 0,
    slaDeltaPts: 0,
  };

  if (validTimestamps.length >= 10 && spanDays >= 8) {
    const splitMs = maxCreatedMs - 7 * 86400000;
    const cur = tickets.filter((t) => (t.createdMs ?? maxCreatedMs) > splitMs);
    const prev = tickets.filter((t) => (t.createdMs ?? maxCreatedMs) <= splitMs && (t.createdMs ?? 0) > splitMs - 7 * 86400000);
    if (cur.length >= 4 && prev.length >= 4) {
      const curFrt = percentile(
        cur.map((t) => t.frtMin).sort((a, b) => a - b),
        50,
      );
      const prevFrt = percentile(
        prev.map((t) => t.frtMin).sort((a, b) => a - b),
        50,
      );
      const curSla = Number(
        ((cur.filter((t) => t.frtMin <= slaTargets[t.priority]).length / cur.length) * 100).toFixed(1),
      );
      const prevSla = Number(
        ((prev.filter((t) => t.frtMin <= slaTargets[t.priority]).length / prev.length) * 100).toFixed(1),
      );
      wow = {
        hasTwoPeriods: true,
        currentCount: cur.length,
        previousCount: prev.length,
        volumeDeltaPct: Number((((cur.length - prev.length) / prev.length) * 100).toFixed(1)),
        currentP50FrtMin: curFrt,
        previousP50FrtMin: prevFrt,
        frtDeltaMin: Number((curFrt - prevFrt).toFixed(1)),
        currentSlaPct: curSla,
        previousSlaPct: prevSla,
        slaDeltaPts: Number((curSla - prevSla).toFixed(1)),
      };
    }
  }

  // Pareto Tag Drivers
  const tagMap = new Map<string, ParsedTicket[]>();
  for (const t of tickets) {
    const arr = tagMap.get(t.tag) ?? [];
    arr.push(t);
    tagMap.set(t.tag, arr);
  }

  const topDrivers: TagDriverRow[] = Array.from(tagMap.entries())
    .map(([tag, list]) => {
      const frts = list.map((x) => x.frtMin).sort((a, b) => a - b);
      const ttrs = list
        .map((x) => x.ttrHrs)
        .filter((h): h is number => h !== null)
        .sort((a, b) => a - b);
      const breaches = list.filter((x) => x.frtMin > slaTargets[x.priority]).length;
      const isTier1 = TIER1_TAG_RE.test(tag);
      // Conservative 45% grounded AI/KB deflection * 8 min AHT * ~4.33 weeks if single-week export
      const monthlyScale = spanDays >= 12 ? 2.15 : 4.33;
      const estMonthlyHoursSaved = isTier1
        ? Number(((list.length * monthlyScale * 0.45 * 8) / 60).toFixed(1))
        : 0;
      return {
        tag,
        count: list.length,
        sharePct: Number(((list.length / totalTickets) * 100).toFixed(1)),
        p50FrtMin: percentile(frts, 50),
        p50TtrHrs: percentile(ttrs, 50),
        slaBreaches: breaches,
        isTier1Candidate: isTier1,
        estMonthlyHoursSaved,
      };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  // Build Executive Narrative (3 Wins, 3 Risks, 3 Actions)
  const wins: string[] = [];
  const risks: string[] = [];
  const actions: string[] = [];

  if (overallSlaPct >= 90) {
    wins.push(`Strong overall FRT SLA attainment at ${overallSlaPct}% across ${totalTickets} tickets.`);
  } else {
    risks.push(`Overall FRT SLA attainment dropped to ${overallSlaPct}% (${totalSlaBreaches} total breaches).`);
  }

  if (p50FrtMin <= 25) {
    wins.push(`Fast median First Response Time (P50 ${p50FrtMin}m · P90 ${p90FrtMin}m).`);
  } else {
    risks.push(`Elevated First Response Time (P50 ${p50FrtMin}m · P90 ${p90FrtMin}m tail latency).`);
  }

  if (csatPct !== null) {
    if (csatPct >= 92) {
      wins.push(`Customer satisfaction held at ${csatPct}% across ${rated.length} rated conversations.`);
    } else {
      risks.push(`CSAT dipped to ${csatPct}% (${rated.length} responses) — review breached high-priority threads.`);
    }
  }

  if (resolutionRatePct >= 85) {
    wins.push(`${resolutionRatePct}% resolution rate (${resolvedTickets.length}/${totalTickets} closed).`);
  }

  const p1p2Breaches =
    (byPriority.find((p) => p.priority === "P1")?.slaBreachCount ?? 0) +
    (byPriority.find((p) => p.priority === "P2")?.slaBreachCount ?? 0);
  if (p1p2Breaches > 0) {
    risks.push(`${p1p2Breaches} P1/P2 high-urgency ticket(s) missed First Response SLA targets.`);
    actions.push("Wire automated n8n Slack #inc-p1-engineering paging on P1/P2 webhook intake to eliminate triage lag.");
  } else {
    wins.push("Zero P1/P2 critical SLA breaches recorded in this dataset.");
  }

  if (agingOver24h > 0) {
    risks.push(`${openTickets.length} open backlog ticket(s), including ${agingOver24h} aging >24h (${agingOver72h} >72h).`);
    actions.push(`Run a daily Slack backlog digest targeting the ${agingOver24h} ticket(s) open longer than 24 hours.`);
  }

  const tier1Candidates = topDrivers.filter((d) => d.isTier1Candidate);
  const totalDeflectHrs = Number(
    tier1Candidates.reduce((acc, d) => acc + d.estMonthlyHoursSaved, 0).toFixed(1),
  );
  if (tier1Candidates.length > 0) {
    const topNames = tier1Candidates
      .slice(0, 2)
      .map((d) => `\`${d.tag}\` (${d.sharePct}%)`)
      .join(" & ");
    actions.push(
      `Deploy docs-grounded Tier-1 KB deflection on ${topNames} to reclaim ~${totalDeflectHrs} agent hrs/month.`,
    );
  }

  if (wow.hasTwoPeriods && wow.volumeDeltaPct > 12) {
    risks.push(
      `Inbound volume spiked +${wow.volumeDeltaPct}% WoW (${wow.previousCount} -> ${wow.currentCount} tickets).`,
    );
  }

  while (wins.length < 3) {
    wins.push(`Top ticket taxonomy driver (\`${topDrivers[0]?.tag ?? "general"}\`) cleanly tagged for Pareto tracking.`);
  }
  while (risks.length < 3) {
    risks.push(`P90 tail response (${p90FrtMin}m) is ${(p90FrtMin / Math.max(1, p50FrtMin)).toFixed(1)}x median P50 (${p50FrtMin}m).`);
  }
  while (actions.length < 3) {
    actions.push("Automate weekly Intercom/Zendesk + ClickUp WBR rollups via scheduled n8n pipeline.");
  }

  const label = options.datasetLabel || "SupportOps Weekly Business Review";
  const wowLine = wow.hasTwoPeriods
    ? `- **WoW Trend:** ${wow.currentCount} vs ${wow.previousCount} tickets (${wow.volumeDeltaPct >= 0 ? "+" : ""}${wow.volumeDeltaPct}%), P50 FRT ${wow.currentP50FrtMin}m (${wow.frtDeltaMin >= 0 ? "+" : ""}${wow.frtDeltaMin}m), SLA ${wow.currentSlaPct}% (${wow.slaDeltaPts >= 0 ? "+" : ""}${wow.slaDeltaPts} pts)`
    : `- **Volume & Backlog:** ${totalTickets} tickets (${resolutionRatePct}% resolved · ${openTickets.length} open)`;

  const markdownBrief = [
    `## 📊 ${label}`,
    wowLine,
    `- **Core Latency:** FRT P50 **${p50FrtMin}m** (P90 **${p90FrtMin}m**) · TTR P50 **${p50TtrHrs}h** (P90 **${p90TtrHrs}h**)`,
    `- **Quality & SLA:** **${overallSlaPct}%** FRT SLA attainment (${totalSlaBreaches} breaches)${csatPct !== null ? ` · **${csatPct}%** CSAT (${rated.length} rated)` : ""}`,
    "",
    "### ✅ Key Wins",
    ...wins.slice(0, 3).map((w) => `- ${w}`),
    "",
    "### ⚠️ Queue Risks",
    ...risks.slice(0, 3).map((r) => `- ${r}`),
    "",
    "### 🎯 Next-Week Actions",
    ...actions.slice(0, 3).map((a) => `- ${a}`),
  ].join("\n");

  return {
    datasetLabel: label,
    totalTickets,
    resolvedCount: resolvedTickets.length,
    resolutionRatePct,
    openBacklogCount: openTickets.length,
    agingOver24h,
    agingOver72h,
    p50FrtMin,
    p90FrtMin,
    p50TtrHrs,
    p90TtrHrs,
    overallSlaPct,
    totalSlaBreaches,
    csatPct,
    csatResponses: rated.length,
    detectedColumns,
    wow,
    byPriority,
    topDrivers,
    narrative: {
      wins: wins.slice(0, 3),
      risks: risks.slice(0, 3),
      actions: actions.slice(0, 3),
    },
    markdownBrief,
  };
}

/** Deterministic PRNG so preset CSV datasets stay reproducible across renders and tests. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generatePresetCsv(preset: WbrPresetId): { label: string; csv: string } {
  const rand = mulberry32(
    preset === "healthy-saas" ? 101 : preset === "release-regression" ? 202 : 303,
  );
  const baseEnd = Date.UTC(2026, 11, 28, 18, 0, 0);

  const config =
    preset === "healthy-saas"
      ? {
          label: "Healthy B2B SaaS Queue (2-Week Export · 140 Tickets)",
          prevCount: 68,
          curCount: 72,
          frtMultiplier: 0.55,
          p1Share: 0.04,
          p2Share: 0.16,
          openRate: 0.08,
          csatGoodProb: 0.95,
          tags: ["sso-2fa-setup", "billing-invoice", "csv-import", "webhook-retries", "how-to-onboarding", "feature-request"],
        }
      : preset === "release-regression"
        ? {
            label: "Post-Release Webhook Regression Spike (170 Tickets)",
            prevCount: 65,
            curCount: 105,
            frtMultiplier: 1.45,
            p1Share: 0.11,
            p2Share: 0.28,
            openRate: 0.19,
            csatGoodProb: 0.84,
            tags: ["webhook-502-bug", "api-rate-limit", "sso-2fa-setup", "duplicate-events", "billing-invoice", "csv-import"],
          }
        : {
            label: "High Tier-1 Deflection Opportunity (155 Tickets)",
            prevCount: 75,
            curCount: 80,
            frtMultiplier: 0.95,
            p1Share: 0.03,
            p2Share: 0.14,
            openRate: 0.13,
            csatGoodProb: 0.91,
            tags: ["how-to-onboarding", "password-2fa-reset", "billing-invoice", "csv-import", "api-key-rotation", "rate-limit-faq"],
          };

  const lines = [
    "ticket_id,created_at,priority,status,category,first_response_minutes,resolution_hours,csat_score,channel",
  ];

  const total = config.prevCount + config.curCount;
  for (let i = 0; i < total; i++) {
    const isCurrentWeek = i >= config.prevCount;
    const weekOffsetDays = isCurrentWeek ? rand() * 6.8 : 7.1 + rand() * 6.8;
    const createdMs = Math.round(baseEnd - weekOffsetDays * 86400000);
    const createdIso = new Date(createdMs).toISOString();

    const pRoll = rand();
    const priority: NormalizedPriority =
      pRoll < config.p1Share
        ? "P1"
        : pRoll < config.p1Share + config.p2Share
          ? "P2"
          : pRoll < 0.82
            ? "P3"
            : "P4";

    const baseFrt =
      priority === "P1" ? 9 : priority === "P2" ? 34 : priority === "P3" ? 75 : 190;
    const spike = isCurrentWeek && preset === "release-regression" ? 1.35 : 1;
    const frt = Math.max(2, Math.round(baseFrt * config.frtMultiplier * spike * (0.45 + rand() * 1.35)));

    const isOpen = isCurrentWeek && rand() < config.openRate;
    const status = isOpen ? "open" : "resolved";
    const ttr = isOpen ? "" : (Math.max(0.3, (frt / 60) * (1.6 + rand() * 4.2))).toFixed(1);

    const tagIdx = Math.floor(Math.pow(rand(), 1.45) * config.tags.length);
    const tag = config.tags[Math.min(config.tags.length - 1, tagIdx)];

    let csat = "";
    if (!isOpen && rand() < 0.58) {
      csat = rand() < config.csatGoodProb ? "5" : "2";
    }
    const channel = rand() < 0.55 ? "intercom_chat" : rand() < 0.85 ? "email" : "slack_connect";

    lines.push(`TCK-${10400 + i},${createdIso},${priority},${status},${tag},${frt},${ttr},${csat},${channel}`);
  }

  return { label: config.label, csv: lines.join("\n") };
}
