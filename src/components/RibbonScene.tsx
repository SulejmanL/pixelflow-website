import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * Interactive "P-Wave + Flow" hero scene:
 * - Left focal sculpture: 3D glossy cobalt "p" stem + flowing tube bowl + levitating glowing orange pixel cube.
 * - Right side: 5 live undulating 3D wave streams flowing out from the emblem, paired with 26 gliding 3D pixel nodes.
 * Interaction: hover parallax & wave/node deflection, click pulse burst, and spring-back drag tilt.
 */

type StreamSpec = {
  color: number;
  emissive: number;
  emissiveIntensity: number;
  radius: number;
  xStart: number;
  xEnd: number;
  y0: number;
  yEnd: number;
  z0: number;
  amp: number;
  freq: number;
  speed: number;
  phase: number;
};

const STREAM_SPECS: StreamSpec[] = [
  {
    color: 0x1448ff,
    emissive: 0x0a2bd1,
    emissiveIntensity: 0.18,
    radius: 0.064,
    xStart: -0.25,
    xEnd: 4.05,
    y0: 0.46,
    yEnd: 0.46,
    z0: 0.12,
    amp: 0.34,
    freq: 1.55,
    speed: 1.25,
    phase: 0.0,
  },
  {
    color: 0x6f9dff,
    emissive: 0x2563eb,
    emissiveIntensity: 0.14,
    radius: 0.042,
    xStart: -0.25,
    xEnd: 4.05,
    y0: 0.82,
    yEnd: 0.82,
    z0: -0.06,
    amp: 0.28,
    freq: 1.35,
    speed: 1.05,
    phase: 1.2,
  },
  {
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.22,
    radius: 0.036,
    xStart: -0.25,
    xEnd: 4.05,
    y0: 0.14,
    yEnd: 0.14,
    z0: 0.22,
    amp: 0.26,
    freq: 1.75,
    speed: 1.4,
    phase: 2.3,
  },
  {
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 0.55,
    radius: 0.028,
    xStart: -0.82,
    xEnd: 4.05,
    y0: -0.76,
    yEnd: -0.22,
    z0: 0.16,
    amp: 0.22,
    freq: 1.65,
    speed: 1.35,
    phase: 3.6,
  },
  {
    color: 0x0b2cc2,
    emissive: 0x0a2bd1,
    emissiveIntensity: 0.12,
    radius: 0.048,
    xStart: -0.25,
    xEnd: 4.05,
    y0: -0.26,
    yEnd: -0.26,
    z0: -0.08,
    amp: 0.30,
    freq: 1.45,
    speed: 1.15,
    phase: 4.7,
  },
];

const SEGMENTS = 72;
const RADIAL = 14;

