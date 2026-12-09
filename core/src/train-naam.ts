// Trains NaamMatch on synthetic name pairs and saves the model.
//   npx tsx src/train-naam.ts
import { writeFileSync } from "node:fs";
import { makePairs, splitPools } from "./data/names-data.js";
import { analyse, FEATURES } from "./names.js";
import { initModel, train, predict, auc, classification } from "./nn.js";

const pools = splitPools(1);
const trainPairs = makePairs(30000, 11, pools.train);
const valPairs = makePairs(6000, 12, pools.train);
const toXY = (ps: typeof trainPairs) => ({ X: ps.map((p) => analyse(p.a, p.b).features), y: ps.map((p) => p.same as number) });
const t0 = Date.now();
const tr = toXY(trainPairs), va = toXY(valPairs);
console.log(`features for ${tr.X.length + va.X.length} pairs in ${((Date.now() - t0) / 1000).toFixed(1)} s`);

const candidates = [
  { name: "logistic", sizes: [FEATURES.length, 1] },
  { name: "mlp-16-8", sizes: [FEATURES.length, 16, 8, 1] },
  { name: "mlp-32-16", sizes: [FEATURES.length, 32, 16, 1] },
];
let best: any = null;
for (const c of candidates) {
  const m = initModel(c.sizes, [...FEATURES], 3);
  train(m, tr.X, tr.y, { epochs: 40, lr: 0.003, batch: 64, l2: 1e-4, seed: 3 });
  const s = va.X.map((x) => predict(m, x));
  const met = { auc: auc(s, va.y), ...classification(s, va.y, 0.5) };
  console.log(c.name, JSON.stringify(met));
  if (!best || met.f1 > best.met.f1) best = { c, m, met };
}
best.m.metrics = { ...best.met, architecture: best.c.name } as any;
writeFileSync(new URL("./models/naam-model.json", import.meta.url), JSON.stringify(best.m));
console.log("saved", best.c.name);
