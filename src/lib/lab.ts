export const LAB_API_BASE = import.meta.env.DEV
  ? "/__n8n_webhook"
  : "https://n8n.srv1528732.hstgr.cloud/webhook";

export const LAB_ENDPOINTS = {
  reels: `${LAB_API_BASE}/reel-demo`,
  adpack: `${LAB_API_BASE}/ad-pack-demo`,
  sop: `${LAB_API_BASE}/sop-demo`,
} as const;

export type LabId = keyof typeof LAB_ENDPOINTS;
export type LabStatus = "checking" | "online" | "paused";

export class LabOfflineError extends Error {
  constructor() {
    super("Demo workflow is temporarily paused.");
    this.name = "LabOfflineError";
  }
}

export async function postJson<T>(url: string, payload: Record<string, unknown>): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new LabOfflineError();
  }
  if (res.status === 404 || res.status >= 500) {
    throw new LabOfflineError();
  }
  return (await res.json()) as T;
}

/** Lightweight check that hits n8n validation without spending AI or Turnstile credits. */
export async function isLabEndpointPaused(url: string): Promise<boolean> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "status", jobId: "ping" }),
      signal: controller.signal,
    });
    return res.status === 404 || res.status >= 500;
  } catch {
    return true;
  } finally {
    window.clearTimeout(timer);
  }
}

export function readAsBase64(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || "").replace(/^data:[^;]+;base64,/, ""));
    reader.onerror = () => reject(new Error("read"));
    reader.readAsDataURL(file);
  });
}

/** Downscale a photo in the browser so uploads stay small and fast. */
export async function resizeImage(
  file: File,
  maxDim = 1280,
): Promise<{ base64: string; mimeType: string }> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
    const w = Math.max(1, Math.round(bmp.width * scale));
    const h = Math.max(1, Math.round(bmp.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(bmp, 0, 0, w, h);
    bmp.close();
    const dataUrl = canvas.toDataURL("image/jpeg", 0.86);
    return { base64: dataUrl.split(",")[1] ?? "", mimeType: "image/jpeg" };
  } catch {
    return { base64: await readAsBase64(file), mimeType: file.type };
  }
}
