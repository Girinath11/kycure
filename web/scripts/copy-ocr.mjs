// Copies the OCR engine and language files into public/ocr so the app serves them itself:
// no CDN, and they can be cached for offline use.
import { cpSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const out = new URL("../public/ocr/", import.meta.url).pathname;
mkdirSync(join(out, "core"), { recursive: true });
mkdirSync(join(out, "lang"), { recursive: true });
const tjs = dirname(require.resolve("tesseract.js/package.json"));
cpSync(join(tjs, "dist/worker.min.js"), join(out, "worker.min.js"));
const core = dirname(require.resolve("tesseract.js-core/package.json"));
for (const f of ["tesseract-core-lstm.wasm.js", "tesseract-core-simd-lstm.wasm.js", "tesseract-core-relaxedsimd-lstm.wasm.js"])
  if (existsSync(join(core, f))) cpSync(join(core, f), join(out, "core", f));
for (const l of ["eng", "tam", "hin"]) {
  const d = dirname(require.resolve(`@tesseract.js-data/${l}/package.json`));
  cpSync(join(d, "4.0.0_best_int", `${l}.traineddata.gz`), join(out, "lang", `${l}.traineddata.gz`));
}
console.log("OCR files copied to public/ocr");