const smoothstep = (a: number, b: number, x: number) => {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function evalStreamPoint(
  spec: StreamSpec,
  u: number,
  t: number,
  pulse: number,
  hoverX: number,
  hoverY: number,
  hoverActive: boolean,
  out: THREE.Vector3,
) {
  const x = THREE.MathUtils.lerp(spec.xStart, spec.xEnd, u);
  const baseY = THREE.MathUtils.lerp(spec.y0, spec.yEnd, smoothstep(0, 0.55, u));
  const env = smoothstep(0, 0.16, u);
  const wPhase = u * Math.PI * 2 * spec.freq - t * spec.speed + spec.phase;
  const amp = spec.amp * (1 + pulse * 0.28) * env;
  let y = baseY + Math.sin(wPhase) * amp;
  const z = spec.z0 + Math.cos(wPhase * 0.85) * (amp * 0.42);

  if (hoverActive) {
    const dx = x - hoverX;
    const dy = y - hoverY;
    const dist2 = dx * dx + dy * dy;
    if (dist2 < 1.3) {
      const push = (1 - dist2 / 1.3) * 0.22;
      y += dy >= 0 ? push : -push;
    }
  }

  out.set(x, y, z);
}

function createDynamicTubeGeometry(): THREE.BufferGeometry {
  const ringStride = RADIAL + 1;
  const vertCount = (SEGMENTS + 1) * ringStride;
  const positions = new Float32Array(vertCount * 3);
  const normals = new Float32Array(vertCount * 3);
  const indices: number[] = [];

  for (let i = 0; i < SEGMENTS; i++) {
    for (let j = 0; j < RADIAL; j++) {
      const a = i * ringStride + j;
      const b = (i + 1) * ringStride + j;
      const c = (i + 1) * ringStride + (j + 1);
      const d = i * ringStride + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  geo.setIndex(indices);
  return geo;
}

type Props = { onReady?: () => void };

export default function RibbonScene({ onReady }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isSmall = window.innerWidth < 700;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmall ? 1.5 : 1.75));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment();
    const envTexture = pmrem.fromScene(envScene, 0.04).texture;
    scene.environment = envTexture;
    scene.environmentIntensity = 0.72;

    const key = new THREE.DirectionalLight(0xffffff, 1.35);
    key.position.set(2.5, 4.5, 5.5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x7aa2ff, 1.2);
    rim.position.set(-4.5, -2.0, 3.5);
    scene.add(rim);

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);

    const group = new THREE.Group();
    group.position.set(-0.35, -0.02, 0);
    scene.add(group);

    // ---------- 3D P-Wave Emblem ----------
    const pGroup = new THREE.Group();
    group.add(pGroup);

    const pMat = new THREE.MeshPhysicalMaterial({
      color: 0x1448ff,
      emissive: 0x0a2bd1,
      emissiveIntensity: 0.12,
      roughness: 0.14,
      metalness: 0.06,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
    });

    const stemGeo = new THREE.CapsuleGeometry(0.19, 1.14, 16, 32);
    const stemMesh = new THREE.Mesh(stemGeo, pMat);
    stemMesh.position.set(-1.12, 0.43, 0.08);
    pGroup.add(stemMesh);

    const bowlCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-1.12, 1.0, 0.08),
        new THREE.Vector3(-0.42, 1.02, 0.13),
        new THREE.Vector3(0.12, 0.82, 0.18),
        new THREE.Vector3(0.3, 0.46, 0.2),
        new THREE.Vector3(0.1, 0.1, 0.16),
        new THREE.Vector3(-0.4, -0.06, 0.11),
        new THREE.Vector3(-0.74, -0.04, 0.08),
      ],
      false,
      "centripetal",
      0.5,
    );
    const bowlGeo = new THREE.TubeGeometry(bowlCurve, 96, 0.185, 32, false);
    const bowlMesh = new THREE.Mesh(bowlGeo, pMat);
    pGroup.add(bowlMesh);

    const capGeo = new THREE.SphereGeometry(0.185, 24, 24);
    const capMesh = new THREE.Mesh(capGeo, pMat);
    capMesh.position.set(-0.74, -0.04, 0.08);
    pGroup.add(capMesh);

    const highlightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.42, 1.02, 0.295),
      new THREE.Vector3(0.12, 0.82, 0.345),
      new THREE.Vector3(0.3, 0.46, 0.365),
    ]);
    const highlightGeo = new THREE.TubeGeometry(highlightCurve, 48, 0.032, 12, false);
    const highlightMat = new THREE.MeshBasicMaterial({
      color: 0xa5c4ff,
      transparent: true,
      opacity: 0.65,
    });
    const highlightMesh = new THREE.Mesh(highlightGeo, highlightMat);
    pGroup.add(highlightMesh);

    const orangeCubeGeo = new THREE.BoxGeometry(0.37, 0.37, 0.37);
    const orangeCubeMat = new THREE.MeshStandardMaterial({
      color: 0xff7a1a,
      emissive: 0xf97316,
      emissiveIntensity: 0.8,
      roughness: 0.2,
    });
    const orangeCube = new THREE.Mesh(orangeCubeGeo, orangeCubeMat);
    orangeCube.position.set(-1.12, -0.82, 0.1);
    pGroup.add(orangeCube);

    const orangeHaloGeo = new THREE.BoxGeometry(0.62, 0.62, 0.62);
    const orangeHaloMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const orangeHalo = new THREE.Mesh(orangeHaloGeo, orangeHaloMat);
    orangeHalo.position.copy(orangeCube.position);
    pGroup.add(orangeHalo);

    // ---------- 5 Dynamic Undulating Flow Wave Streams ----------
    const streamObjects = STREAM_SPECS.map((spec) => {
      const geo = createDynamicTubeGeometry();
      const mat = new THREE.MeshPhysicalMaterial({
        color: spec.color,
        emissive: spec.emissive,
        emissiveIntensity: spec.emissiveIntensity,
        roughness: 0.18,
        metalness: 0.06,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      group.add(mesh);
      return { spec, geo, mat, mesh };
    });

    // ---------- 26 Gliding 3D Pixel Nodes Along the Flow ----------
    const NODE_COUNT = 26;
    const nodeGeo = new THREE.BoxGeometry(1, 1, 1);
    const nodeMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.16,
      metalness: 0.08,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    });
    const nodesMesh = new THREE.InstancedMesh(nodeGeo, nodeMat, NODE_COUNT);
    nodesMesh.frustumCulled = false;
    nodesMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    group.add(nodesMesh);

    type FlowNode = {
      streamIdx: number;
      u0: number;
      speed: number;
      size: number;
      ySpread: number;
      zSpread: number;
      spinSpeed: number;
      off: THREE.Vector3;
    };

    const nodePalette = [
      new THREE.Color("#1448ff"),
      new THREE.Color("#38bdf8"),
      new THREE.Color("#7fa6ff"),
    ];
    const orangeColor = new THREE.Color("#f97316");
    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const flowNodes: FlowNode[] = [];

    for (let i = 0; i < NODE_COUNT; i++) {
      const isOrange = i < 6;
      const streamIdx = isOrange && i % 2 === 0 ? 3 : i % STREAM_SPECS.length;
      flowNodes.push({
        streamIdx,
        u0: (i / NODE_COUNT + rand(-0.02, 0.02) + 1) % 1,
        speed: rand(0.055, 0.095),
        size: rand(0.075, 0.125),
        ySpread: rand(-0.14, 0.14),
        zSpread: rand(-0.1, 0.1),
        spinSpeed: rand(0.4, 1.1),
        off: new THREE.Vector3(),
      });
      nodesMesh.setColorAt(i, isOrange ? orangeColor : nodePalette[i % nodePalette.length]);
    }
    if (nodesMesh.instanceColor) nodesMesh.instanceColor.needsUpdate = true;

    // ---------- Interaction state ----------
    const pointer = { x: 0, y: 0, worldX: 0, worldY: 0, active: false };
    let dragging = false;
    let moved = 0;
    let lastX = 0;
    let lastY = 0;
    let userYaw = 0;
    let userPitch = 0;
    let curYaw = 0;
    let curPitch = 0;
    let pulse = 0;
    let running = true;
    let visible = true;
    let readyFired = false;
    let aspect = 1;

    const setSize = () => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      aspect = w / h;
      renderer.setSize(w, h, false);
      camera.aspect = aspect;
      camera.position.set(0, 0, Math.max(7.6, 11.4 / aspect));
      camera.updateProjectionMatrix();
    };
    setSize();
    const ro = new ResizeObserver(setSize);
    ro.observe(host);

    const rayVec = new THREE.Vector3();
    const rectNdc = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
      rayVec.set(pointer.x, pointer.y, 0.5).unproject(camera);
      rayVec.sub(camera.position).normalize();
      const dist = -camera.position.z / rayVec.z;
      pointer.worldX = camera.position.x + rayVec.x * dist - group.position.x;
      pointer.worldY = camera.position.y + rayVec.y * dist - group.position.y;
    };

    const onMove = (e: PointerEvent) => {
      rectNdc(e);
      pointer.active = true;
      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        moved += Math.abs(dx) + Math.abs(dy);
        userYaw = THREE.MathUtils.clamp(userYaw + dx * 0.0055, -0.65, 0.65);
        userPitch = THREE.MathUtils.clamp(userPitch + dy * 0.004, -0.42, 0.42);
        lastX = e.clientX;
        lastY = e.clientY;
      }
    };
    const onDown = (e: PointerEvent) => {
      dragging = true;
      moved = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      host.setPointerCapture(e.pointerId);
      host.style.cursor = "grabbing";
    };
    const onUp = (e: PointerEvent) => {
      if (dragging && moved < 6) pulse = 1;
      dragging = false;
      host.style.cursor = "grab";
      if (host.hasPointerCapture(e.pointerId)) host.releasePointerCapture(e.pointerId);
    };
    const onLeave = () => {
      pointer.active = false;
    };
    host.style.cursor = "grab";
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerdown", onDown);
    host.addEventListener("pointerup", onUp);
    host.addEventListener("pointercancel", onUp);
    host.addEventListener("pointerleave", onLeave);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(host);

    // ---------- Preallocated math buffers for zero GC churn ----------
    const clock = new THREE.Clock();
    let elapsed = 0;
    let raf = 0;

    const ringStride = RADIAL + 1;
    const cosTable = new Float32Array(ringStride);
    const sinTable = new Float32Array(ringStride);
    for (let j = 0; j <= RADIAL; j++) {
      const ang = (j / RADIAL) * Math.PI * 2;
      cosTable[j] = Math.cos(ang);
      sinTable[j] = Math.sin(ang);
    }

    const ptPrev = new THREE.Vector3();
    const ptCurr = new THREE.Vector3();
    const ptNext = new THREE.Vector3();
    const tang = new THREE.Vector3();
    const binorm = new THREE.Vector3();
    const norm = new THREE.Vector3();
    const upRef = new THREE.Vector3(0, 0, 1);
    const vx = new THREE.Vector3();

    const nodeMatrix = new THREE.Matrix4();
    const nodeQuat = new THREE.Quaternion();
    const nodeEuler = new THREE.Euler();
    const nodeScale = new THREE.Vector3();
    const nodePos = new THREE.Vector3();
    const proj = new THREE.Vector3();

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!running || !visible || document.hidden) {
        clock.getDelta();
        return;
      }

      const dt = Math.min(clock.getDelta(), 0.05);
      const flowDt = reduceMotion ? 0 : dt;
      elapsed += flowDt;
      pulse *= Math.exp(-dt * 1.4);

      if (!dragging) {
        const decay = Math.pow(0.95, dt * 60);
        userYaw *= decay;
        userPitch *= decay;
      }

      const hx = pointer.active ? pointer.x : 0;
      const hy = pointer.active ? pointer.y : 0;
      const tYaw = userYaw + hx * 0.16 + (reduceMotion ? 0 : Math.sin(elapsed * 0.38) * 0.045);
      const tPitch = userPitch - hy * 0.1 + (reduceMotion ? 0 : Math.sin(elapsed * 0.29) * 0.03);
      const k = 1 - Math.exp(-dt * 6);
      curYaw += (tYaw - curYaw) * k;
      curPitch += (tPitch - curPitch) * k;
      group.rotation.y = curYaw;
      group.rotation.x = curPitch;
      group.position.y = -0.02 + (reduceMotion ? 0 : Math.sin(elapsed * 0.65) * 0.035);
      group.updateMatrixWorld(true);

      // P emblem subtle breathing & click pulse
      pMat.emissiveIntensity = 0.12 + pulse * 0.35;
      const cubeBob = reduceMotion ? 0 : Math.sin(elapsed * 1.7) * 0.045;
      orangeCube.position.y = -0.82 + cubeBob;
      orangeCube.rotation.y = (reduceMotion ? 0 : elapsed * 0.35) + pulse * 1.2;
      orangeCube.rotation.x = reduceMotion ? 0 : Math.sin(elapsed * 0.9) * 0.12;
      const cubeScale = 1 + pulse * 0.16;
      orangeCube.scale.setScalar(cubeScale);
      orangeCubeMat.emissiveIntensity = 0.8 + pulse * 0.85;
      orangeHalo.position.copy(orangeCube.position);
      orangeHalo.rotation.copy(orangeCube.rotation);
      orangeHalo.scale.setScalar(cubeScale);
      orangeHaloMat.opacity = 0.18 + pulse * 0.2;

      // Update the 5 undulating 3D flow streams
      for (let sIdx = 0; sIdx < streamObjects.length; sIdx++) {
        const { spec, geo, mat } = streamObjects[sIdx];
        mat.emissiveIntensity = spec.emissiveIntensity + pulse * 0.35;
        const posAttr = geo.getAttribute("position") as THREE.BufferAttribute;
        const normAttr = geo.getAttribute("normal") as THREE.BufferAttribute;
        const posArr = posAttr.array as Float32Array;
        const normArr = normAttr.array as Float32Array;

        for (let i = 0; i <= SEGMENTS; i++) {
          const u = i / SEGMENTS;
          evalStreamPoint(spec, u, elapsed, pulse, pointer.worldX, pointer.worldY, pointer.active, ptCurr);
          evalStreamPoint(
            spec,
            Math.max(0, u - 0.015),
            elapsed,
            pulse,
            pointer.worldX,
            pointer.worldY,
            pointer.active,
            ptPrev,
          );
          evalStreamPoint(
            spec,
            Math.min(1, u + 0.015),
            elapsed,
            pulse,
            pointer.worldX,
            pointer.worldY,
            pointer.active,
            ptNext,
          );

          tang.subVectors(ptNext, ptPrev).normalize();
          binorm.crossVectors(tang, upRef).normalize();
          norm.crossVectors(binorm, tang).normalize();

          const taper = (1 - 0.25 * u) * (1 + pulse * 0.12);
          const rad = spec.radius * taper;
          const baseIdx = i * ringStride * 3;

          for (let j = 0; j <= RADIAL; j++) {
            const c = cosTable[j];
            const s = sinTable[j];
            vx.copy(binorm).multiplyScalar(c).addScaledVector(norm, s).normalize();
            const o = baseIdx + j * 3;
            normArr[o] = vx.x;
            normArr[o + 1] = vx.y;
            normArr[o + 2] = vx.z;
            posArr[o] = ptCurr.x + vx.x * rad;
            posArr[o + 1] = ptCurr.y + vx.y * rad;
            posArr[o + 2] = ptCurr.z + vx.z * rad;
          }
        }
        posAttr.needsUpdate = true;
        normAttr.needsUpdate = true;
      }

      // Update the 26 gliding 3D pixel nodes
      const nodeSpeedMul = 1 + pulse * 2.2;
      for (let i = 0; i < NODE_COUNT; i++) {
        const n = flowNodes[i];
        const spec = STREAM_SPECS[n.streamIdx];
        const u = (n.u0 + elapsed * n.speed * nodeSpeedMul) % 1;
        evalStreamPoint(spec, u, elapsed, pulse, pointer.worldX, pointer.worldY, pointer.active, nodePos);
        nodePos.y += n.ySpread;
        nodePos.z += n.zSpread + 0.08;

        if (pointer.active) {
          proj.copy(nodePos).add(n.off).applyMatrix4(group.matrixWorld).project(camera);
          const dx = (proj.x - pointer.x) * aspect;
          const dy = proj.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          const R = 0.28;
          if (dist < R) {
            const f = (1 - dist / R) * 0.16;
            const inv = dist > 1e-4 ? 1 / dist : 0;
            n.off.x += dx * inv * f;
            n.off.y += dy * inv * f;
            n.off.z += f * 0.35;
          }
        }
        n.off.multiplyScalar(Math.pow(0.9, dt * 60));
        nodePos.add(n.off);

        const env = smoothstep(0, 0.12, u) * (1 - smoothstep(0.92, 1, u));
        const sc = n.size * env * (1 + pulse * 0.3);
        nodeEuler.set(elapsed * n.spinSpeed * 0.5, elapsed * n.spinSpeed, 0);
        nodeQuat.setFromEuler(nodeEuler);
        nodeScale.setScalar(sc);
        nodeMatrix.compose(nodePos, nodeQuat, nodeScale);
        nodesMesh.setMatrixAt(i, nodeMatrix);
      }
      nodesMesh.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);

      if (!readyFired) {
        readyFired = true;
        onReady?.();
      }
    };
    frame();

    const onVisibility = () => {
      if (!document.hidden) clock.getDelta();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerdown", onDown);
      host.removeEventListener("pointerup", onUp);
      host.removeEventListener("pointercancel", onUp);
      host.removeEventListener("pointerleave", onLeave);

      stemGeo.dispose();
      bowlGeo.dispose();
      capGeo.dispose();
      highlightGeo.dispose();
      highlightMat.dispose();
      pMat.dispose();
      orangeCubeGeo.dispose();
      orangeCubeMat.dispose();
      orangeHaloGeo.dispose();
      orangeHaloMat.dispose();
      streamObjects.forEach(({ geo, mat }) => {
        geo.dispose();
        mat.dispose();
      });
      nodeGeo.dispose();
      nodeMat.dispose();
      envTexture.dispose();
      envScene.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, [onReady]);

  return <div ref={hostRef} className="absolute inset-0 touch-pan-y select-none" aria-hidden="true" />;
}
