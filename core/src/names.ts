// NaamMatch: decides whether two written names belong to the same person, and explains
// every difference between them. Built for Indian names: initials (K. Murugan / Murugan K),
// expanded initials (Murugan Kandasamy), word order, spelling variants (Ramasamy / Ramaswamy),
// joined words (Rama Krishnan / Ramakrishnan), honorifics and names in Tamil or Hindi script.
import { toLatin, detectScript } from "./translit.js";
import { predict, type MLPModel } from "./nn.js";

// ---------- normalisation ----------
const HONORIFICS = new Set([
  "mr", "mrs", "ms", "miss", "shri", "sri", "shree", "smt", "shrimati", "srimathi", "kumari", "kum",
  "dr", "late", "lt", "thiru", "thirumathi", "tmt", "thirumathy", "master", "mst", "km", "sm",
]);
const EXPANSIONS: Record<string, string> = { md: "mohammed", mohd: "mohammed", mohamad: "mohammed", muhd: "mohammed" };
const RELATION = /\b(s\s*\/\s*o|d\s*\/\s*o|w\s*\/\s*o|c\s*\/\s*o|h\s*\/\s*o|son of|daughter of|wife of|husband of|care of|alias)\b.*$/i;

export type Token = { text: string; initial: boolean };
export type NormalName = { tokens: Token[]; script: string; raw: string };

export function normalizeName(raw: string): NormalName {
  const script = detectScript(raw);
  let s = raw.replace(/@.*/, "").replace(RELATION, "");
  s = toLatin(s);
  // Keep initials written with dots apart from the next word: "K.Murugan" -> "K Murugan"
  s = s.replace(/([a-z])\.(?=[a-z])/gi, "$1 ").replace(/[^a-z\s]/gi, " ").toLowerCase();
  const tokens: Token[] = [];
  for (let w of s.split(/\s+/).filter(Boolean)) {
    if (HONORIFICS.has(w) && tokens.length === 0) continue;
    if (HONORIFICS.has(w) && w.length <= 3 && w !== "km") continue;
    w = EXPANSIONS[w] ?? w;
    // Run-together initials such as "KR" or "SK" (all consonants, short) become separate initials.
    if (w.length <= 3 && w.length >= 2 && !/[aeiouy]/.test(w)) { for (const c of w) tokens.push({ text: c, initial: true }); continue; }
    tokens.push({ text: w, initial: w.length === 1 });
  }
  return { tokens, script, raw };
}

// ---------- phonetic keys ----------
/** A loose phonetic key that merges spellings Indian names are commonly written with. */
export function looseKey(w: string): string {
  let s = w.toLowerCase().replace(/[^a-z]/g, "");
  if (!s) return s;
  s = s.replace(/y$/, "i").replace(/zh/g, "l")
    .replace(/(tch|ksh|x)/g, "ks")
    .replace(/ksu(?=m)/g, "ks") // Latchumi -> Laksmi
    .replace(/q/g, "k")
    .replace(/(ow|aw|ou|au)/g, "o")
    .replace(/w/g, "v")
    .replace(/sv(?=a)/g, "s") // Ramaswamy -> Ramasamy
    .replace(/chh/g, "ch")
    .replace(/sh/g, "s")
    .replace(/ph/g, "p")
    .replace(/([bdgjkt])h/g, "$1")
    .replace(/c(?!h)/g, "k")
    .replace(/z/g, "j")
    .replace(/(ee|ii|ie)/g, "i")
    .replace(/(oo|uu)/g, "u")
    .replace(/aa/g, "a")
    .replace(/(ai|ay|ae|ei)(?![aeiou])/g, "e")
    .replace(/iy(?=[aeiou])/g, "i") // Pandiyan -> Pandian
    .replace(/([bcdfgjklmnpqrstvz])ir(?=[aeiou])/g, "$1r") // Tamil epenthesis: piriya -> priya
    .replace(/g/g, "k").replace(/d/g, "t").replace(/b/g, "p").replace(/v/g, "p")
    .replace(/(.)\1+/g, "$1");
  if (s.length > 3) s = s.replace(/[aeh]$/, ""); // Rama / Ram, Mohammede
  return s;
}

