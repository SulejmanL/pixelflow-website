import { Bot, Search, LifeBuoy, Globe, type LucideIcon } from "lucide-react";
import data from "../data/radar.json";
import type { ServiceId } from "../contentCore";

export type RadarCategory = "ai" | "seo" | "ops" | "web";

export type RadarItem = {
  category: RadarCategory;
  headline: string;
  summary: string;
  whyItMatters: string;
  relatedServiceId: ServiceId;
  sourceName: string;
  sourceUrl: string;
};

export type RadarIssue = {
  slug: string;
  issueNumber: number;
  weekLabel: string;
  publishedAt: string;
  title: string;
  description: string;
  tldr: string;
  keywords: string[];
  items: RadarItem[];
};

export const RADAR_ISSUES: RadarIssue[] = (data as RadarIssue[])
  .slice()
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

export const RADAR_CATEGORIES: Record<
  RadarCategory,
  { label: string; icon: LucideIcon; stage: string; chip: string; iconBg: string; iconGlow: string }
> = {
  ai: {
    label: "AI & Automations",
    icon: Bot,
    stage: "from-[#1448ff]/40 via-[#38bdf8]/25 to-[#06b6d4]/30",
    chip: "border-sky-300/40 bg-sky-400/15 text-sky-100",
    iconBg: "from-[#1448ff] via-[#2563eb] to-[#06b6d4]",
    iconGlow: "shadow-[0_10px_24px_-6px_rgba(20,72,255,0.55)]",
  },
  seo: {
    label: "Google & SEO",
    icon: Search,
    stage: "from-[#10b981]/35 via-[#38bdf8]/25 to-[#6366f1]/30",
    chip: "border-emerald-300/40 bg-emerald-400/15 text-emerald-100",
    iconBg: "from-[#10b981] via-[#0ea5e9] to-[#1448ff]",
    iconGlow: "shadow-[0_10px_24px_-6px_rgba(16,185,129,0.5)]",
  },
  ops: {
    label: "Support & Knowledge Ops",
    icon: LifeBuoy,
    stage: "from-[#f97316]/35 via-[#ec4899]/20 to-[#1448ff]/35",
    chip: "border-orange-300/40 bg-orange-400/15 text-orange-100",
    iconBg: "from-[#f97316] via-[#ec4899] to-[#6366f1]",
    iconGlow: "shadow-[0_10px_24px_-6px_rgba(249,115,22,0.55)]",
  },
  web: {
    label: "Web & Performance",
    icon: Globe,
    stage: "from-[#6366f1]/35 via-[#38bdf8]/25 to-[#1448ff]/30",
    chip: "border-indigo-300/40 bg-indigo-400/15 text-indigo-100",
    iconBg: "from-[#6366f1] via-[#3b82f6] to-[#06b6d4]",
    iconGlow: "shadow-[0_10px_24px_-6px_rgba(99,102,241,0.55)]",
  },
};

export const RADAR_BASE = "/radar";

export function getRadarBySlug(slug: string): RadarIssue | undefined {
  return RADAR_ISSUES.find((i) => i.slug === slug);
}

export function formatRadarDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
