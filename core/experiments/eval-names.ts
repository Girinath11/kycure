// NaamMatch against common string-matching baselines on 10,000 held-out pairs whose
// names never appear in training. Writes experiments/results/names.json.
//   npx tsx experiments/eval-names.ts
import { mkdirSync, writeFileSync } from "node:fs";
import { makePairs, splitPools } from "../src/data/names-data.js";
import { analyse, jaroWinkler, levRatio, normalizeName, setNameModel, matchNames, FEATURES } from "../src/names.js";
import { toLatin } from "../src/translit.js";
import { initModel, train, predict, auc, classification } from "../src/nn.js";
import model from "../src/models/naam-model.json" with { type: "json" };

setNameModel(model as any);
const pools = splitPools(1);
const test = makePairs(10000, 99, pools.test);
const trainPairs = makePairs(30000, 11, pools.train); // only for tuning baseline thresholds
const y = test.map((p) => p.same);

const basic = (s: string) => s.toLowerCase().replace(/[^a-z஀-௿ऀ-ॿ]+/g, " ").trim();
const latin = (s: string) => toLatin(s).replace(/[^a-z]+/g, " ").trim();
const sortTok = (s: string) => s.split(" ").filter(Boolean).sort().join(" ");
function soundex(w: string) {
  const codes: Record<string, string> = { b: "1", f: "1", p: "1", v: "1", c: "2", g: "2", j: "2", k: "2", q: "2", s: "2", x: "2", z: "2", d: "3", t: "3", l: "4", m: "5", n: "5", r: "6" };
  let out = w[0] ?? "", last = codes[w[0]] ?? "";
  for (const ch of w.slice(1)) { const c = codes[ch] ?? ""; if (c && c !== last) out += c; if (ch !== "h" && ch !== "w") last = c; }
  return (out + "000").slice(0, 4);
}

// Baselines get our transliteration too, so they can compare Tamil or Hindi script at all.
const baselines: Record<string, (a: string, b: string) => number> = {
  "Exact match (case/punctuation ignored)": (a, b) => (basic(a) === basic(b) ? 1 : 0),
  "Levenshtein ratio": (a, b) => levRatio(latin(a), latin(b)),
  "Token-sort Levenshtein": (a, b) => levRatio(sortTok(latin(a)), sortTok(latin(b))),
  "Jaro-Winkler (token-sorted)": (a, b) => jaroWinkler(sortTok(latin(a)), sortTok(latin(b))),
  "Soundex token set": (a, b) => {
    const A = new Set(latin(a).split(" ").filter((w) => w.length > 1).map(soundex)), B = new Set(latin(b).split(" ").filter((w) => w.length > 1).map(soundex));
    const inter = [...A].filter((x) => B.has(x)).length;
    return inter / Math.max(1, Math.min(A.size, B.size));
  },
};

function bestThreshold(scores: number[], labels: number[]) {
  let best = { t: 0.5, f1: -1 };
  for (let t = 0.3; t <= 1.0001; t += 0.01) { const c = classification(scores, labels, t); if (c.f1 > best.f1) best = { t, f1: c.f1 }; }
  return best.t;
}

const rows: any[] = [];
const kinds = (p: (typeof test)[number]) => {
  const k = p.kind;
  if (!p.same) return k;
  if (k.includes("script")) return "script";
  if (k.includes("typo")) return "typo";
  if (k.includes("spelling")) return "spelling";
  if (k.includes("split")) return "joined/split words";
  if (k.includes("initial_expanded")) return "initial expanded";
  if (k.includes("middle") || k.includes("no_initial")) return "word or initial missing";
  if (k.includes("surname_first")) return "order";
  return "format / order";
};
const categories = [...new Set(test.map(kinds))];
function perCat(pred: number[]) {
  const out: Record<string, number> = {};
  for (const c of categories) { const idx = test.map((p, i) => (kinds(p) === c ? i : -1)).filter((i) => i >= 0); out[c] = idx.filter((i) => pred[i] === y[i]).length / idx.length; }
  return out;
}

for (const [name, f] of Object.entries(baselines)) {
  const t = name.startsWith("Exact") ? 0.5 : bestThreshold(trainPairs.slice(0, 8000).map((p) => f(p.a, p.b)), trainPairs.slice(0, 8000).map((p) => p.same));
  const s = test.map((p) => f(p.a, p.b));
  const c = classification(s, y, t);
  rows.push({ name, threshold: +t.toFixed(2), auc: name.startsWith("Exact") ? null : auc(s, y), ...c, perCategory: perCat(s.map((v) => (v >= t ? 1 : 0))) });
}

// Ablation: our features with a linear model, and our MLP
const Xtr = trainPairs.map((p) => analyse(p.a, p.b).features), ytr = trainPairs.map((p) => p.same);
const Xte = test.map((p) => analyse(p.a, p.b).features);
const lin = initModel([FEATURES.length, 1], [...FEATURES], 3);
train(lin, Xtr, ytr, { epochs: 40, lr: 0.003, batch: 64, l2: 1e-4, seed: 3 });
const sl = Xte.map((x) => predict(lin, x));
rows.push({ name: "Our features + logistic regression", threshold: 0.5, auc: auc(sl, y), ...classification(sl, y, 0.5), perCategory: perCat(sl.map((v) => (v >= 0.5 ? 1 : 0))) });
const sm = Xte.map((x, i) => (x[0] === 1 ? 1 : predict(model as any, x)));
rows.push({ name: "NaamMatch (our features + MLP)", threshold: 0.5, auc: auc(sm, y), ...classification(sm, y, 0.5), perCategory: perCat(sm.map((v) => (v >= 0.5 ? 1 : 0))) });

// How often the verdict a user sees is right: same person shown as same, different shown as risky.
const verdicts = test.map((p) => matchNames(p.a, p.b).verdict);
const sameShownSame = test.filter((p, i) => p.same && ["exact", "format_only", "same_person_differs"].includes(verdicts[i])).length / test.filter((p) => p.same).length;
const diffFlagged = test.filter((p, i) => !p.same && ["unsure", "different_person"].includes(verdicts[i])).length / test.filter((p) => !p.same).length;
const counts = Object.fromEntries(categories.map((c) => [c, test.filter((p) => kinds(p) === c).length]));

const t0 = performance.now(); for (const p of test.slice(0, 2000)) matchNames(p.a, p.b); const ms = (performance.now() - t0) / 2000;

mkdirSync(new URL("./results/", import.meta.url), { recursive: true });
writeFileSync(new URL("./results/names.json", import.meta.url), JSON.stringify({ n: test.length, positives: y.filter(Boolean).length, counts, rows, sameShownSame, diffFlagged, msPerPair: ms, examples: test.slice(0, 40) }, null, 1));
for (const r of rows) console.log(r.name.padEnd(40), "F1", r.f1.toFixed(3), "acc", r.accuracy.toFixed(3), "P", r.precision.toFixed(3), "R", r.recall.toFixed(3), "AUC", r.auc?.toFixed(3));
console.log("per category (NaamMatch):", rows.at(-1).perCategory);
console.log("per category (JW):", rows[3].perCategory);
console.log({ sameShownSame, diffFlagged, ms, counts });