/** Consonant skeleton of the loose key (first letter kept): Mohammed / Muhamad -> mmt. */
export function skeleton(w: string): string {
  const k = looseKey(w);
  return k.slice(0, 1) + k.slice(1).replace(/[aeiouh]/g, "");
}

// ---------- string similarity ----------
export function jaroWinkler(a: string, b: string): number {
  if (a === b) return 1;
  if (!a.length || !b.length) return 0;
  const range = Math.max(0, Math.floor(Math.max(a.length, b.length) / 2) - 1);
  const am = new Array(a.length).fill(false), bm = new Array(b.length).fill(false);
  let m = 0;
  for (let i = 0; i < a.length; i++) {
    for (let j = Math.max(0, i - range); j < Math.min(b.length, i + range + 1); j++) {
      if (bm[j] || a[i] !== b[j]) continue;
      am[i] = bm[j] = true; m++; break;
    }
  }
  if (!m) return 0;
  let t = 0, k = 0;
  for (let i = 0; i < a.length; i++) {
    if (!am[i]) continue;
    while (!bm[k]) k++;
    if (a[i] !== b[k]) t++;
    k++;
  }
  const jaro = (m / a.length + m / b.length + (m - t / 2) / m) / 3;
  let l = 0;
  while (l < 4 && a[l] === b[l]) l++;
  return jaro + l * 0.1 * (1 - jaro);
}

export function levenshtein(a: string, b: string): number {
  const d = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0]; d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return d[b.length];
}
export const levRatio = (a: string, b: string) => (a.length + b.length === 0 ? 1 : 1 - levenshtein(a, b) / Math.max(a.length, b.length));

// ---------- token alignment ----------
const VOICE: Record<string, string> = { g: "k", d: "t", b: "p", v: "p", w: "p", j: "j", z: "j", c: "k", q: "k" };
const voiced = (c: string) => VOICE[c] ?? c;

function pairSim(a: Token, b: Token): number {
  if (a.initial && b.initial) return a.text === b.text ? 1 : voiced(a.text) === voiced(b.text) ? 0.9 : 0;
  if (a.initial || b.initial) {
    const ini = a.initial ? a.text : b.text, full = a.initial ? b.text : a.text;
    if (full[0] === ini) return 1;
    if (voiced(full[0]) === voiced(ini)) return 0.9;
    if ((ini === "s" && full.startsWith("sh")) || (ini === "c" && full.startsWith("ch"))) return 0.9;
    return 0;
  }
  if (a.text === b.text) return 1;
  let s = Math.max(jaroWinkler(a.text, b.text), 0.98 * jaroWinkler(looseKey(a.text), looseKey(b.text)));
  if (looseKey(a.text) === looseKey(b.text)) s = Math.max(s, 0.97);
  else if (skeleton(a.text) === skeleton(b.text) && skeleton(a.text).length >= 3) s = Math.max(s, 0.9);
  return s;
}

type Alignment = { pairs: [number, number, number][]; unA: number[]; unB: number[]; score: number; reordered: boolean };

function permutations(n: number, k: number): number[][] {
  const out: number[][] = [];
  const rec = (cur: number[], used: boolean[]) => {
    if (cur.length === k) { out.push(cur.slice()); return; }
    for (let i = 0; i < n; i++) if (!used[i]) { used[i] = true; cur.push(i); rec(cur, used); cur.pop(); used[i] = false; }
  };
  rec([], new Array(n).fill(false));
  return out;
}

