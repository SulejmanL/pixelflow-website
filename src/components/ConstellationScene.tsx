import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { SERVICES, type ServiceId } from "../content";
import { Link } from "../lib/router";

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

const HUB_COLORS: Record<ServiceId, string> = {
  ai: "#38bdf8",
  web: "#60a5fa",
  kb: "#3b82f6",
  cs: "#22d3ee",
  seo: "#2dd4bf",
};

function buildGraph(): { nodes: GraphNode[]; edges: GraphEdge[] } {
  // Core anchor points along the right edge of the glass P (x ~ 0.25..0.29)
  const rawNodes: Array<Omit<GraphNode, "ox" | "oy" | "vx" | "vy" | "flash" | "phase">> = [
    // 0, 1, 2: P-flow emission anchors (upper/lower P bowl rim + glowing 'flow' base)
    { id: "p-top", nx: 0.275, ny: 0.34, r: 2.5, color: "#38bdf8", isCore: true },
    { id: "p-mid", nx: 0.285, ny: 0.46, r: 2.5, color: "#60a5fa", isCore: true },
    { id: "p-bot", nx: 0.225, ny: 0.68, r: 2.5, color: "#38bdf8", isCore: true },

    // 3..7: 5 main interactive service hubs on staggered vertical tiers (pill centered below each node)
    { id: "ai", nx: 0.50, ny: 0.14, r: 7.5, color: HUB_COLORS.ai, serviceId: "ai", label: "AI Automations" },
    { id: "web", nx: 0.78, ny: 0.24, r: 7.5, color: HUB_COLORS.web, serviceId: "web", label: "Web Design" },
    { id: "kb", nx: 0.58, ny: 0.42, r: 8.2, color: HUB_COLORS.kb, serviceId: "kb", label: "Knowledge Base" },
    { id: "cs", nx: 0.53, ny: 0.65, r: 7.5, color: HUB_COLORS.cs, serviceId: "cs", label: "CS Operations" },
    { id: "seo", nx: 0.83, ny: 0.59, r: 7.5, color: HUB_COLORS.seo, serviceId: "seo", label: "SEO" },

    // 8..28: Satellite constellation nodes (cyan, cobalt, violet, orange clusters)
    { id: "s1", nx: 0.39, ny: 0.19, r: 4.2, color: "#38bdf8" },
    { id: "s2", nx: 0.44, ny: 0.08, r: 3.6, color: "#38bdf8" },
    { id: "s3", nx: 0.60, ny: 0.09, r: 4.4, color: "#38bdf8" },
    { id: "s4", nx: 0.67, ny: 0.23, r: 4.2, color: "#60a5fa" },
    { id: "s5", nx: 0.74, ny: 0.11, r: 4.0, color: "#a78bfa" },
    { id: "s6", nx: 0.89, ny: 0.14, r: 3.5, color: "#a78bfa" },
    { id: "s7", nx: 0.92, ny: 0.31, r: 3.8, color: "#a78bfa" },
    { id: "s8", nx: 0.87, ny: 0.44, r: 4.4, color: "#a78bfa" },
    { id: "s9", nx: 0.73, ny: 0.40, r: 4.0, color: "#818cf8" },
    { id: "s10", nx: 0.43, ny: 0.38, r: 4.2, color: "#38bdf8" },
    { id: "s11", nx: 0.43, ny: 0.53, r: 4.2, color: "#a78bfa" },
    { id: "s12", nx: 0.36, ny: 0.68, r: 3.8, color: "#38bdf8" },
    { id: "s13", nx: 0.42, ny: 0.80, r: 3.5, color: "#38bdf8" },
    { id: "s14", nx: 0.55, ny: 0.81, r: 3.6, color: "#60a5fa" },
    { id: "s15", nx: 0.66, ny: 0.77, r: 4.3, color: "#a78bfa" },
    { id: "s16", nx: 0.70, ny: 0.56, r: 4.0, color: "#a78bfa" },
    { id: "s17", nx: 0.75, ny: 0.73, r: 3.6, color: "#2dd4bf" },
    { id: "s18", nx: 0.82, ny: 0.80, r: 3.8, color: "#22d3ee" },
    { id: "s19", nx: 0.91, ny: 0.74, r: 3.6, color: "#38bdf8" },
    { id: "s20", nx: 0.93, ny: 0.63, r: 3.5, color: "#2dd4bf" },
    { id: "s21", nx: 0.91, ny: 0.50, r: 3.6, color: "#67e8f9" },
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
    // P core emission threads
    ["p-top", "s1"],
    ["p-top", "ai"],
    ["p-mid", "s10"],
    ["p-mid", "kb"],
    ["p-mid", "s11"],
    ["p-bot", "s12"],
    ["p-bot", "cs"],

    // Core backbone between the 5 services
    ["ai", "kb"],
    ["ai", "web"],
    ["web", "kb"],
    ["kb", "cs"],
    ["kb", "seo"],
    ["cs", "s15"],
    ["s15", "seo"],

    // AI cluster (top-left)
    ["ai", "s1"],
    ["ai", "s2"],
    ["ai", "s3"],
    ["ai", "s4"],
    ["ai", "s10"],
    ["s1", "s2"],
    ["s2", "s3"],
    ["s3", "s4"],
    ["s1", "s10"],

    // Web Design cluster (top-right)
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

    // Knowledge Base center web
    ["kb", "s10"],
    ["kb", "s11"],
    ["kb", "s4"],
    ["kb", "s9"],
    ["kb", "s16"],
    ["kb", "s15"],
    ["s10", "s11"],

    // CS Operations cluster (bottom-left)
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

    // SEO orange cluster (bottom-right)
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

export function ConstellationScene() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeService, setActiveService] = useState<ServiceId | null>(null);
  const [pIgniting, setPIgniting] = useState(false);

  // Mutable animation refs so 60fps loop runs with zero React re-renders
  const graphRef = useRef(buildGraph());
  const pulsesRef = useRef<Pulse[]>([]);
  const ripplesRef = useRef<Ripple[]>([]);
  const activeServiceRef = useRef<ServiceId | null>(null);
  const hoveredNodeRef = useRef<number>(-1);
  const dragNodeRef = useRef<number>(-1);
  const pointerRef = useRef<{ x: number; y: number; inside: boolean }>({ x: 0, y: 0, inside: false });
  const labelPositionsRef = useRef<Record<ServiceId, { x: number; y: number }>>({
    ai: { x: 50, y: 27 },
    web: { x: 77, y: 25 },
    kb: { x: 59, y: 49 },
    cs: { x: 50, y: 73 },
    seo: { x: 78, y: 69 },
  });

  useEffect(() => {
    activeServiceRef.current = activeService;
  }, [activeService]);

  /** Fires cascading bright white signal waves outward from a node across connected edges. */
  const emitWaveFromNode = useCallback(
    (nodeIdx: number, color = "#ffffff", hops = 2, bright = true) => {
      const { nodes, edges } = graphRef.current;
      const node = nodes[nodeIdx];
      if (!node) return;
      node.flash = 1;
      ripplesRef.current.push({
        nodeIdx,
        r: node.r + 2,
        maxR: bright ? 96 : 64,
        alpha: bright ? 0.92 : 0.55,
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

  /** Handles clicking one of the 5 service hubs: isolates focus + fires white neural wave. */
  const handleSelectService = useCallback(
    (id: ServiceId) => {
      setActiveService(id);
      const { nodes } = graphRef.current;
      const idx = nodes.findIndex((n) => n.serviceId === id);
      if (idx >= 0) {
        emitWaveFromNode(idx, "#ffffff", 2, true);
      }
    },
    [emitWaveFromNode],
  );

  /** Handles clicking the P emblem: "Full Flow Ignition" across all 5 services. */
  const handleIgniteP = useCallback(() => {
    setActiveService(null);
    setPIgniting(false);
    requestAnimationFrame(() => setPIgniting(true));

    // Fire staggered waves from the 3 P emission anchors across the whole constellation
    emitWaveFromNode(0, "#ffffff", 3, true);
    window.setTimeout(() => emitWaveFromNode(1, "#38bdf8", 3, true), 240);
    window.setTimeout(() => emitWaveFromNode(2, "#f97316", 3, true), 480);

    window.setTimeout(() => setPIgniting(false), 1250);
  }, [emitWaveFromNode]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { nodes, edges } = graphRef.current;

    // Precompute adjacency lookup for quick focus isolation
    const adj = nodes.map(() => new Set<number>());
    edges.forEach((e) => {
      adj[e.from].add(e.to);
      adj[e.to].add(e.from);
    });

    let width = wrap.clientWidth;
    let height = wrap.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);

    const resize = () => {
      width = Math.max(wrap.clientWidth, 1);
      height = Math.max(wrap.clientHeight, 1);
      dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };
    resize();

    const ro = new ResizeObserver(resize);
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
      const dx = Math.sin(elapsed * 0.75 + n.phase) * 3.2 * drift;
      const dy = Math.cos(elapsed * 0.62 + n.phase * 1.2) * 3.2 * drift;
      return {
        x: n.nx * width + n.ox + dx,
        y: n.ny * height + n.oy + dy,
      };
    };

    // Interactive pointer hover + elastic drag on satellite nodes (desktop)
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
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
        n.ox = Math.max(-55, Math.min(55, px - n.nx * width));
        n.oy = Math.max(-55, Math.min(55, py - n.ny * height));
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

      // Ambient subtle pulses flowing organically from P core every ~1.6s
      if (!prefersReduced) {
        ambientTimer += dt;
        if (ambientTimer > 1.6 && pulsesRef.current.length < 18) {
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
              speed: 0.44,
              color: nodes[originIdx].color,
              hopsLeft: 1,
              bright: false,
            });
          }
        }
      }

      // Spring-back physics on dragged nodes + flash decay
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

      // Update pulses & trigger cascading 2nd-hop white waves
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
                maxR: 48,
                alpha: 0.55,
                color: pulse.color,
              });
            }
          }
          if (pulse.hopsLeft > 0 && nextPulses.length < 48) {
            let spawned = 0;
            for (let eIdx = 0; eIdx < edges.length && spawned < 3; eIdx++) {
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

      // Decay edge highlights smoothly so lit lines linger as pulses glide
      for (const edge of edges) {
        if (edge.highlight > 0) {
          edge.highlight = Math.max(0, edge.highlight - dt * 0.52);
        }
      }

      // Update expanding ripples
      ripplesRef.current = ripplesRef.current.filter((rip) => {
        rip.r += dt * (rip.maxR * 0.78);
        rip.alpha -= dt * 0.58;
        return rip.alpha > 0.01 && rip.r < rip.maxR;
      });

      // Compute active focus set (clicked service hub + its immediate neighbors)
      const activeId = activeServiceRef.current;
      const focusIdx = activeId ? nodes.findIndex((n) => n.serviceId === activeId) : hoveredNodeRef.current;
      const hasFocus = focusIdx >= 0;

      // Precompute positions
      const pts = nodes.map((n) => getPos(n, elapsed));
      for (let i = 3; i <= 7; i++) {
        const sid = nodes[i].serviceId;
        if (sid) {
          labelPositionsRef.current[sid] = {
            x: (pts[i].x / width) * 100,
            y: (pts[i].y / height) * 100,
          };
        }
      }

      // Render pass
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // 1. Subtle dot matrix grid (Evervault ambient texture)
      ctx.fillStyle = "rgba(148, 163, 184, 0.14)";
      const gap = 22;
      for (let gx = gap; gx < width; gx += gap) {
        for (let gy = gap; gy < height; gy += gap) {
          ctx.fillRect(gx, gy, 1.1, 1.1);
        }
      }

      // 2. Soft cursor spotlight aura inside panel
      if (pointerRef.current.inside) {
        const aura = ctx.createRadialGradient(
          pointerRef.current.x,
          pointerRef.current.y,
          0,
          pointerRef.current.x,
          pointerRef.current.y,
          170,
        );
        aura.addColorStop(0, "rgba(56, 189, 248, 0.13)");
        aura.addColorStop(0.55, "rgba(20, 72, 255, 0.05)");
        aura.addColorStop(1, "rgba(20, 72, 255, 0)");
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, width, height);
      }

      // 3. Draw constellation edges
      for (const edge of edges) {
        const a = pts[edge.from];
        const b = pts[edge.to];
        const connectedToFocus =
          !hasFocus || edge.from === focusIdx || edge.to === focusIdx;
        const baseAlpha = connectedToFocus ? (hasFocus ? 0.52 : 0.34) : 0.12;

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
          ctx.lineWidth = 1.1 + edge.highlight * 1.5;
          ctx.shadowColor = edge.highlightColor;
          ctx.shadowBlur = 10 * edge.highlight;
        } else {
          const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
          grad.addColorStop(0, nodes[edge.from].color);
          grad.addColorStop(1, nodes[edge.to].color);
          ctx.strokeStyle = grad;
          ctx.globalAlpha = baseAlpha;
          ctx.lineWidth = connectedToFocus && hasFocus ? 1.45 : 1.05;
        }
        ctx.stroke();
        ctx.restore();
      }

      // 4. Draw white / luminous traveling pulses along edges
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
        ctx.lineWidth = pulse.bright ? 2.6 : 1.7;
        ctx.lineCap = "round";
        ctx.shadowColor = pulse.color;
        ctx.shadowBlur = pulse.bright ? 12 : 6;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(hx, hy);
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(hx, hy, pulse.bright ? 2.8 : 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 5. Draw expanding white shockwave ripples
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

      // 6. Draw nodes with glowing radial halos
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (n.isCore) continue;
        const p = pts[i];
        const isFocused = !hasFocus || i === focusIdx || adj[focusIdx].has(i);
        const alpha = isFocused ? 1 : 0.28;
        const glowR = n.r * (n.serviceId ? 3.4 : 2.5) + n.flash * 16;

        ctx.save();
        ctx.globalAlpha = alpha;

        // Outer halo
        const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowR);
        halo.addColorStop(0, n.flash > 0.2 ? "rgba(255,255,255,0.85)" : `${n.color}88`);
        halo.addColorStop(0.45, `${n.color}33`);
        halo.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2);
        ctx.fill();

        // Crisp ring for service hubs
        if (n.serviceId) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, n.r + 4.5, 0, Math.PI * 2);
          ctx.strokeStyle = i === focusIdx ? "#ffffff" : `${n.color}aa`;
          ctx.lineWidth = i === focusIdx ? 1.8 : 1.1;
          ctx.stroke();
        }

        // Core dot
        ctx.beginPath();
        ctx.arc(p.x, p.y, n.r + n.flash * 2, 0, Math.PI * 2);
        ctx.fillStyle = n.flash > 0.35 ? "#ffffff" : n.color;
        ctx.fill();

        // Inner bright white specular center
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1.5, n.r * 0.45), 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,0.9)";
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

    const onPageHide = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    window.addEventListener("pagehide", onPageHide);

    if (prefersReduced) {
      drawFrame(performance.now());
    } else {
      rafId = requestAnimationFrame(loop);
    }

    return () => {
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
    ? SERVICES.find((s) => s.id === activeService) ?? null
    : null;

  const hubMeta: Array<{ id: ServiceId; label: string; left: string; top: string; dot: string }> = [
    { id: "ai", label: "AI Automations", left: "50%", top: "14%", dot: "#38bdf8" },
    { id: "web", label: "Web Design", left: "78%", top: "24%", dot: "#60a5fa" },
    { id: "kb", label: "Knowledge Base", left: "58%", top: "42%", dot: "#3b82f6" },
    { id: "cs", label: "CS Operations", left: "53%", top: "65%", dot: "#22d3ee" },
    { id: "seo", label: "SEO", left: "83%", top: "59%", dot: "#f97316" },
  ];

  return (
    <div
      ref={wrapRef}
      className="relative h-full w-full overflow-hidden rounded-3xl border border-white/12 bg-[#060b1a] shadow-[0_28px_80px_-24px_rgba(7,12,26,0.55)] select-none"
      style={{ touchAction: "pan-y" }}
      aria-label="Interactive Pixelflow neural constellation"
    >
      {/* Ambient Evervault deep glow backdrop */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 60% at 22% 50%, rgba(20,72,255,0.22), transparent 70%), radial-gradient(ellipse 50% 50% at 78% 72%, rgba(249,115,22,0.12), transparent 70%)",
        }}
        aria-hidden="true"
      />

      {/* Interactive 60fps Canvas layer */}
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />

      {/* Glassmorphic clickable P + flow Core Hub (left side of panel) */}
      <button
        type="button"
        onClick={handleIgniteP}
        title="Click P flow to pulse the entire network"
        aria-label="Pixelflow P flow core — click to pulse all connections"
        className="group absolute left-[4%] top-1/2 z-20 -translate-y-1/2 cursor-pointer rounded-2xl p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 sm:left-[6.5%] sm:p-2"
      >
        <svg
          viewBox="0 0 120 156"
          fill="none"
          className={`h-[8.5rem] w-auto transition-transform duration-300 group-hover:scale-[1.04] sm:h-[13.25rem] lg:h-[15.75rem] ${
            pIgniting ? "scale-[1.05]" : ""
          }`}
        >
          <defs>
            <linearGradient id="pf-glass-stroke" x1="18" y1="10" x2="106" y2="148" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#c8f7ff" />
              <stop offset="45%" stopColor="#4de1ff" />
              <stop offset="100%" stopColor="#0ea5ff" />
            </linearGradient>
            <linearGradient id="pf-glass-fill" x1="20" y1="12" x2="104" y2="112" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0ea5ff" stopOpacity="0.82" />
              <stop offset="50%" stopColor="#0066db" stopOpacity="0.74" />
              <stop offset="100%" stopColor="#022e73" stopOpacity="0.85" />
            </linearGradient>
            <linearGradient id="pf-flow-fill" x1="20" y1="118" x2="100" y2="148" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38d9ff" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#0077e6" stopOpacity="0.58" />
            </linearGradient>
            <filter id="pf-halo" x="-45%" y="-45%" width="190%" height="190%">
              <feGaussianBlur stdDeviation="8" result="blur" />
            </filter>
            <filter id="pf-glow" x="-35%" y="-35%" width="170%" height="170%">
              <feGaussianBlur stdDeviation="3.4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="pf-flow-glow" x="-45%" y="-45%" width="190%" height="190%">
              <feGaussianBlur stdDeviation="2.6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Soft ambient neon cyan outer halo */}
          <path
            d="M 27 14 H 67 C 90 14 104 28 104 51 C 104 74 90 88 67 88 H 49 V 104 C 49 107.5 46.5 110 43 110 H 27 C 23.5 110 21 107.5 21 104 V 20 C 21 16.5 23.5 14 27 14 Z M 47 34 V 68 H 66 C 77 68 83 61.5 83 51 C 83 40.5 77 34 66 34 H 47 Z"
            fillRule="evenodd"
            stroke="#00b8ff"
            strokeOpacity="0.72"
            strokeWidth="8"
            strokeLinejoin="round"
            filter="url(#pf-halo)"
          />

          {/* Sculpted glowing cyan-blue P body */}
          <path
            d="M 27 14 H 67 C 90 14 104 28 104 51 C 104 74 90 88 67 88 H 49 V 104 C 49 107.5 46.5 110 43 110 H 27 C 23.5 110 21 107.5 21 104 V 20 C 21 16.5 23.5 14 27 14 Z M 47 34 V 68 H 66 C 77 68 83 61.5 83 51 C 83 40.5 77 34 66 34 H 47 Z"
            fillRule="evenodd"
            fill="url(#pf-glass-fill)"
            stroke="url(#pf-glass-stroke)"
            strokeWidth="3.6"
            strokeLinejoin="round"
            filter="url(#pf-glow)"
          />

          {/* Signature internal curved flow channel inside the P stem */}
          <path
            d="M 21 97 C 27 94 31 87 35 80 C 39 73 43 69 47 68"
            stroke="#c8f7ff"
            strokeWidth="3"
            strokeLinecap="round"
            filter="url(#pf-flow-glow)"
          />
          <path
            d="M 48 69 C 42 74 39 81 39 91 C 39 99 41 105 44 110"
            stroke="#67e8f9"
            strokeWidth="2.4"
            strokeLinecap="round"
            filter="url(#pf-flow-glow)"
          />

          {/* Animated white energy trace sweeping around P & flow channel on click */}
          <path
            d="M 27 14 H 67 C 90 14 104 28 104 51 C 104 74 90 88 67 88 H 49 V 104 C 49 107.5 46.5 110 43 110 H 27 C 23.5 110 21 107.5 21 104 V 20 C 21 16.5 23.5 14 27 14 Z"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3.2"
            strokeLinecap="round"
            className={pIgniting ? "pf-p-ignite" : "opacity-0"}
          />

          {/* Glowing outlined rounded geometric 'flow' wordmark beneath P */}
          <text
            x="61"
            y="144"
            textAnchor="middle"
            fontFamily="Comfortaa, Outfit, ui-sans-serif, sans-serif"
            fontWeight="700"
            fontSize="33"
            letterSpacing="1.2"
            fill="url(#pf-flow-fill)"
            stroke={pIgniting ? "#ffffff" : "url(#pf-glass-stroke)"}
            strokeWidth="2.4"
            strokeLinejoin="round"
            filter="url(#pf-flow-glow)"
            className="transition-all duration-300"
            style={{ paintOrder: "stroke fill" }}
          >
            flow
          </text>
        </svg>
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
            className={`absolute z-20 -translate-x-1/2 translate-y-3 cursor-pointer whitespace-nowrap rounded-full border px-2 py-0.5 text-[10.5px] font-medium backdrop-blur-md transition-all duration-200 sm:translate-y-3.5 sm:px-3 sm:py-1 sm:text-xs ${
              isActive
                ? "scale-105 border-white/80 bg-white/15 text-white shadow-[0_0_24px_rgba(255,255,255,0.35)]"
                : dimmed
                  ? "border-white/10 bg-[#0b1226]/70 text-slate-400 opacity-55 hover:opacity-100 hover:border-white/30 hover:text-white"
                  : "border-white/18 bg-[#0b1226]/85 text-slate-100 hover:scale-105 hover:border-white/50 hover:bg-[#101a36] hover:text-white"
            }`}
          >
            <span
              className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle"
              style={{ backgroundColor: isActive ? "#ffffff" : h.dot }}
            />
            {h.label}
          </button>
        );
      })}

      {/* Bottom interactive hint OR selected-service quick action bar */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 flex items-center justify-center sm:inset-x-4 sm:bottom-4">
        {selectedServiceObj ? (
          <div className="pointer-events-auto flex w-full max-w-md flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/15 bg-[#0a1126]/90 px-3.5 py-2.5 text-xs text-slate-200 backdrop-blur-xl shadow-lg">
            <div className="min-w-0 flex-1">
              <span className="font-semibold text-white">{selectedServiceObj.title}:</span>{" "}
              <span className="text-slate-300">{selectedServiceObj.pitch}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleIgniteP}
                aria-label="Reset view"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/15 text-slate-300 transition hover:border-white/40 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <Link
                to={selectedServiceObj.path}
                className="inline-flex items-center gap-1 rounded-full bg-cobalt px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-blue-500"
              >
                Explore <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        ) : (
          <p className="font-mono text-[10px] tracking-[0.14em] text-slate-400/90 uppercase">
            Click P or any node · Interactive flow
          </p>
        )}
      </div>
    </div>
  );
}
