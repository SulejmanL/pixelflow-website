import { useEffect, useRef } from "react";
import * as THREE from "three";

interface StreamParticle {
  lane: number;
  offset: number;
  speed: number;
  radialAngle: number;
  radialRadius: number;
  baseScale: number;
  rotSpeed: [number, number, number];
  phase: number;
}

/** Smooth deterministic hash in [0, 1) so particle layout has zero render randomness. */
function hash(index: number, salt: number): number {
  const x = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/** Builds a sculpted capital P ExtrudeGeometry with cobalt-to-sky vertex gradient. */
function createCapitalPGeometry(): THREE.ExtrudeGeometry {
  const outer = new THREE.Shape();
  // Counter-clockwise outer contour centered around the vertical spine + semicircular bowl
  outer.moveTo(-0.48, -0.44);
  outer.quadraticCurveTo(-0.48, -0.58, -0.34, -0.58);
  outer.lineTo(-0.14, -0.58);
  outer.quadraticCurveTo(0.0, -0.58, 0.0, -0.44);
  outer.lineTo(0.0, -0.4);
  outer.lineTo(0.22, -0.4);
  outer.absarc(0.22, 0.42, 0.82, -Math.PI / 2, Math.PI / 2, false);
  outer.lineTo(-0.32, 1.24);
  outer.quadraticCurveTo(-0.48, 1.24, -0.48, 1.08);
  outer.closePath();

  const counter = new THREE.Path();
  // Clockwise inner D-shaped cutout
  counter.moveTo(0.0, 0.78);
  counter.lineTo(0.22, 0.78);
  counter.absarc(0.22, 0.42, 0.36, Math.PI / 2, -Math.PI / 2, true);
  counter.lineTo(0.0, 0.06);
  counter.closePath();
  outer.holes.push(counter);

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: 0.44,
    bevelEnabled: true,
    bevelThickness: 0.085,
    bevelSize: 0.065,
    bevelSegments: 8,
    curveSegments: 48,
  });

  // Center extrusion depth on z = 0
  geo.translate(0, 0, -0.22);
  geo.computeBoundingBox();

  const box = geo.boundingBox!;
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const deepCobalt = new THREE.Color(0x0a2bd1);
  const electricBlue = new THREE.Color(0x1448ff);
  const skyBlue = new THREE.Color(0x6ca0ff);
  const temp = new THREE.Color();

  const spanX = Math.max(box.max.x - box.min.x, 0.001);
  const spanY = Math.max(box.max.y - box.min.y, 0.001);

  for (let i = 0; i < pos.count; i++) {
    const nx = (pos.getX(i) - box.min.x) / spanX;
    const ny = (pos.getY(i) - box.min.y) / spanY;
    const t = THREE.MathUtils.clamp(nx * 0.62 + ny * 0.38, 0, 1);

    if (t < 0.5) {
      temp.lerpColors(deepCobalt, electricBlue, t * 2);
    } else {
      temp.lerpColors(electricBlue, skyBlue, (t - 0.5) * 2);
    }

    colors[i * 3] = temp.r;
    colors[i * 3 + 1] = temp.g;
    colors[i * 3 + 2] = temp.b;
  }

  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/** Builds a chamfered square pixel cube matching the stem thickness. */
function createBeveledCubeGeometry(size: number, bevel: number): THREE.ExtrudeGeometry {
  const half = size / 2;
  const r = Math.min(bevel * 1.4, half * 0.35);
  const shape = new THREE.Shape();
  shape.moveTo(-half + r, -half);
  shape.lineTo(half - r, -half);
  shape.quadraticCurveTo(half, -half, half, -half + r);
  shape.lineTo(half, half - r);
  shape.quadraticCurveTo(half, half, half - r, half);
  shape.lineTo(-half + r, half);
  shape.quadraticCurveTo(-half, half, -half, half - r);
  shape.lineTo(-half, -half + r);
  shape.quadraticCurveTo(-half, -half, -half + r, -half);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: size - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 8,
  });
  geo.center();
  return geo;
}

