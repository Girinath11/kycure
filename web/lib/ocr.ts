// On-device OCR with tesseract.js (WebAssembly). The engine and language files are served
// from this site (public/ocr), so photos never leave the phone. After reading, ID numbers
// are blacked out on a small preview and the original photo is dropped.
import type { Worker } from "tesseract.js";

let workerPromise: Promise<Worker> | null = null;
let firstLoad = true;

export type OcrProgress = { stage: "loading" | "reading"; progress: number; firstLoad: boolean };

async function getWorker(onProgress?: (p: OcrProgress) => void): Promise<Worker> {
  if (!workerPromise) {
    workerPromise = (async () => {
      const { createWorker } = await import("tesseract.js");
      const base = window.location.origin + "/ocr";
      const w = await createWorker(["eng", "tam", "hin"], 1, {
        workerPath: base + "/worker.min.js",
        corePath: base + "/core",
        langPath: base + "/lang",
        gzip: true,
        cacheMethod: "write", // keeps language files in the browser for next time and offline use
        logger: (m) => {
          if (m.status?.startsWith("recognizing")) onProgressRef?.({ stage: "reading", progress: m.progress, firstLoad });
          else onProgressRef?.({ stage: "loading", progress: m.progress ?? 0, firstLoad });
        },
      });
      return w;
    })();
    workerPromise.catch(() => { workerPromise = null; });
  }
  onProgressRef = onProgress ?? null;
  return workerPromise;
}
let onProgressRef: ((p: OcrProgress) => void) | null = null;

async function loadImage(file: Blob): Promise<HTMLCanvasElement> {
  const bmp = await createImageBitmap(file);
  const max = 1800;
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  const ctx = c.getContext("2d")!;
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close?.();
  return c;
}

type Box = { x0: number; y0: number; x1: number; y1: number };
type W = { text: string; bbox: Box };

/** Boxes over every ID number: Aadhaar (4-4-4), VID, account numbers, PAN, EPIC. */
function sensitiveBoxes(words: W[]): Box[] {
  const out: Box[] = [];
  for (let i = 0; i < words.length; i++) {
    const t = words[i].text.replace(/[^\dA-Z]/gi, "");
    // 4-digit groups next to each other: hide all but the last group
    if (/^\d{4}$/.test(t)) {
      let j = i; while (j + 1 < words.length && /^\d{4}$/.test(words[j + 1].text.replace(/\D/g, ""))) j++;
      if (j - i >= 2) { for (let k = i; k < j; k++) out.push(words[k].bbox); i = j; continue; }
    }
    if (/^\d{9,18}$/.test(t)) { const b = words[i].bbox; out.push({ ...b, x1: b.x0 + ((b.x1 - b.x0) * (t.length - 4)) / t.length }); continue; }
    if (/^[A-Z]{5}\d{4}[A-Z]$/.test(t) || /^[A-Z]{3}\d{7}$/.test(t)) { const b = words[i].bbox; out.push({ ...b, x1: b.x0 + (b.x1 - b.x0) * 0.6 }); }
  }
  return out;
}

export type OcrResult = { text: string; preview: string; confidence: number };

export async function readDocument(file: Blob, onProgress?: (p: OcrProgress) => void): Promise<OcrResult> {
  const canvas = await loadImage(file);
  const worker = await getWorker(onProgress);
  firstLoad = false;
  const { data } = await worker.recognize(canvas, {}, { text: true, blocks: true });
  const words: W[] = [];
  for (const b of data.blocks ?? []) for (const p of b.paragraphs) for (const l of p.lines) for (const w of l.words) words.push({ text: w.text, bbox: w.bbox });
  // Masked, small preview: the only image kept, and only in memory.
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#1b2a2f";
  for (const b of sensitiveBoxes(words)) ctx.fillRect(b.x0 - 4, b.y0 - 4, b.x1 - b.x0 + 8, b.y1 - b.y0 + 8);
  const small = document.createElement("canvas");
  const s = Math.min(1, 480 / canvas.width);
  small.width = Math.round(canvas.width * s); small.height = Math.round(canvas.height * s);
  small.getContext("2d")!.drawImage(canvas, 0, 0, small.width, small.height);
  const preview = small.toDataURL("image/jpeg", 0.7);
  canvas.width = canvas.height = 0; // free the full-size photo
  const text = data.text.replace(/[​-‍﻿]/g, "");
  return { text, preview, confidence: data.confidence };
}
