import {
  Activity,
  ArrowRightLeft,
  BarChart3,
  BookOpen,
  BookOpenText,
  Bot,
  Box,
  CheckCircle2,
  Clapperboard,
  ClipboardCheck,
  Code2,
  Compass,
  Container,
  Cpu,
  Database,
  FileCode2,
  FolderTree,
  Gauge,
  GitBranch,
  Globe,
  Headset,
  Layers,
  LayoutTemplate,
  LineChart,
  MessageSquare,
  Network,
  Palette,
  Plug,
  Rocket,
  Search,
  SearchCheck,
  Send,
  ShieldCheck,
  Sparkles,
  Table2,
  Terminal,
  Users,
  Webhook,
  Workflow,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { ServiceId } from "../content";

export type ServiceVisual = {
  icon: LucideIcon;
  iconBg: string;
  iconGlow: string;
  stageAccent: string;
  badgeText: string;
};

export type IconTileStyle = {
  icon: LucideIcon;
  bg: string;
  glow: string;
};

export const HUB_COLORS: Record<ServiceId, string> = {
  ai: "#38bdf8",
  web: "#60a5fa",
  kb: "#22d3ee",
  cs: "#34d399",
  seo: "#2dd4bf",
};

export const SERVICE_VISUALS: Record<ServiceId, ServiceVisual> = {
  ai: {
    icon: Workflow,
    iconBg: "from-[#0066e6] via-[#0095ff] to-[#38bdf8]",
    iconGlow: "shadow-[0_10px_24px_-6px_rgba(0,149,255,0.55)]",
    stageAccent: "from-[#0066e6]/35 via-[#00b8ff]/20 to-[#38bdf8]/20",
    badgeText: "AUTOMATION",
  },
  web: {
    icon: LayoutTemplate,
    iconBg: "from-[#0284c7] via-[#06b6d4] to-[#38bdf8]",
    iconGlow: "shadow-[0_10px_24px_-6px_rgba(6,182,212,0.5)]",
    stageAccent: "from-[#0284c7]/35 via-[#38bdf8]/25 to-[#6366f1]/25",
    badgeText: "WEB & 3D",
  },
  kb: {
    icon: BookOpenText,
    iconBg: "from-[#0ea5e9] via-[#2563eb] to-[#6366f1]",
    iconGlow: "shadow-[0_10px_24px_-6px_rgba(37,99,235,0.5)]",
    stageAccent: "from-[#2563eb]/35 via-[#0ea5e9]/25 to-[#38bdf8]/25",
    badgeText: "DOCS & KB",
  },
  cs: {
    icon: Headset,
    iconBg: "from-[#10b981] via-[#0ea5e9] to-[#0077e6]",
    iconGlow: "shadow-[0_10px_24px_-6px_rgba(16,185,129,0.5)]",
    stageAccent: "from-[#10b981]/30 via-[#0ea5e9]/25 to-[#0077e6]/30",
    badgeText: "SUPPORT OPS",
  },
  seo: {
    icon: SearchCheck,
    iconBg: "from-[#06b6d4] via-[#0ea5e9] to-[#0077e6]",
    iconGlow: "shadow-[0_10px_24px_-6px_rgba(14,165,233,0.5)]",
    stageAccent: "from-[#06b6d4]/25 via-[#0ea5e9]/25 to-[#0077e6]/30",
    badgeText: "TECH SEO",
  },
};

export const PROCESS_ICONS: IconTileStyle[] = [
  { icon: Compass, bg: "from-[#0066e6] to-[#38bdf8]", glow: "shadow-[0_10px_22px_-6px_rgba(0,149,255,0.45)]" },
  { icon: Wrench, bg: "from-[#0284c7] to-[#06b6d4]", glow: "shadow-[0_10px_22px_-6px_rgba(6,182,212,0.45)]" },
  { icon: ShieldCheck, bg: "from-[#10b981] to-[#0ea5e9]", glow: "shadow-[0_10px_22px_-6px_rgba(16,185,129,0.45)]" },
  { icon: Send, bg: "from-[#2563eb] to-[#38bdf8]", glow: "shadow-[0_10px_22px_-6px_rgba(37,99,235,0.45)]" },
];

const SUB_VISUAL_MAP: Record<string, IconTileStyle> = {
  // AI Automations
  "Workflow automation": { icon: Workflow, bg: "from-[#0066e6] to-[#38bdf8]", glow: "shadow-[0_8px_20px_-6px_rgba(0,149,255,0.5)]" },
  "AI support assistants": { icon: Bot, bg: "from-[#0ea5e9] to-[#6366f1]", glow: "shadow-[0_8px_20px_-6px_rgba(99,102,241,0.5)]" },
  "Slack bots & internal tools": { icon: Terminal, bg: "from-[#06b6d4] to-[#0077e6]", glow: "shadow-[0_8px_20px_-6px_rgba(6,182,212,0.5)]" },
  "Automated reporting": { icon: BarChart3, bg: "from-[#10b981] to-[#0ea5e9]", glow: "shadow-[0_8px_20px_-6px_rgba(16,185,129,0.5)]" },
  "AI Reels & short video": { icon: Clapperboard, bg: "from-[#0077e6] via-[#38bdf8] to-[#6366f1]", glow: "shadow-[0_8px_20px_-6px_rgba(0,149,255,0.5)]" },
  // Web Design
  "Brand & UI design": { icon: Palette, bg: "from-[#0ea5e9] to-[#6366f1]", glow: "shadow-[0_8px_20px_-6px_rgba(14,165,233,0.45)]" },
  "Marketing & portfolio sites": { icon: Globe, bg: "from-[#0066e6] to-[#06b6d4]", glow: "shadow-[0_8px_20px_-6px_rgba(0,149,255,0.45)]" },
  "Interactive & 3D experiences": { icon: Box, bg: "from-[#2563eb] to-[#38bdf8]", glow: "shadow-[0_8px_20px_-6px_rgba(37,99,235,0.45)]" },
  "Launch & care": { icon: Rocket, bg: "from-[#10b981] to-[#0ea5e9]", glow: "shadow-[0_8px_20px_-6px_rgba(16,185,129,0.45)]" },
  // Knowledge Base
  "Audit & cleanup": { icon: ClipboardCheck, bg: "from-[#0284c7] to-[#38bdf8]", glow: "shadow-[0_8px_20px_-6px_rgba(2,132,199,0.45)]" },
  "Platform migration": { icon: ArrowRightLeft, bg: "from-[#0066e6] to-[#6366f1]", glow: "shadow-[0_8px_20px_-6px_rgba(99,102,241,0.45)]" },
  "Structure & templates": { icon: FolderTree, bg: "from-[#06b6d4] to-[#0ea5e9]", glow: "shadow-[0_8px_20px_-6px_rgba(6,182,212,0.45)]" },
  "AI-powered updates": { icon: Sparkles, bg: "from-[#10b981] to-[#0077e6]", glow: "shadow-[0_8px_20px_-6px_rgba(16,185,129,0.45)]" },
  // CS Operations
  "Process & escalation design": { icon: GitBranch, bg: "from-[#0066e6] to-[#38bdf8]", glow: "shadow-[0_8px_20px_-6px_rgba(0,149,255,0.45)]" },
  "Tooling setup & integration": { icon: Plug, bg: "from-[#0ea5e9] to-[#6366f1]", glow: "shadow-[0_8px_20px_-6px_rgba(14,165,233,0.45)]" },
  "Metrics & reporting": { icon: LineChart, bg: "from-[#10b981] to-[#0ea5e9]", glow: "shadow-[0_8px_20px_-6px_rgba(16,185,129,0.45)]" },
  "Team enablement": { icon: Users, bg: "from-[#06b6d4] to-[#2563eb]", glow: "shadow-[0_8px_20px_-6px_rgba(6,182,212,0.45)]" },
  // Foundational SEO
  "Technical SEO audit": { icon: Search, bg: "from-[#0066e6] to-[#38bdf8]", glow: "shadow-[0_8px_20px_-6px_rgba(0,149,255,0.45)]" },
  "On-page foundations": { icon: FileCode2, bg: "from-[#0284c7] to-[#06b6d4]", glow: "shadow-[0_8px_20px_-6px_rgba(6,182,212,0.45)]" },
  "Site structure & hygiene": { icon: Network, bg: "from-[#2563eb] to-[#38bdf8]", glow: "shadow-[0_8px_20px_-6px_rgba(37,99,235,0.45)]" },
  "Search-ready help centers": { icon: BookOpen, bg: "from-[#10b981] to-[#0ea5e9]", glow: "shadow-[0_8px_20px_-6px_rgba(16,185,129,0.45)]" },
};

export function getSubVisual(title: string, fallbackService: ServiceId): IconTileStyle {
  if (SUB_VISUAL_MAP[title]) return SUB_VISUAL_MAP[title];
  const s = SERVICE_VISUALS[fallbackService];
  return { icon: s.icon, bg: s.iconBg, glow: s.iconGlow };
}

export function getProjectVisual(title: string, fallbackService: ServiceId): IconTileStyle {
  const t = title.toLowerCase();
  if (t.includes("knowledge") || t.includes("migration")) {
    return {
      icon: ArrowRightLeft,
      bg: "from-[#0ea5e9] via-[#2563eb] to-[#6366f1]",
      glow: "shadow-[0_10px_24px_-6px_rgba(37,99,235,0.5)]",
    };
  }
  if (t.includes("chatbot") || t.includes("support")) {
    return {
      icon: Bot,
      bg: "from-[#0066e6] via-[#0095ff] to-[#38bdf8]",
      glow: "shadow-[0_10px_24px_-6px_rgba(0,149,255,0.55)]",
    };
  }
  if (t.includes("slack")) {
    return {
      icon: Zap,
      bg: "from-[#06b6d4] via-[#0ea5e9] to-[#0077e6]",
      glow: "shadow-[0_10px_24px_-6px_rgba(6,182,212,0.5)]",
    };
  }
  if (t.includes("dashboard") || t.includes("report")) {
    return {
      icon: Activity,
      bg: "from-[#10b981] via-[#0ea5e9] to-[#0077e6]",
      glow: "shadow-[0_10px_24px_-6px_rgba(16,185,129,0.5)]",
    };
  }
  const s = SERVICE_VISUALS[fallbackService];
  return { icon: s.icon, bg: s.iconBg, glow: s.iconGlow };
}

export function getToolIcon(tool: string): LucideIcon {
  const k = tool.toLowerCase();
  if (k.includes("n8n") || k.includes("zapier")) return Workflow;
  if (k.includes("openai") || k === "ai") return Sparkles;
  if (k.includes("slack") || k.includes("intercom")) return MessageSquare;
  if (k.includes("webhook")) return Webhook;
  if (k.includes("sheet")) return Table2;
  if (k.includes("docker")) return Container;
  if (k.includes("guru") || k.includes("notion") || k.includes("kb") || k.includes("help")) return BookOpen;
  if (k.includes("react") || k.includes("typescript") || k.includes("vite") || k.includes("tailwind") || k.includes("github")) return Code2;
  if (k.includes("three") || k.includes("spline")) return Box;
  if (k.includes("wordpress")) return Globe;
  if (k.includes("zendesk") || k.includes("salesforce")) return Headset;
  if (k.includes("clickup") || k.includes("asana")) return CheckCircle2;
  if (k.includes("semrush") || k.includes("search")) return Search;
  if (k.includes("schema")) return FileCode2;
  if (k.includes("vital")) return Gauge;
  if (k.includes("sql") || k.includes("data")) return Database;
  if (k.includes("api")) return Cpu;
  return Layers;
}