/** Creates a procedural warm radial glow sprite texture for behind the orange cube. */
function createOrangeGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 14, 128, 128, 124);
    grad.addColorStop(0, "rgba(249, 115, 22, 0.52)");
    grad.addColorStop(0.38, "rgba(234, 88, 12, 0.22)");
    grad.addColorStop(0.72, "rgba(234, 88, 12, 0.05)");
    grad.addColorStop(1, "rgba(249, 115, 22, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Creates a crisp offscreen texture for the subtle "flow" wordmark beneath the cubes. */
function createFlowLabelTexture(maxAnisotropy: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");

  const redraw = () => {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = "600 184px Outfit, 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillStyle = "#0b1020";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const ctxWithSpacing = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
    if ("letterSpacing" in ctxWithSpacing) {
      ctxWithSpacing.letterSpacing = "-4px";
    }
    ctx.fillText("flow", 512, 162);
  };

  redraw();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  tex.needsUpdate = true;
  return { tex, redraw };
}

export default function RibbonScene({ onReady }: { onReady?: () => void }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;

    const isMobile = window.innerWidth < 768;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;

    const width = Math.max(host.clientWidth, 1);
    const height = Math.max(host.clientHeight, 1);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);

    // 3-point studio lighting balanced so cobalt sparkles and orange stays saturated orange
    const ambient = new THREE.AmbientLight(0xffffff, 0.88);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.05);
    keyLight.position.set(4.5, 5.8, 6.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.35);
    rimLight.position.set(-5.2, 2.4, -3.5);
    scene.add(rimLight);

    const bowlFill = new THREE.PointLight(0x3b82f6, 1.6, 8);
    bowlFill.position.set(-0.2, 0.8, 2.2);
    scene.add(bowlFill);

    const warmRim = new THREE.PointLight(0xf97316, 0.65, 4);
    warmRim.position.set(-1.6, -1.1, 1.4);
    scene.add(warmRim);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Left hero sculpture: Beveled Capital P + true-#f97316 orange cube foot
    const emblemGroup = new THREE.Group();
    emblemGroup.position.set(-1.15, -0.04, 0.08);
    rootGroup.add(emblemGroup);

    const pGeo = createCapitalPGeometry();
    const pMat = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: 0.18,
      metalness: 0.06,
      clearcoat: 0.9,
      clearcoatRoughness: 0.09,
    });
    const pMesh = new THREE.Mesh(pGeo, pMat);
    emblemGroup.add(pMesh);

    const orangeGeo = createBeveledCubeGeometry(0.41, 0.038);
    const orangeMat = new THREE.MeshPhysicalMaterial({
      color: 0xea580c,
      emissive: 0xc2410c,
      emissiveIntensity: 0.28,
      roughness: 0.22,
      metalness: 0.04,
      clearcoat: 0.88,
      clearcoatRoughness: 0.08,
    });
    const orangeCube = new THREE.Mesh(orangeGeo, orangeMat);
    orangeCube.position.set(-0.24, -0.92, 0);
    emblemGroup.add(orangeCube);

    // Soft glow plane strictly BEHIND the cube so ACES + additive blend never washes the front face yellow
    const glowTex = createOrangeGlowTexture();
    const glowGeo = new THREE.PlaneGeometry(1.1, 1.1);
    const glowMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    });
    const glowPlane = new THREE.Mesh(glowGeo, glowMat);
    glowPlane.position.set(-0.24, -0.92, -0.34);
    emblemGroup.add(glowPlane);

    // Subtle semi-transparent black "flow" label underneath the floating pixel cubes
    const { tex: flowTex, redraw: redrawFlow } = createFlowLabelTexture(
      renderer.capabilities.getMaxAnisotropy(),
    );
    document.fonts?.ready.then(() => {
      if (disposed) return;
      redrawFlow();
      flowTex.needsUpdate = true;
    });
    const flowGeo = new THREE.PlaneGeometry(1.65, 0.5156);
    const flowMat = new THREE.MeshBasicMaterial({
      map: flowTex,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      toneMapped: false,
    });
    const flowPlane = new THREE.Mesh(flowGeo, flowMat);
    flowPlane.position.set(1.22, -0.88, -0.04);
    rootGroup.add(flowPlane);

    // 3 Silky translucent S-wave ribbon curves peeling rightward off the P bowl
    const streamCurves = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.32, 0.78, 0.08),
        new THREE.Vector3(0.32, 0.92, 0.24),
        new THREE.Vector3(1.08, 0.38, -0.06),
        new THREE.Vector3(1.88, 0.64, -0.26),
        new THREE.Vector3(2.68, 0.28, -0.14),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.28, 0.36, 0.02),
        new THREE.Vector3(0.4, 0.14, -0.16),
        new THREE.Vector3(1.16, 0.56, 0.2),
        new THREE.Vector3(1.94, 0.04, 0.1),
        new THREE.Vector3(2.74, 0.16, -0.2),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.36, -0.12, -0.04),
        new THREE.Vector3(0.3, -0.38, 0.16),
        new THREE.Vector3(1.1, -0.04, 0.26),
        new THREE.Vector3(1.9, -0.44, -0.08),
        new THREE.Vector3(2.66, -0.18, 0.14),
      ]),
    ];

    const ribbonGeos: THREE.TubeGeometry[] = [];
    const ribbonMats: THREE.MeshPhysicalMaterial[] = [];
    const ribbonConfigs = [
      { radius: 0.055, color: 0x3b82f6, emissive: 0x1448ff, opacity: 0.34 },
      { radius: 0.072, color: 0x1448ff, emissive: 0x0a2bd1, opacity: 0.3 },
      { radius: 0.044, color: 0x6ca0ff, emissive: 0x2563eb, opacity: 0.26 },
    ];

    streamCurves.forEach((curve, idx) => {
      const cfg = ribbonConfigs[idx];
      const tubeGeo = new THREE.TubeGeometry(curve, 96, cfg.radius, 14, false);
      const tubeMat = new THREE.MeshPhysicalMaterial({
        color: cfg.color,
        emissive: cfg.emissive,
        emissiveIntensity: 0.18,
        roughness: 0.16,
        metalness: 0.04,
        transmission: 0.45,
        transparent: true,
        opacity: cfg.opacity,
        depthWrite: false,
      });
      ribbonGeos.push(tubeGeo);
      ribbonMats.push(tubeMat);
      rootGroup.add(new THREE.Mesh(tubeGeo, tubeMat));
    });

    // High-density dual InstancedMesh pixel river (blue/cyan + matching true orange)
    const blueCount = isMobile ? 84 : 132;
    const orangeCount = isMobile ? 22 : 36;

    const unitCubeGeo = createBeveledCubeGeometry(1, 0.14);
    const bluePixelMat = new THREE.MeshPhysicalMaterial({
      roughness: 0.2,
      metalness: 0.06,
      clearcoat: 0.85,
      clearcoatRoughness: 0.1,
    });

    const blueMesh = new THREE.InstancedMesh(unitCubeGeo, bluePixelMat, blueCount);
    const orangeStreamMesh = new THREE.InstancedMesh(unitCubeGeo, orangeMat, orangeCount);
    blueMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    orangeStreamMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    rootGroup.add(blueMesh);
    rootGroup.add(orangeStreamMesh);

    const bluePalette = [
      new THREE.Color(0x0a2bd1),
      new THREE.Color(0x1448ff),
      new THREE.Color(0x2563eb),
      new THREE.Color(0x60a5fa),
      new THREE.Color(0x38bdf8),
    ];

    const buildParticles = (count: number, saltOffset: number): StreamParticle[] =>
      Array.from({ length: count }, (_, i) => {
        const s = i + saltOffset;
        // Cluster slightly denser toward the left bowl exit (power curve)
        const rawOffset = hash(s, 1);
        const biasedOffset = Math.pow(rawOffset, 1.25) * 0.96;
        return {
          lane: i % streamCurves.length,
          offset: biasedOffset,
          speed: 0.065 + hash(s, 2) * 0.055,
          radialAngle: hash(s, 3) * Math.PI * 2,
          radialRadius: 0.04 + hash(s, 4) * 0.2,
          baseScale: 0.044 + hash(s, 5) * 0.078,
          rotSpeed: [
            (hash(s, 6) - 0.5) * 1.4,
            (hash(s, 7) - 0.5) * 1.6,
            (hash(s, 8) - 0.5) * 1.2,
          ],
          phase: hash(s, 9) * Math.PI * 2,
        };
      });

    const blueParticles = buildParticles(blueCount, 10);
    const orangeParticles = buildParticles(orangeCount, 400);

    for (let i = 0; i < blueCount; i++) {
      const col = bluePalette[Math.floor(hash(i, 12) * bluePalette.length)];
      blueMesh.setColorAt(i, col);
    }
    if (blueMesh.instanceColor) blueMesh.instanceColor.needsUpdate = true;

    // Aspect-aware frustum framing so the full P, orange foot, and pixel stream stay inside any viewport
    const updateFraming = (w: number, h: number) => {
      const aspect = Math.max(w / Math.max(h, 1), 0.55);
      camera.aspect = aspect;
      const fov = 34;
      camera.fov = fov;
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(fov / 2));

      // Sculpture spans roughly x in [-1.85, +2.75] (center +0.42, half-width ~2.55) and y in [-1.35, +1.35]
      const zForWidth = 2.6 / (tanHalfFov * aspect);
      const zForHeight = 1.68 / tanHalfFov;
      const camZ = Math.max(zForWidth, zForHeight);

      camera.position.set(0.42, 0.04, camZ);
      camera.lookAt(0.42, 0.04, 0);
      rootGroup.position.set(0, 0, 0);
      rootGroup.scale.setScalar(1);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    updateFraming(width, height);

    // Subtle pointer hover tilt & desktop drag orbit (touch leaves native page scroll alone)
    let targetRotX = 0.08;
    let targetRotY = -0.18;
    let pointerX = 0;
    let pointerY = 0;
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = host.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      }
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      targetRotY = THREE.MathUtils.clamp(targetRotY + dx * 0.0055, -0.65, 0.45);
      targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.0045, -0.35, 0.45);
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 1);
      const h = Math.max(entry.contentRect.height, 1);
      updateFraming(w, h);
    });
    ro.observe(host);

    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    io.observe(host);

    const dummy = new THREE.Object3D();
    const pt = new THREE.Vector3();
    const tangent = new THREE.Vector3();
    const upVec = new THREE.Vector3(0, 1, 0);
    const orthoA = new THREE.Vector3();
    const orthoB = new THREE.Vector3();
    const startTime = performance.now();
    let rafId = 0;
    let signaledReady = false;

    const updateParticles = (
      mesh: THREE.InstancedMesh,
      list: StreamParticle[],
      elapsed: number,
    ) => {
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        const curve = streamCurves[p.lane];
        const rawU = (p.offset + elapsed * p.speed) % 1;
        const u = THREE.MathUtils.clamp(rawU < 0 ? rawU + 1 : rawU, 0, 0.9999);
        curve.getPointAt(u, pt);
        curve.getTangentAt(u, tangent);

        orthoA.crossVectors(tangent, upVec);
        if (orthoA.lengthSq() < 0.001) orthoA.set(0, 0, 1);
        orthoA.normalize();
        orthoB.crossVectors(tangent, orthoA).normalize();

        const swirl = p.radialAngle + elapsed * 0.65 + u * 3.2;
        const spread = p.radialRadius * (0.55 + u * 0.85);
        pt.addScaledVector(orthoA, Math.cos(swirl) * spread);
        pt.addScaledVector(orthoB, Math.sin(swirl) * spread);

        // Smooth envelope: grow quickly out of the P bowl and taper cleanly at stream tail
        const fadeIn = THREE.MathUtils.smoothstep(u, 0, 0.08);
        const fadeOut = 1 - THREE.MathUtils.smoothstep(u, 0.78, 1);
        const scale = p.baseScale * (0.35 + 0.65 * fadeIn * fadeOut);

        dummy.position.copy(pt);
        dummy.rotation.set(
          p.phase + elapsed * p.rotSpeed[0],
          p.phase * 1.3 + elapsed * p.rotSpeed[1],
          elapsed * p.rotSpeed[2],
        );
        dummy.scale.setScalar(Math.max(scale, 0.001));
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    };

    const renderFrame = (now: number) => {
      const elapsed = prefersReducedMotion ? 1.8 : Math.max(0, (now - startTime) * 0.001);

      if (!isDragging) {
        const hoverY = -0.18 + pointerX * 0.14 + Math.sin(elapsed * 0.55) * 0.04;
        const hoverX = 0.08 - pointerY * 0.09 + Math.cos(elapsed * 0.42) * 0.025;
        targetRotY += (hoverY - targetRotY) * 0.045;
        targetRotX += (hoverX - targetRotX) * 0.045;
      }

      rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.08;
      rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.08;

      // Subtle living levitation on emblem and orange foot
      emblemGroup.position.y = -0.04 + Math.sin(elapsed * 1.1) * 0.04;
      orangeCube.position.y = -0.92 + Math.sin(elapsed * 1.55 + 0.8) * 0.028;
      orangeCube.rotation.y = Math.sin(elapsed * 0.9) * 0.12;
      orangeCube.rotation.x = Math.cos(elapsed * 0.75) * 0.06;
      glowPlane.position.y = orangeCube.position.y;
      flowPlane.position.y = -0.88 + Math.sin(elapsed * 1.1 + 0.5) * 0.022;

      updateParticles(blueMesh, blueParticles, elapsed);
      updateParticles(orangeStreamMesh, orangeParticles, elapsed);

      renderer.render(scene, camera);

      if (!signaledReady) {
        signaledReady = true;
        onReady?.();
      }
    };

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      if (!inView && signaledReady) return;
      renderFrame(now);
    };

    if (prefersReducedMotion) {
      renderFrame(performance.now());
    } else {
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      domEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);

      pGeo.dispose();
      pMat.dispose();
      orangeGeo.dispose();
      orangeMat.dispose();
      glowGeo.dispose();
      glowMat.dispose();
      glowTex.dispose();
      flowGeo.dispose();
      flowMat.dispose();
      flowTex.dispose();
      unitCubeGeo.dispose();
      bluePixelMat.dispose();
      ribbonGeos.forEach((g) => g.dispose());
      ribbonMats.forEach((m) => m.dispose());
      renderer.dispose();
      if (domEl.parentNode === host) {
        host.removeChild(domEl);
      }
    };
  }, [onReady]);

  return (
    <div
      ref={hostRef}
      className="h-full w-full cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D Pixelflow sculpture and particle stream"
    />
  );
}
