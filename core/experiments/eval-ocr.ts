// Reads the 120 specimen images with the same OCR engine and language files the app uses,
// then scores document type, fields and ID masking against the ground truth.
//   python3 experiments/make-specimens.py && npx tsx experiments/eval-ocr.ts
import { readFileSync, writeFileSync, mkdirSync, cpSync } from "node:fs";
import { createWorker } from "tesseract.js";
import { extract, normalizeName } from "../src/index.js";

const dir = new URL("./specimens/", import.meta.url).pathname;
const truth: any[] = JSON.parse(readFileSync(dir + "truth.json", "utf8"));
// language files from the web app's packages, exactly as served to phones
const lang = "/tmp/kycure-lang";
mkdirSync(lang, { recursive: true });
for (const l of ["eng", "tam", "hin"]) cpSync(new URL(`../../web/node_modules/@tesseract.js-data/${l}/4.0.0_best_int/${l}.traineddata.gz`, import.meta.url).pathname, `${lang}/${l}.traineddata.gz`);
const w = await createWorker(["eng", "tam", "hin"], 1, { langPath: lang, cacheMethod: "none", gzip: true });

const nn = (s?: string) => (s ? normalizeName(s).tokens.map((t) => t.text).join(" ") : "");
const rows: any[] = [];
let ms = 0;
for (const t of truth) {
  const t0 = performance.now();
  const { data } = await w.recognize(dir + t.file);
  ms += performance.now() - t0;
  const e = extract(data.text);
  const f = e.fields;
  const r: any = { file: t.file, type: t.type, photo: t.photo, typeOk: e.type === t.type, nameOk: nn(f.name) === nn(t.name), got: f.name, want: t.name };
  if (t.dob) r.dobOk = f.dob === t.dob;
  if (t.yob) r.dobOk = f.yob === t.yob;
  if (t.type === "aadhaar" || t.type === "voter") r.genderOk = f.gender === (t.female ? "female" : "male");
  if (t.father) r.fatherOk = nn(f.fatherName) === nn(t.father);
  if (t.nameLocal) r.localOk = (f.nameLocal ?? "").replace(/\s+/g, "") === t.nameLocal.replace(/\s+/g, "");
  r.last4Ok = (f.idLast4 ?? "").toUpperCase() === String(t.id).slice(-4).toUpperCase();
  r.maskedText = e.maskedText;
  r.masked = !e.maskedText.replace(/\s/g, "").includes(String(t.id).replace(/\s/g, ""));
  rows.push(r);
}
await w.terminate();
const rate = (k: string, filt: (r: any) => boolean = () => true) => { const s = rows.filter((r) => filt(r) && r[k] !== undefined); return { ok: s.filter((r) => r[k]).length, n: s.length }; };
const keys = ["typeOk", "nameOk", "dobOk", "genderOk", "fatherOk", "localOk", "last4Ok", "masked"];
const summary: any = {};
for (const k of keys) summary[k] = { clean: rate(k, (r) => !r.photo), photo: rate(k, (r) => r.photo), all: rate(k) };
const byType: any = {};
for (const ty of ["aadhaar", "pan", "bank", "voter"]) byType[ty] = Object.fromEntries(keys.map((k) => [k, rate(k, (r) => r.type === ty)]));
mkdirSync(new URL("./results/", import.meta.url), { recursive: true });
writeFileSync(new URL("./results/ocr.json", import.meta.url), JSON.stringify({ n: rows.length, msPerImage: ms / rows.length, summary, byType, misses: rows.filter((r) => !r.nameOk) }, null, 1));
for (const k of keys) console.log(k.padEnd(9), "clean", `${summary[k].clean.ok}/${summary[k].clean.n}`, "photo", `${summary[k].photo.ok}/${summary[k].photo.n}`);
console.log("ms/image", (ms / rows.length).toFixed(0));
for (const r of rows.filter((r) => !r.masked).slice(0, 4)) console.log("UNMASKED", r.file, JSON.stringify(r.maskedText));
for (const r of rows.filter((r) => !r.nameOk).slice(0, 15)) console.log("MISS", r.file, "|", r.got, "| want", r.want);