function align(A: Token[], B: Token[]): Alignment {
  const swap = A.length > B.length;
  const S = swap ? B : A, L = swap ? A : B;
  const sim = S.map((s) => L.map((l) => pairSim(s, l)));
  let best: Alignment | null = null;
  const k = Math.min(S.length, 7), n = Math.min(L.length, 7);
  for (const perm of permutations(n, k)) {
    let score = 0;
    const pairs: [number, number, number][] = [];
    for (let i = 0; i < k; i++) {
      const v = sim[i][perm[i]];
      // a pair below 0.5 is no match: leave both tokens unmatched instead
      if (v >= 0.5) { pairs.push(swap ? [perm[i], i, v] : [i, perm[i], v]); score += v; }
    }
    // full words that match outweigh initials
    score = pairs.reduce((a, [i, j, v]) => a + v * ((swap ? L[i] : S[i]).initial || (swap ? S[j] : L[j]).initial ? 0.6 : 1), 0);
    if (!best || score > best.score + 1e-9) {
      const usedA = new Set(pairs.map((p) => p[0])), usedB = new Set(pairs.map((p) => p[1]));
      const sorted = pairs.slice().sort((x, y) => x[0] - y[0]);
      const reordered = sorted.some((p, idx) => idx > 0 && p[1] < sorted[idx - 1][1]);
      best = { pairs, unA: A.map((_, i) => i).filter((i) => !usedA.has(i)), unB: B.map((_, i) => i).filter((i) => !usedB.has(i)), score, reordered };
    }
  }
  return best ?? { pairs: [], unA: A.map((_, i) => i), unB: B.map((_, i) => i), score: 0, reordered: false };
}

/** Variants that join two adjacent full words: "rama krishnan" -> "ramakrishnan". */
function joinVariants(t: Token[]): { tokens: Token[]; merged: boolean }[] {
  const out = [{ tokens: t, merged: false }];
  for (let i = 0; i + 1 < t.length; i++) {
    if (t[i].initial || t[i + 1].initial) continue;
    out.push({ tokens: [...t.slice(0, i), { text: t[i].text + t[i + 1].text, initial: false }, ...t.slice(i + 2)], merged: true });
  }
  return out;
}

// ---------- features ----------
export const FEATURES = [
  "exact", "same_set", "full_mean", "full_min", "init_match", "init_conflict", "unmatched_full",
  "unmatched_init", "main_word", "jw_whole", "key_equal", "skeleton_equal", "prefix_ext",
  "len_ratio", "cross_script", "reordered", "joined", "key_pairs", "worst_key_dist",
] as const;

export type Diff =
  | { kind: "format" } | { kind: "script" } | { kind: "order" } | { kind: "joined"; a: string; b: string }
  | { kind: "initial_expanded"; initial: string; word: string }
  | { kind: "spelling"; a: string; b: string }
  | { kind: "missing_word"; word: string; side: "a" | "b" }
  | { kind: "missing_initial"; initial: string; side: "a" | "b" }
  | { kind: "initial_conflict"; a: string; b: string }
  | { kind: "different_word"; a: string; b: string };

export type Analysis = { features: number[]; diffs: Diff[]; a: NormalName; b: NormalName };

