import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, RotateCcw, Zap } from "lucide-react";
import { SERVICE_SUMMARIES, type ServiceId } from "../contentCore";
import { HUB_COLORS, SERVICE_VISUALS } from "../lib/serviceCoreVisuals";
import { Link } from "../lib/router";
import { LogoMark } from "./Logo";

interface GraphNode {
  id: string;
  /** Normalized coordinates inside the canvas [0..1] */
  nx: number;
  ny: number;
  /** Live spring offset in pixels */
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  serviceId?: ServiceId;
  label?: string;
  isCore?: boolean;
  flash: number;
  phase: number;
}

interface GraphEdge {
  from: number;
  to: number;
  dashed?: boolean;
  highlight: number;
  highlightColor: string;
}

interface Pulse {
  edgeIdx: number;
  reverse: boolean;
  t: number;
  speed: number;
  color: string;
  hopsLeft: number;
  bright: boolean;
}

interface Ripple {
  nodeIdx: number;
  r: number;
  maxR: number;
  alpha: number;
  color: string;
}

const PIPELINE_PREVIEWS: Record<ServiceId, string> = {
  ai: "Webhook / Trigger → n8n + LLM → Live Action",
  web: "Brand System → React + 3D → Fast Launch",
  kb: "Release Notes → AI Draft → Verified Docs",
  cs: "Ticket Queue → Smart Triage → Fast SLA",
  seo: "Crawl Audit → Schema + Vitals → Indexed",
};

