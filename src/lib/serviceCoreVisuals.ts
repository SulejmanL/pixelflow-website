import {
  BookOpenText,
  Headset,
  LayoutTemplate,
  SearchCheck,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import type { ServiceId } from "../contentCore";

export type ServiceVisual = {
  icon: LucideIcon;
  iconBg: string;
  iconGlow: string;
  stageAccent: string;
  badgeText: string;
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