export function analyse(rawA: string, rawB: string): Analysis {
  const a = normalizeName(rawA), b = normalizeName(rawB);
  let best: { al: Alignment; A: Token[]; B: Token[]; joined: boolean } | null = null;
  for (const va of joinVariants(a.tokens)) for (const vb of joinVariants(b.tokens)) {
    const al = align(va.tokens, vb.tokens);
    if (va.merged || vb.merged) {
      // a joined word only counts when it lines up with a word on the other side
      const close = (x: string, y: string) => levRatio(looseKey(x), looseKey(y)) >= 0.85;
      const okA = !va.merged || al.pairs.some(([i, j]) => !a.tokens.some((t) => t.text === va.tokens[i].text) && close(va.tokens[i].text, vb.tokens[j].text));
      const okB = !vb.merged || al.pairs.some(([i, j]) => !b.tokens.some((t) => t.text === vb.tokens[j].text) && close(va.tokens[i].text, vb.tokens[j].text));
      if (!okA || !okB) continue;
    }
    const penalty = (va.merged ? 0.05 : 0) + (vb.merged ? 0.05 : 0);
    const val = al.score - penalty - 0.3 * (al.unA.filter((i) => !va.tokens[i].initial).length + al.unB.filter((i) => !vb.tokens[i].initial).length);
    const bestVal = best ? best.al.score - (best.joined ? 0.05 : 0) - 0.3 * (best.al.unA.filter((i) => !best!.A[i].initial).length + best.al.unB.filter((i) => !best!.B[i].initial).length) : -Infinity;
    if (val > bestVal + 1e-9) best = { al, A: va.tokens, B: vb.tokens, joined: va.merged || vb.merged };
  }
  const { al, A, B, joined } = best!;
  const full = al.pairs.filter(([i, j]) => !A[i].initial && !B[j].initial);
  const withInit = al.pairs.filter(([i, j]) => A[i].initial || B[j].initial);
  const unFullA = al.unA.filter((i) => !A[i].initial), unFullB = al.unB.filter((j) => !B[j].initial);
  const unInitA = al.unA.filter((i) => A[i].initial), unInitB = al.unB.filter((j) => B[j].initial);
  // An unmatched initial on one side facing an unmatched initial on the other is a conflict (K. Murugan vs S. Murugan).
  const initConflict = Math.min(unInitA.length, unInitB.length);
  const strA = a.tokens.map((t) => t.text).join(" "), strB = b.tokens.map((t) => t.text).join(" ");
  const sortedA = a.tokens.map((t) => t.text).sort().join(" "), sortedB = b.tokens.map((t) => t.text).sort().join(" ");
  const fullA = a.tokens.filter((t) => !t.initial), fullB = b.tokens.filter((t) => !t.initial);
  const keyA = fullA.map((t) => looseKey(t.text)).sort().join(""), keyB = fullB.map((t) => looseKey(t.text)).sort().join("");
  const skA = fullA.map((t) => skeleton(t.text)).sort().join(""), skB = fullB.map((t) => skeleton(t.text)).sort().join("");
  // main word: the longest full word of A
  let main = 0;
  if (fullA.length) {
    const li = A.findIndex((t) => !t.initial && t.text.length === Math.max(...A.filter((x) => !x.initial).map((x) => x.text.length)));
    const p = al.pairs.find(([i]) => i === li);
    main = p ? (B[p[1]].initial ? 0.5 : p[2]) : 0;
  }
  let prefixExt = 0;
  for (const [i, j] of full) {
    const x = A[i].text, y = B[j].text;
    const [s, l] = x.length <= y.length ? [x, y] : [y, x];
    if (l.startsWith(s) && l.length - s.length >= 3) prefixExt = 1;
  }
  const fullSims = full.map((p) => p[2]);
  const features = [
    strA === strB ? 1 : 0,
    sortedA === sortedB ? 1 : 0,
    fullSims.length ? fullSims.reduce((x, y) => x + y, 0) / fullSims.length : 0,
    fullSims.length ? Math.min(...fullSims) : 0,
    withInit.filter((p) => p[2] >= 0.9).length,
    initConflict,
    unFullA.length + unFullB.length,
    unInitA.length + unInitB.length - 2 * initConflict,
    main,
    jaroWinkler(sortedA, sortedB),
    keyA === keyB && keyA.length > 0 ? 1 : 0,
    skA === skB && skA.length > 0 ? 1 : 0,
    prefixExt,
    Math.min(strA.length, strB.length) / Math.max(1, Math.max(strA.length, strB.length)),
    a.script !== "latin" || b.script !== "latin" ? 1 : 0,
    al.reordered ? 1 : 0,
    joined ? 1 : 0,
    full.length ? full.filter(([i, j]) => looseKey(A[i].text) === looseKey(B[j].text)).length / full.length : 0,
    full.length ? Math.max(...full.map(([i, j]) => 1 - levRatio(looseKey(A[i].text), looseKey(B[j].text)))) : 1,
  ];

  const diffs: Diff[] = [];
  if (a.script !== b.script) diffs.push({ kind: "script" });
  const basic = (s: string) => s.toLowerCase().replace(/[^a-z஀-௿ऀ-ॿ]+/g, " ").trim();
  if (strA === strB && basic(rawA) !== basic(rawB) && a.script === b.script) diffs.push({ kind: "format" });
  if (al.reordered) diffs.push({ kind: "order" });
  if (joined) {
    const ja = A.find((t) => !a.tokens.some((o) => o.text === t.text) && !t.initial);
    const jb = B.find((t) => !b.tokens.some((o) => o.text === t.text) && !t.initial);
    diffs.push({ kind: "joined", a: (ja ?? jb)?.text ?? "", b: "" });
  }
  for (const [i, j, v] of al.pairs) {
    const x = A[i], y = B[j];
    if (x.initial !== y.initial) diffs.push({ kind: "initial_expanded", initial: (x.initial ? x : y).text.toUpperCase(), word: (x.initial ? y : x).text });
    else if (!x.initial && x.text !== y.text) {
      const kx = looseKey(x.text), ky = looseKey(y.text);
      if (kx === ky && a.script !== b.script) continue; // only the script differs
      const variant = kx === ky || (skeleton(x.text) === skeleton(y.text) && v >= 0.85) || (levenshtein(x.text, y.text) === 1 && x.text.length >= 7);
      diffs.push(variant ? { kind: "spelling", a: x.text, b: y.text } : { kind: "different_word", a: x.text, b: y.text });
    }
  }
  const pairedConflicts = Math.min(unInitA.length, unInitB.length);
  for (let k = 0; k < pairedConflicts; k++) diffs.push({ kind: "initial_conflict", a: A[unInitA[k]].text.toUpperCase(), b: B[unInitB[k]].text.toUpperCase() });
  for (const i of unInitA.slice(pairedConflicts)) diffs.push({ kind: "missing_initial", initial: A[i].text.toUpperCase(), side: "a" });
  for (const j of unInitB.slice(pairedConflicts)) diffs.push({ kind: "missing_initial", initial: B[j].text.toUpperCase(), side: "b" });
  for (const i of unFullA) diffs.push({ kind: "missing_word", word: A[i].text, side: "a" });
  for (const j of unFullB) diffs.push({ kind: "missing_word", word: B[j].text, side: "b" });
  return { features, diffs, a, b };
}