function buildGraph(): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const rawNodes: Array<Omit<GraphNode, "ox" | "oy" | "vx" | "vy" | "flash" | "phase">> = [
    // 0, 1, 2: P-flow emission anchors
    { id: "p-top", nx: 0.275, ny: 0.36, r: 2.5, color: "#38bdf8", isCore: true },
    { id: "p-mid", nx: 0.285, ny: 0.48, r: 2.5, color: "#60a5fa", isCore: true },
    { id: "p-bot", nx: 0.225, ny: 0.68, r: 2.5, color: "#22d3ee", isCore: true },

    // 3..7: 5 main interactive service hubs positioned cleanly between top & bottom HUD bars (mobile & desktop safe)
    { id: "ai", nx: 0.52, ny: 0.21, r: 7.5, color: HUB_COLORS.ai, serviceId: "ai", label: "AI Automations" },
    { id: "web", nx: 0.79, ny: 0.28, r: 7.5, color: HUB_COLORS.web, serviceId: "web", label: "Web Design" },
    { id: "kb", nx: 0.60, ny: 0.44, r: 8.2, color: HUB_COLORS.kb, serviceId: "kb", label: "Knowledge Base" },
    { id: "cs", nx: 0.55, ny: 0.64, r: 7.5, color: HUB_COLORS.cs, serviceId: "cs", label: "Support Ops" },
    { id: "seo", nx: 0.82, ny: 0.58, r: 7.5, color: HUB_COLORS.seo, serviceId: "seo", label: "Technical SEO" },

    // 8..28: Cohesive brand-aligned satellite nodes (Sky, Cobalt, Cyan, Emerald, Aqua — zero off-brand purple)
    { id: "s1", nx: 0.39, ny: 0.24, r: 4.1, color: "#38bdf8" },
    { id: "s2", nx: 0.44, ny: 0.15, r: 3.5, color: "#7dd3fc" },
    { id: "s3", nx: 0.61, ny: 0.15, r: 4.2, color: "#38bdf8" },
    { id: "s4", nx: 0.67, ny: 0.27, r: 4.1, color: "#60a5fa" },
    { id: "s5", nx: 0.74, ny: 0.16, r: 3.9, color: "#60a5fa" },
    { id: "s6", nx: 0.89, ny: 0.19, r: 3.4, color: "#7dd3fc" },
    { id: "s7", nx: 0.92, ny: 0.34, r: 3.7, color: "#38bdf8" },
    { id: "s8", nx: 0.88, ny: 0.46, r: 4.2, color: "#22d3ee" },
    { id: "s9", nx: 0.73, ny: 0.42, r: 3.9, color: "#38bdf8" },
    { id: "s10", nx: 0.43, ny: 0.41, r: 4.1, color: "#38bdf8" },
    { id: "s11", nx: 0.43, ny: 0.55, r: 4.1, color: "#22d3ee" },
    { id: "s12", nx: 0.36, ny: 0.69, r: 3.7, color: "#34d399" },
    { id: "s13", nx: 0.43, ny: 0.79, r: 3.4, color: "#34d399" },
    { id: "s14", nx: 0.56, ny: 0.80, r: 3.5, color: "#2dd4bf" },
    { id: "s15", nx: 0.66, ny: 0.75, r: 4.1, color: "#34d399" },
    { id: "s16", nx: 0.70, ny: 0.56, r: 3.9, color: "#22d3ee" },
    { id: "s17", nx: 0.75, ny: 0.73, r: 3.5, color: "#2dd4bf" },
    { id: "s18", nx: 0.83, ny: 0.78, r: 3.7, color: "#2dd4bf" },
    { id: "s19", nx: 0.91, ny: 0.72, r: 3.5, color: "#38bdf8" },
    { id: "s20", nx: 0.93, ny: 0.61, r: 3.4, color: "#2dd4bf" },
    { id: "s21", nx: 0.91, ny: 0.50, r: 3.5, color: "#67e8f9" },
  ];

  const nodes: GraphNode[] = rawNodes.map((n, i) => ({
    ...n,
    ox: 0,
    oy: 0,
    vx: 0,
    vy: 0,
    flash: 0,
    phase: i * 0.73,
  }));

  const idMap = new Map(nodes.map((n, i) => [n.id, i]));
  const linkList: Array<[string, string, boolean?]> = [
    ["p-top", "s1"],
    ["p-top", "ai"],
    ["p-mid", "s10"],
    ["p-mid", "kb"],
    ["p-mid", "s11"],
    ["p-bot", "s12"],
    ["p-bot", "cs"],

    ["ai", "kb"],
    ["ai", "web"],
    ["web", "kb"],
    ["kb", "cs"],
    ["kb", "seo"],
    ["cs", "s15"],
    ["s15", "seo"],

    ["ai", "s1"],
    ["ai", "s2"],
    ["ai", "s3"],
    ["ai", "s4"],
    ["ai", "s10"],
    ["s1", "s2"],
    ["s2", "s3"],
    ["s3", "s4"],
    ["s1", "s10"],

    ["web", "s4"],
    ["web", "s5"],
    ["web", "s6"],
    ["web", "s7"],
    ["web", "s8"],
    ["web", "s9"],
    ["s3", "s5"],
    ["s4", "s5", true],
    ["s5", "s6"],
    ["s6", "s7"],
    ["s7", "s8"],
    ["s8", "s9"],
    ["s4", "s9", true],

    ["kb", "s10"],
    ["kb", "s11"],
    ["kb", "s4"],
    ["kb", "s9"],
    ["kb", "s16"],
    ["kb", "s15"],
    ["s10", "s11"],

    ["cs", "s10"],
    ["cs", "s11"],
    ["cs", "s12"],
    ["cs", "s13"],
    ["cs", "s14"],
    ["cs", "s16"],
    ["s11", "s12"],
    ["s12", "s13"],
    ["s13", "s14"],
    ["s14", "s15"],
    ["s15", "s16"],

    ["seo", "s16"],
    ["seo", "s17"],
    ["seo", "s18"],
    ["seo", "s19"],
    ["seo", "s20"],
    ["seo", "s21"],
    ["seo", "s8"],
    ["s16", "s9", true],
    ["s16", "s17"],
    ["s15", "s17", true],
    ["s15", "s18", true],
    ["s17", "s18"],
    ["s18", "s19"],
    ["s19", "s20"],
    ["s20", "s21"],
    ["s21", "s8", true],
  ];

  const edges: GraphEdge[] = linkList.map(([a, b, dashed]) => ({
    from: idMap.get(a)!,
    to: idMap.get(b)!,
    dashed,
    highlight: 0,
    highlightColor: "#ffffff",
  }));

  return { nodes, edges };
}

type ConstellationSceneProps = {
  selectedService?: ServiceId | null;
  onSelectService?: (id: ServiceId | null) => void;
  pulseSignal?: number;
};