// ---------- verdict ----------
export type Verdict = "exact" | "format_only" | "same_person_differs" | "unsure" | "different_person";
export type MatchResult = {
  probability: number; // chance the two names are the same person
  verdict: Verdict;
  risk: "none" | "low" | "high" | "critical";
  diffs: Diff[];
};

let MODEL: MLPModel | null = null;
export function setNameModel(m: MLPModel) { MODEL = m; }
export function getNameModel() { return MODEL; }

export function matchNames(a: string, b: string): MatchResult {
  const an = analyse(a, b);
  if (!MODEL) throw new Error("Name model not loaded: call setNameModel() first");
  const p = an.features[0] === 1 ? 1 : predict(MODEL, an.features);
  const cosmetic = an.diffs.every((d) => d.kind === "format" || d.kind === "script" || d.kind === "order");
  let verdict: Verdict, risk: MatchResult["risk"];
  if (an.features[0] === 1 && an.diffs.length === 0) { verdict = "exact"; risk = "none"; }
  else if (p >= 0.5 && cosmetic) { verdict = "format_only"; risk = "low"; }
  else if (p >= 0.7 && !an.diffs.some((d) => d.kind === "different_word" || d.kind === "initial_conflict")) { verdict = "same_person_differs"; risk = "high"; }
  else if (p >= 0.35) { verdict = "unsure"; risk = "high"; }
  else { verdict = "different_person"; risk = "critical"; }
  return { probability: p, verdict, risk, diffs: an.diffs };
}