export function ConstellationScene({
  selectedService,
  onSelectService,
  pulseSignal = 0,
}: ConstellationSceneProps = {}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [internalService, setInternalService] = useState<ServiceId | null>(null);
  const [pIgniting, setPIgniting] = useState(false);

  const isControlled = selectedService !== undefined;
  const activeService = isControlled ? selectedService : internalService;

  const setService = useCallback(
    (next: ServiceId | null) => {
      if (!isControlled) setInternalService(next);
      onSelectService?.(next);
    },
    [isControlled, onSelectService],
  );

  // Mutable animation refs so 60fps loop runs with zero React re-renders
  const graphRef = useRef(buildGraph());
  const pulsesRef = useRef<Pulse[]>([]);
  const ripplesRef = useRef<Ripple[]>([]);
  const activeServiceRef = useRef<ServiceId | null>(null);
  const pulseSignalRef = useRef<number>(pulseSignal);
  const hoveredNodeRef = useRef<number>(-1);
  const dragNodeRef = useRef<number>(-1);
  const pointerRef = useRef<{ x: number; y: number; inside: boolean }>({ x: 0, y: 0, inside: false });

  /** Fires cascading bright signal waves outward from a node across connected edges. */
  const emitWaveFromNode = useCallback(
    (nodeIdx: number, color = "#ffffff", hops = 2, bright = true) => {
      const { nodes, edges } = graphRef.current;
      const node = nodes[nodeIdx];
      if (!node) return;
      node.flash = 1;
      ripplesRef.current.push({
        nodeIdx,
        r: node.r + 2,
        maxR: bright ? 92 : 60,
        alpha: bright ? 0.9 : 0.55,
        color,
      });

      edges.forEach((edge, edgeIdx) => {
        if (edge.from === nodeIdx || edge.to === nodeIdx) {
          edge.highlight = Math.max(edge.highlight, bright ? 1 : 0.65);
          edge.highlightColor = color;
          pulsesRef.current.push({
            edgeIdx,
            reverse: edge.to === nodeIdx,
            t: 0,
            speed: bright ? 0.62 + (edgeIdx % 5) * 0.06 : 0.48,
            color,
            hopsLeft: hops - 1,
            bright,
          });
        }
      });
    },
    [],
  );

  useEffect(() => {
    const prev = activeServiceRef.current;
    const prevSignal = pulseSignalRef.current;
    activeServiceRef.current = activeService;
    pulseSignalRef.current = pulseSignal;
    if (activeService && (activeService !== prev || pulseSignal !== prevSignal)) {
      const idx = graphRef.current.nodes.findIndex((n) => n.serviceId === activeService);
      if (idx >= 0) {
        emitWaveFromNode(idx, HUB_COLORS[activeService], 2, true);
      }
    }
  }, [activeService, pulseSignal, emitWaveFromNode]);

  /** Handles clicking one of the 5 service hubs: isolates focus + fires neural wave. */
  const handleSelectService = useCallback(
    (id: ServiceId) => {
      setService(id);
      const { nodes } = graphRef.current;
      const idx = nodes.findIndex((n) => n.serviceId === id);
      if (idx >= 0) {
        emitWaveFromNode(idx, "#ffffff", 2, true);
      }
    },
    [emitWaveFromNode, setService],
  );

  /** Handles clicking P emblem or HUD Pulse button: "Full Flow Ignition" across all 5 services including SEO. */
  const handleIgniteP = useCallback(() => {
    setService(null);
    setPIgniting(false);
    requestAnimationFrame(() => setPIgniting(true));

    const { nodes, edges } = graphRef.current;
    const kbIdx = nodes.findIndex((n) => n.serviceId === "kb");
    const seoIdx = nodes.findIndex((n) => n.serviceId === "seo");
    const webIdx = nodes.findIndex((n) => n.serviceId === "web");
    const kbToSeoIdx = edges.findIndex(
      (e) => (e.from === kbIdx && e.to === seoIdx) || (e.from === seoIdx && e.to === kbIdx),
    );
    const webToKbIdx = edges.findIndex(
      (e) => (e.from === webIdx && e.to === kbIdx) || (e.from === kbIdx && e.to === webIdx),
    );

    emitWaveFromNode(0, "#ffffff", 3, true);
    window.setTimeout(() => emitWaveFromNode(1, "#38bdf8", 3, true), 200);
    window.setTimeout(() => emitWaveFromNode(2, "#34d399", 3, true), 400);

    // Guarantee bright backbone sparks reach both Web Design and SEO consistently
    window.setTimeout(() => {
      if (webToKbIdx >= 0) {
        const edge = edges[webToKbIdx];
        edge.highlight = 1;
        edge.highlightColor = "#60a5fa";
        pulsesRef.current.push({
          edgeIdx: webToKbIdx,
          reverse: edge.to === kbIdx,
          t: 0,
          speed: 0.72,
          color: "#60a5fa",
          hopsLeft: 1,
          bright: true,
        });
      }
      if (kbToSeoIdx >= 0) {
        const edge = edges[kbToSeoIdx];
        edge.highlight = 1;
        edge.highlightColor = HUB_COLORS.seo;
        pulsesRef.current.push({
          edgeIdx: kbToSeoIdx,
          reverse: edge.to === kbIdx,
          t: 0,
          speed: 0.72,
          color: HUB_COLORS.seo,
          hopsLeft: 2,
          bright: true,
        });
      }
    }, 520);

    window.setTimeout(() => {
      if (seoIdx >= 0) emitWaveFromNode(seoIdx, HUB_COLORS.seo, 2, true);
    }, 780);

    window.setTimeout(() => setPIgniting(false), 1250);
  }, [emitWaveFromNode, setService]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { nodes, edges } = graphRef.current;

    const adj = nodes.map(() => new Set<number>());
    edges.forEach((e) => {
      adj[e.from].add(e.to);
      adj[e.to].add(e.from);
    });

    let width = 1;
    let height = 1;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    let initialDrawn = false;

    // Receive dimensions asynchronously from ResizeObserver contentRect to avoid 58ms synchronous forced reflow on mount.
    const ro = new ResizeObserver((entries) => {
      const cr = entries[0]?.contentRect;
      if (!cr || cr.width < 1 || cr.height < 1) return;
      width = cr.width;
      height = cr.height;
      dpr = Math.min(window.devicePixelRatio || 1, width < 640 ? 1.5 : 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      if (!initialDrawn) {
        initialDrawn = true;
        drawFrame(performance.now());
      }
    });
    ro.observe(wrap);

    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    io.observe(wrap);

    const getPos = (n: GraphNode, elapsed: number) => {
      const drift = prefersReduced || n.isCore ? 0 : 1;
      const dx = Math.sin(elapsed * 0.75 + n.phase) * 3.0 * drift;
      const dy = Math.cos(elapsed * 0.62 + n.phase * 1.2) * 3.0 * drift;
      return {
        x: n.nx * width + n.ox + dx,
        y: n.ny * height + n.oy + dy,
      };
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const elapsed = (performance.now() - startTime) * 0.001;
      for (let i = 3; i < nodes.length; i++) {
        const p = getPos(nodes[i], elapsed);
        if (Math.hypot(px - p.x, py - p.y) < (nodes[i].serviceId ? 24 : 15)) {
          if (nodes[i].serviceId) {
            handleSelectService(nodes[i].serviceId!);
            return;
          }
          if (e.pointerType === "touch") return;
          dragNodeRef.current = i;
          emitWaveFromNode(i, "#ffffff", 1, false);
          return;
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      pointerRef.current = { x: px, y: py, inside: true };

      if (dragNodeRef.current >= 0) {
        const n = nodes[dragNodeRef.current];
        n.ox = Math.max(-50, Math.min(50, px - n.nx * width));
        n.oy = Math.max(-50, Math.min(50, py - n.ny * height));
        n.vx = 0;
        n.vy = 0;
        return;
      }

      const elapsed = (performance.now() - startTime) * 0.001;
      let hit = -1;
      for (let i = 3; i < nodes.length; i++) {
        const p = getPos(nodes[i], elapsed);
        if (Math.hypot(px - p.x, py - p.y) < (nodes[i].serviceId ? 24 : 14)) {
          hit = i;
          break;
        }
      }
      hoveredNodeRef.current = hit;
      canvas.style.cursor = hit >= 0 ? "pointer" : "default";
    };

    const onPointerUp = () => {
      dragNodeRef.current = -1;
    };

    const onPointerLeave = () => {
      pointerRef.current.inside = false;
      hoveredNodeRef.current = -1;
      dragNodeRef.current = -1;
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointerleave", onPointerLeave);

    const startTime = performance.now();
    let lastTime = startTime;
    let ambientTimer = 0;
    let rafId = 0;

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;
      const elapsed = prefersReduced ? 1.5 : (now - startTime) * 0.001;

      if (!prefersReduced) {
        ambientTimer += dt;
        if (ambientTimer > 1.55 && pulsesRef.current.length < 18) {
          ambientTimer = 0;
          const originIdx = Math.floor((elapsed * 3) % 3);
          const matching = edges
            .map((e, idx) => ({ e, idx }))
            .filter(({ e }) => e.from === originIdx || e.to === originIdx);
          if (matching.length > 0) {
            const pick = matching[Math.floor((elapsed * 7) % matching.length)];
            pulsesRef.current.push({
              edgeIdx: pick.idx,
              reverse: pick.e.to === originIdx,
              t: 0,
              speed: 0.45,
              color: nodes[originIdx].color,
              hopsLeft: 1,
              bright: false,
            });
          }
        }
      }

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (i !== dragNodeRef.current) {
          n.vx = (n.vx - n.ox * 18 * dt) * Math.pow(0.84, dt * 60);
          n.vy = (n.vy - n.oy * 18 * dt) * Math.pow(0.84, dt * 60);
          n.ox += n.vx * dt * 20;
          n.oy += n.vy * dt * 20;
        }
        if (n.flash > 0) n.flash = Math.max(0, n.flash - dt * 0.8);
      }

      const nextPulses: Pulse[] = [];
      for (const pulse of pulsesRef.current) {
        pulse.t += dt * pulse.speed;
        const edge = edges[pulse.edgeIdx];
        if (pulse.t < 1) {
          nextPulses.push(pulse);
        } else {
          const arrivalIdx = pulse.reverse ? edge.from : edge.to;
          const arrived = nodes[arrivalIdx];
          if (arrived) {
            arrived.flash = Math.max(arrived.flash, pulse.bright ? 0.95 : 0.45);
            if (pulse.bright) {
              ripplesRef.current.push({
                nodeIdx: arrivalIdx,
                r: arrived.r + 1,
                maxR: 46,
                alpha: 0.55,
                color: pulse.color,
              });
            }
          }
          if (pulse.hopsLeft > 0 && nextPulses.length < 96) {
            const maxSpawns = pulse.bright ? 5 : 3;
            let spawned = 0;
            for (let eIdx = 0; eIdx < edges.length && spawned < maxSpawns; eIdx++) {
              if (eIdx === pulse.edgeIdx) continue;
              const nextEdge = edges[eIdx];
              if (nextEdge.from === arrivalIdx || nextEdge.to === arrivalIdx) {
                nextEdge.highlight = Math.max(nextEdge.highlight, pulse.bright ? 0.85 : 0.4);
                nextEdge.highlightColor = pulse.color;
                nextPulses.push({
                  edgeIdx: eIdx,
                  reverse: nextEdge.to === arrivalIdx,
                  t: 0,
                  speed: pulse.speed * 0.88,
                  color: pulse.color,
                  hopsLeft: pulse.hopsLeft - 1,
                  bright: pulse.bright,
                });
                spawned++;
              }
            }
          }
        }
      }
      pulsesRef.current = nextPulses;

      for (const edge of edges) {
        if (edge.highlight > 0) {
          edge.highlight = Math.max(0, edge.highlight - dt * 0.52);
        }
      }

      ripplesRef.current = ripplesRef.current.filter((rip) => {
        rip.r += dt * (rip.maxR * 0.78);
        rip.alpha -= dt * 0.58;
        return rip.alpha > 0.01 && rip.r < rip.maxR;
      });

      const activeId = activeServiceRef.current;
      const focusIdx = activeId ? nodes.findIndex((n) => n.serviceId === activeId) : hoveredNodeRef.current;
      const hasFocus = focusIdx >= 0;

      const pts = nodes.map((n) => getPos(n, elapsed));

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // Soft cursor spotlight aura inside sapphire stage
      if (pointerRef.current.inside) {
        const aura = ctx.createRadialGradient(
          pointerRef.current.x,
          pointerRef.current.y,
          0,
          pointerRef.current.x,
          pointerRef.current.y,
          175,
        );
        aura.addColorStop(0, "rgba(92, 225, 255, 0.16)");
        aura.addColorStop(0.55, "rgba(0, 149, 255, 0.06)");
        aura.addColorStop(1, "rgba(0, 149, 255, 0)");
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, width, height);
      }

      // Draw constellation edges
      for (const edge of edges) {
        const a = pts[edge.from];
        const b = pts[edge.to];
        const connectedToFocus =
          !hasFocus || edge.from === focusIdx || edge.to === focusIdx;
        const baseAlpha = connectedToFocus ? (hasFocus ? 0.58 : 0.36) : 0.13;

        ctx.save();
        if (edge.dashed) ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);

        if (edge.highlight > 0.02) {
          ctx.strokeStyle =
            edge.highlightColor === "#ffffff"
              ? `rgba(255, 255, 255, ${Math.min(1, baseAlpha + edge.highlight * 0.72)})`
              : edge.highlightColor;
          ctx.globalAlpha = edge.highlightColor === "#ffffff" ? 1 : Math.min(1, baseAlpha + edge.highlight * 0.7);
          ctx.lineWidth = 1.15 + edge.highlight * 1.5;
          ctx.shadowColor = edge.highlightColor;
          ctx.shadowBlur = 10 * edge.highlight;
        } else {
          const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
          grad.addColorStop(0, nodes[edge.from].color);
          grad.addColorStop(1, nodes[edge.to].color);
          ctx.strokeStyle = grad;
          ctx.globalAlpha = baseAlpha;
          ctx.lineWidth = connectedToFocus && hasFocus ? 1.5 : 1.1;
        }
        ctx.stroke();
        ctx.restore();
      }

      // Draw luminous traveling pulses along edges
      for (const pulse of pulsesRef.current) {
        const edge = edges[pulse.edgeIdx];
        const start = pts[pulse.reverse ? edge.to : edge.from];
        const end = pts[pulse.reverse ? edge.from : edge.to];
        const headT = Math.min(1, pulse.t);
        const tailT = Math.max(0, headT - (pulse.bright ? 0.32 : 0.22));

        const hx = start.x + (end.x - start.x) * headT;
        const hy = start.y + (end.y - start.y) * headT;
        const tx = start.x + (end.x - start.x) * tailT;
        const ty = start.y + (end.y - start.y) * tailT;

        ctx.save();
        const trail = ctx.createLinearGradient(tx, ty, hx, hy);
        trail.addColorStop(0, "rgba(255,255,255,0)");
        trail.addColorStop(1, pulse.color);
        ctx.strokeStyle = trail;
        ctx.lineWidth = pulse.bright ? 2.6 : 1.75;
        ctx.lineCap = "round";
        ctx.shadowColor = pulse.color;
        ctx.shadowBlur = pulse.bright ? 12 : 6;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(hx, hy);
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(hx, hy, pulse.bright ? 2.8 : 1.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw expanding shockwave ripples
      for (const rip of ripplesRef.current) {
        const p = pts[rip.nodeIdx];
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, rip.r, 0, Math.PI * 2);
        ctx.strokeStyle = rip.color === "#ffffff" ? `rgba(255,255,255,${rip.alpha})` : rip.color;
        ctx.globalAlpha = rip.color === "#ffffff" ? 1 : rip.alpha;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }

      // Draw nodes with glowing radial halos
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (n.isCore) continue;
        const p = pts[i];
        const isFocused = !hasFocus || i === focusIdx || adj[focusIdx].has(i);
        const alpha = isFocused ? 1 : 0.3;
        const glowR = n.r * (n.serviceId ? 3.4 : 2.5) + n.flash * 15;

        ctx.save();
        ctx.globalAlpha = alpha;

        const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowR);
        halo.addColorStop(0, n.flash > 0.2 ? "rgba(255,255,255,0.88)" : `${n.color}90`);
        halo.addColorStop(0.45, `${n.color}36`);
        halo.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2);
        ctx.fill();

        if (n.serviceId) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, n.r + 4.5, 0, Math.PI * 2);
          ctx.strokeStyle = i === focusIdx ? "#ffffff" : `${n.color}bb`;
          ctx.lineWidth = i === focusIdx ? 1.9 : 1.15;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, n.r + n.flash * 2, 0, Math.PI * 2);
        ctx.fillStyle = n.flash > 0.35 ? "#ffffff" : n.color;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1.5, n.r * 0.45), 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,0.92)";
        ctx.fill();

        ctx.restore();
      }

      ctx.restore();
    };

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      if (!inView) return;
      drawFrame(now);
    };

    let bootTimer = 0;
    const onPageHide = () => {
      if (bootTimer) {
        window.clearTimeout(bootTimer);
        bootTimer = 0;
      }
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    window.addEventListener("pagehide", onPageHide);

    // First frame paints from ResizeObserver without forced reflow; ambient 60fps loop starts after initial settle.
    if (!prefersReduced) {
      bootTimer = window.setTimeout(() => {
        lastTime = performance.now();
        rafId = requestAnimationFrame(loop);
      }, 650);
    }

    return () => {
      if (bootTimer) window.clearTimeout(bootTimer);
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pagehide", onPageHide);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [emitWaveFromNode, handleSelectService]);

  const selectedServiceObj = activeService
    ? SERVICE_SUMMARIES.find((s) => s.id === activeService) ?? null
    : null;

  const hubMeta: Array<{ id: ServiceId; label: string; left: string; top: string; dot: string }> = [
    { id: "ai", label: "AI Automations", left: "52%", top: "21%", dot: HUB_COLORS.ai },
    { id: "web", label: "Web Design", left: "79%", top: "28%", dot: HUB_COLORS.web },
    { id: "kb", label: "Knowledge Base", left: "60%", top: "44%", dot: HUB_COLORS.kb },
    { id: "cs", label: "Support Ops", left: "55%", top: "64%", dot: HUB_COLORS.cs },
    { id: "seo", label: "Technical SEO", left: "82%", top: "58%", dot: HUB_COLORS.seo },
  ];

  return (
    <div className="h-full w-full rounded-[1.85rem] border border-rule bg-white p-2 shadow-[0_26px_60px_-26px_rgba(20,72,255,0.28)] sm:p-2.5">
      <div
        ref={wrapRef}
        className="relative h-full w-full overflow-hidden rounded-[1.4rem] border border-sky-400/25 bg-gradient-to-br from-[#091e47] via-[#0c2757] to-[#081b3d] select-none"
        style={{ touchAction: "pan-y" }}
        aria-label="Interactive Pixelflow neural constellation"
      >
        {/* AI-Lab / Radar engineering grid + brand radial glow */}
        <div className="grid-bg-dark pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 62% 58% at 20% 52%, rgba(0,149,255,0.28), transparent 72%), radial-gradient(ellipse 48% 46% at 80% 24%, rgba(56,189,248,0.18), transparent 70%), radial-gradient(ellipse 48% 48% at 78% 76%, rgba(52,211,153,0.14), transparent 70%)",
          }}
          aria-hidden="true"
        />

        {/* Top AI-Lab-style Gamified HUD bar */}
        <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2 sm:inset-x-4 sm:top-3.5">
          <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/15 px-2.5 py-1 font-mono text-[9.5px] font-semibold tracking-wider text-emerald-200 uppercase backdrop-blur-sm sm:text-[10px]">
            <span className="pulse-dot h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            <span className="truncate">
              {selectedServiceObj ? (
                `Module ${selectedServiceObj.num} · ${SERVICE_VISUALS[selectedServiceObj.id].badgeText}`
              ) : (
                <>
                  <span className="hidden sm:inline">Live topology · </span>5 systems
                </>
              )}
            </span>
          </span>

          <button
            type="button"
            onClick={handleIgniteP}
            className="pointer-events-auto inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-sky-300/35 bg-white/10 px-2.5 py-1 font-mono text-[9.5px] font-semibold tracking-wider text-sky-100 uppercase backdrop-blur-sm transition hover:border-sky-300/75 hover:bg-sky-400/20 hover:text-white sm:text-[10px]"
          >
            <Zap className="h-3 w-3 text-amber-300" />
            Pulse flow
          </button>
        </div>

        {/* Interactive 60fps Canvas layer */}
        <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />

        {/* Master luminous P-flow Core Hub (authentic brand artwork) */}
        <button
          type="button"
          onClick={handleIgniteP}
          title="Click P flow to pulse the entire network"
          aria-label="Pixelflow P flow core: click to pulse all connections"
          className="group absolute left-[2%] top-[49%] z-20 -translate-y-1/2 cursor-pointer rounded-2xl p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 sm:left-[5.5%] sm:top-[52%] sm:p-1.5"
        >
          <LogoMark
            variant="hero"
            igniting={pIgniting}
            className={`h-[7.2rem] w-auto transition-transform duration-300 group-hover:scale-[1.04] sm:h-[13.4rem] lg:h-[15.6rem] ${
              pIgniting ? "scale-[1.05]" : ""
            }`}
          />
        </button>

        {/* Interactive service hub pill labels */}
        {hubMeta.map((h) => {
          const isActive = activeService === h.id;
          const dimmed = activeService !== null && !isActive;
          return (
            <button
              key={h.id}
              type="button"
              onClick={() => handleSelectService(h.id)}
              style={{ left: h.left, top: h.top }}
              className={`absolute z-20 -translate-x-1/2 translate-y-3 cursor-pointer whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-semibold backdrop-blur-md transition-all duration-200 sm:translate-y-3.5 sm:px-3 sm:py-1 sm:text-xs ${
                isActive
                  ? "scale-105 border-white bg-white text-ink shadow-[0_10px_26px_-4px_rgba(56,189,248,0.65)]"
                  : dimmed
                    ? "border-sky-200/15 bg-[#081b3d]/75 text-sky-200/65 opacity-60 hover:opacity-100 hover:border-sky-300/45 hover:text-white"
                    : "border-sky-300/30 bg-[#081b3d]/88 text-white shadow-md hover:scale-105 hover:border-sky-300/75 hover:bg-[#0d2a5e]"
              }`}
            >
              <span
                className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle"
                style={{ backgroundColor: h.dot }}
              />
              {h.label}
            </button>
          );
        })}

        {/* Bottom HUD Inspector card OR crisp interactive prompt */}
        <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 z-20 flex items-center justify-center sm:inset-x-4 sm:bottom-3.5">
          {selectedServiceObj ? (
            <div className="pointer-events-auto flex w-full max-w-lg items-center justify-between gap-2 rounded-2xl border border-sky-300/30 bg-[#071738]/94 px-3 py-2 text-xs text-slate-100 shadow-xl backdrop-blur-xl sm:px-3.5 sm:py-2.5">
              <div className="min-w-0 flex-1">
                <span className="block truncate font-mono text-[10px] font-semibold tracking-wider text-sky-300 uppercase">
                  {selectedServiceObj.num} · {selectedServiceObj.title}
                </span>
                <p className="mt-0.5 truncate font-mono text-[10.5px] text-sky-100/90 sm:text-[11px]">
                  {PIPELINE_PREVIEWS[selectedServiceObj.id]}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleIgniteP}
                  aria-label="Reset topology view"
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/20 text-sky-200 transition hover:border-white/50 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <Link
                  to={selectedServiceObj.path}
                  className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#0066e6] to-[#0095ff] px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm transition hover:brightness-110 sm:px-3.5"
                >
                  Explore <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          ) : (
            <span className="rounded-full border border-sky-300/20 bg-[#071738]/80 px-3 py-1 text-center font-mono text-[9.5px] font-medium tracking-[0.09em] text-sky-200/95 uppercase backdrop-blur-md sm:px-3.5 sm:text-[10px] sm:tracking-[0.11em]">
              <span className="sm:hidden">Tap P-flow or any module node</span>
              <span className="hidden sm:inline">Click P-flow or any module node · Drag satellites</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
