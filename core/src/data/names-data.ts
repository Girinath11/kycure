// Synthetic name pairs for training and testing NaamMatch.
// A "person" is generated first; each document then writes that person's name in one of
// the ways Indian documents really differ (initial position, expanded initials, spelling,
// joined words, script). Negative pairs are different people, including hard cases:
// the same given name with a different father's initial, and confusable given names.
import { makeRng } from "../nn.js";

type R = ReturnType<typeof makeRng>;
const pick = <T,>(r: R, a: T[]): T => a[Math.floor(r.next() * a.length)];

export const TAMIL_MALE = ["murugan", "kandasamy", "ramasamy", "saravanan", "senthil", "karthik", "arun", "vignesh", "prakash", "balaji", "ganesan", "subramanian", "rajendran", "selvam", "palanisamy", "muthu", "ayyappan", "sivakumar", "manikandan", "venkatesh", "anbu", "ilango", "thangaraj", "perumal", "natarajan", "sundaram", "kannan", "gopal", "raman", "velu", "pandian", "arumugam", "karuppasamy", "dinesh", "vijay", "suresh", "ramesh", "rajesh", "sathish", "sakthivel", "elango", "kumaravel", "jayakumar", "ravi", "durai", "chinnasamy", "periyasamy", "sekar", "mohanraj", "thirumalai", "balasubramanian", "ramakrishnan", "gunasekaran", "mariappan", "shanmugam", "loganathan", "kathiresan", "sivaraman", "baskar", "nagarajan"];
export const TAMIL_FEMALE = ["lakshmi", "meenakshi", "selvi", "valli", "kavitha", "priya", "revathi", "saranya", "divya", "gayathri", "malathi", "vasanthi", "jayanthi", "kalaiselvi", "mariammal", "chitra", "uma", "devi", "padma", "kamala", "sumathi", "anitha", "deepa", "bhuvana", "janaki", "parvathi", "rani", "shanthi", "geetha", "indira", "nithya", "keerthana", "pavithra", "sangeetha", "tamilselvi", "vijayalakshmi", "muthulakshmi", "pushpa", "sarojini", "thenmozhi"];
export const NORTH_MALE = ["rajesh", "amit", "suresh", "sunil", "anil", "vijay", "sanjay", "rahul", "rohit", "manoj", "ashok", "deepak", "ravi", "ajay", "vinod", "pankaj", "rakesh", "mukesh", "dinesh", "ramesh", "mahesh", "naresh", "prakash", "arvind", "gaurav", "vikas", "sachin", "nitin", "santosh", "dharmendra", "jitendra", "rajkumar", "shyam", "mohan", "krishna", "lalit", "yogesh", "umesh", "kailash", "bhupendra"];
export const NORTH_FEMALE = ["sunita", "anita", "priyanka", "pooja", "neha", "kavita", "rekha", "geeta", "seema", "meena", "asha", "usha", "savita", "kiran", "rani", "lakshmi", "sarita", "mamta", "jyoti", "nisha", "aarti", "sapna", "shweta", "poonam", "manju", "sushila", "kamla", "radha", "pushpa", "suman"];
export const NORTH_MIDDLE_M = ["kumar", "prasad", "chand", "lal", "nath", "singh", "pratap", "narayan"];
export const NORTH_MIDDLE_F = ["devi", "kumari", "bai"];
export const SURNAMES = ["sharma", "verma", "gupta", "singh", "yadav", "patel", "shah", "mishra", "pandey", "tiwari", "chauhan", "jain", "agarwal", "joshi", "patil", "deshmukh", "pawar", "reddy", "rao", "naidu", "nair", "menon", "pillai", "das", "ghosh", "banerjee", "mukherjee", "chatterjee", "iyer", "khan", "ansari", "sheikh", "qureshi", "thomas", "joseph", "chaudhary", "thakur", "rathore", "meena", "saxena"];
export const MUSLIM_M = ["mohammed", "abdul rahman", "imran", "salman", "farhan", "irfan", "rizwan", "abdul kalam", "syed", "javed", "shahid", "nawaz"];
export const MUSLIM_F = ["ayesha", "fatima", "nasreen", "shabana", "zainab", "rukhsar", "salma", "sultana"];

// Names written in Tamil and Devanagari script (for cross-script pairs).
export const TAMIL_SCRIPT: Record<string, string> = {
  murugan: "முருகன்", kandasamy: "கந்தசாமி", ramasamy: "ராமசாமி", saravanan: "சரவணன்", senthil: "செந்தில்", karthik: "கார்த்திக்", arun: "அருண்", prakash: "பிரகாஷ்", balaji: "பாலாஜி", ganesan: "கணேசன்", subramanian: "சுப்பிரமணியன்", rajendran: "ராஜேந்திரன்", selvam: "செல்வம்", palanisamy: "பழனிசாமி", muthu: "முத்து", manikandan: "மணிகண்டன்", venkatesh: "வெங்கடேஷ்", anbu: "அன்பு", perumal: "பெருமாள்", natarajan: "நடராஜன்", kannan: "கண்ணன்", gopal: "கோபால்", pandian: "பாண்டியன்", arumugam: "ஆறுமுகம்", sekar: "சேகர்", sakthivel: "சக்திவேல்", vijay: "விஜய்", suresh: "சுரேஷ்", ramesh: "ரமேஷ்", sathish: "சதீஷ்", dinesh: "தினேஷ்", shanmugam: "சண்முகம்", nagarajan: "நாகராஜன்", mariappan: "மாரியப்பன்", sivakumar: "சிவகுமார்",
  lakshmi: "லட்சுமி", meenakshi: "மீனாட்சி", selvi: "செல்வி", valli: "வள்ளி", kavitha: "கவிதா", priya: "பிரியா", revathi: "ரேவதி", saranya: "சரண்யா", divya: "திவ்யா", gayathri: "காயத்ரி", malathi: "மாலதி", chitra: "சித்ரா", devi: "தேவி", kamala: "கமலா", anitha: "அனிதா", deepa: "தீபா", parvathi: "பார்வதி", shanthi: "சாந்தி", geetha: "கீதா", thenmozhi: "தேன்மொழி", pushpa: "புஷ்பா",
};
export const HINDI_SCRIPT: Record<string, string> = {
  rajesh: "राजेश", amit: "अमित", suresh: "सुरेश", sunil: "सुनील", anil: "अनिल", vijay: "विजय", sanjay: "संजय", rahul: "राहुल", manoj: "मनोज", ashok: "अशोक", deepak: "दीपक", ravi: "रवि", ajay: "अजय", rakesh: "राकेश", mukesh: "मुकेश", ramesh: "रमेश", mahesh: "महेश", prakash: "प्रकाश", mohan: "मोहन", shyam: "श्याम",
  sunita: "सुनीता", anita: "अनीता", priyanka: "प्रियंका", pooja: "पूजा", neha: "नेहा", kavita: "कविता", rekha: "रेखा", geeta: "गीता", seema: "सीमा", asha: "आशा", usha: "उषा", lakshmi: "लक्ष्मी", jyoti: "ज्योति", radha: "राधा",
  sharma: "शर्मा", verma: "वर्मा", gupta: "गुप्ता", singh: "सिंह", yadav: "यादव", kumar: "कुमार", patel: "पटेल", mishra: "मिश्रा", pandey: "पांडे", tiwari: "तिवारी", devi: "देवी", prasad: "प्रसाद", kumari: "कुमारी", lal: "लाल", chand: "चंद",
};

// Compound names that documents may write as one word or two.
const SPLITS: Record<string, string> = {
  ramakrishnan: "rama krishnan", vijayalakshmi: "vijaya lakshmi", kalaiselvi: "kalai selvi", tamilselvi: "tamil selvi", sivakumar: "siva kumar", jayakumar: "jaya kumar", manikandan: "mani kandan", palanisamy: "palani samy", kandasamy: "kanda samy", ramasamy: "rama samy", sakthivel: "sakthi vel", kumaravel: "kumara vel", periyasamy: "periya samy", chinnasamy: "chinna samy", karuppasamy: "karuppa samy", mohanraj: "mohan raj", muthulakshmi: "muthu lakshmi", balasubramanian: "bala subramanian", rajkumar: "raj kumar", gunasekaran: "guna sekaran", sivaraman: "siva raman",
};

// Pairs of different names that are easy to confuse.
const CONFUSABLE: string[][] = [
  ["ramesh", "rajesh", "suresh", "mahesh", "dinesh", "naresh", "mukesh", "rakesh", "umesh", "yogesh"],
  ["anil", "sunil"], ["anita", "anitha", "sunita", "kavita", "kavitha", "savita"], ["lakshmi", "lakshmanan"],
  ["murugan", "muruganandam"], ["kumar", "kumari"], ["selvam", "selvi"], ["ravi", "ravindran", "ravikumar"],
  ["mani", "manikandan", "manimaran"], ["vijay", "vijaya", "vijayan"], ["priya", "priyanka"], ["geeta", "geetha", "seema", "meena"],
  ["karthik", "karthika", "karthikeyan"], ["saravanan", "sivanandan"], ["kannan", "krishnan"], ["prakash", "prabhu"],
  ["devi", "deepa", "divya"], ["senthil", "sendhilkumar"], ["arun", "aruna", "arunkumar"], ["rani", "rajeshwari"],
];

export type Person = { region: "south" | "north" | "muslim"; given: string[]; father: string; initials: string[]; middle?: string; surname?: string; female: boolean };

export function makePerson(r: R, pools: Pools): Person {
  const u = r.next();
  if (u < 0.5) {
    const female = r.next() < 0.45;
    const given = pick(r, female ? pools.tf : pools.tm).split(" ");
    const father = pick(r, pools.tm);
    const initials = [father[0]];
    if (r.next() < 0.2) initials.unshift(pick(r, "kmprsvangt".split(""))); // place-name initial, e.g. "M. K. Murugan"
    return { region: "south", given, father, initials, female };
  }
  if (u < 0.85) {
    const female = r.next() < 0.45;
    const given = [pick(r, female ? pools.nf : pools.nm)];
    const middle = r.next() < 0.45 ? pick(r, female ? NORTH_MIDDLE_F : NORTH_MIDDLE_M) : undefined;
    return { region: "north", given, father: pick(r, pools.nm), initials: [], middle, surname: pick(r, pools.sn), female };
  }
  const female = r.next() < 0.4;
  return { region: "muslim", given: pick(r, female ? MUSLIM_F : MUSLIM_M).split(" "), father: pick(r, MUSLIM_M).split(" ")[0], initials: [], surname: r.next() < 0.5 ? pick(r, ["khan", "ansari", "sheikh", "qureshi", "syed", "shaikh"]) : undefined, female };
}

// ---------- spelling variation (same person, different spelling) ----------
const SPELL_RULES: [RegExp, string][] = [
  [/aa/, "a"], [/a(?=[^aeiou])/, "aa"], [/ee/, "i"], [/i(?=[^aeiou]|$)/, "ee"], [/oo/, "u"], [/u(?=[^aeiou])/, "oo"],
  [/th/, "t"], [/t(?!h)/, "th"], [/dh/, "d"], [/d(?!h)/, "dh"], [/v/, "w"], [/w/, "v"], [/sh/, "s"], [/s(?=[aeiou])/, "sh"],
  [/y$/, "i"], [/i$/, "y"], [/samy$/, "swamy"], [/swamy$/, "samy"], [/samy$/, "sami"], [/ks/, "x"], [/kshmi/, "xmi"], [/kshmi/, "tchumi"],
  [/iya/, "ia"], [/ia/, "iya"], [/a$/, ""], [/([bcdfgklmnprstv])(?=[aeiou])/, "$1$1"], [/([bcdfgklmnprstv])\1/, "$1"],
  [/^k(?=a)/, "g"], [/ph/, "f"], [/mohammed/, "mohamed"], [/mohammed/, "muhammad"], [/ou/, "ow"], [/ow/, "ou"], [/au/, "ow"],
];
function respell(r: R, w: string): string {
  for (let tries = 0; tries < 10; tries++) {
    const [re, rep] = pick(r, SPELL_RULES);
    if (re.test(w)) { const out = w.replace(re, rep); if (out.length >= 2 && out !== w) return out; }
  }
  return w;
}
function typo(r: R, w: string): string {
  if (w.length < 4) return w;
  const i = 1 + Math.floor(r.next() * (w.length - 2));
  const op = r.next();
  if (op < 0.4) return w.slice(0, i) + w.slice(i + 1); // dropped letter
  if (op < 0.7) return w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2); // swapped letters
  return w.slice(0, i) + w[i] + w.slice(i); // repeated letter
}

export type Variant = { text: string; ops: string[] };

/** One document's rendering of a person's name. */
export function render(r: R, p: Person, allow: { script: boolean; spelling: boolean; keepInitial?: boolean }): Variant {
  const ops: string[] = [];
  let words: { t: string; initial?: boolean }[] = [];
  if (p.region === "south") {
    const style = r.next();
    if (style < 0.4) { words = [...p.initials.map((t) => ({ t, initial: true })), ...p.given.map((t) => ({ t }))]; ops.push("initial_before"); }
    else if (style < 0.75) { words = [...p.given.map((t) => ({ t })), ...p.initials.map((t) => ({ t, initial: true }))]; ops.push("initial_after"); }
    else if (style < 0.92 || allow.keepInitial) { words = [...p.given.map((t) => ({ t })), { t: p.father }]; ops.push("initial_expanded"); }
    else { words = p.given.map((t) => ({ t })); ops.push("no_initial"); }
  } else if (p.region === "north") {
    words = [...p.given.map((t) => ({ t })), ...(p.middle && r.next() < 0.75 ? [{ t: p.middle }] : []), ...(p.surname ? [{ t: p.surname }] : [])];
    if (p.middle && !words.some((w) => w.t === p.middle)) ops.push("middle_dropped");
    if (p.middle && r.next() < 0.15) { const k = words.findIndex((w) => w.t === p.middle); if (k >= 0) { words[k] = { t: p.middle[0], initial: true }; ops.push("middle_initial"); } }
    if (p.surname && r.next() < 0.15) { const s = words.pop()!; words.unshift(s); ops.push("surname_first"); }
  } else {
    words = [...p.given.map((t) => ({ t })), ...(p.surname && r.next() < 0.7 ? [{ t: p.surname }] : [])];
  }
  // compound names written as one or two words
  words = words.flatMap((w) => (!w.initial && SPLITS[w.t] && r.next() < 0.3 ? (ops.push("split"), SPLITS[w.t].split(" ").map((t) => ({ t }))) : [w]));
  // spelling changes on one word, sometimes a typo
  if (allow.spelling && r.next() < 0.35) {
    const full = words.filter((w) => !w.initial);
    if (full.length) { const w = pick(r, full); w.t = respell(r, w.t); ops.push("spelling"); }
  }
  if (allow.spelling && r.next() < 0.06) {
    const full = words.filter((w) => !w.initial && w.t.length >= 5);
    if (full.length) { const w = pick(r, full); w.t = typo(r, w.t); ops.push("typo"); }
  }
  // script: write in Tamil or Hindi if every full word is in the table
  if (allow.script && r.next() < 0.12) {
    const table = p.region === "south" ? TAMIL_SCRIPT : HINDI_SCRIPT;
    if (words.every((w) => w.initial || table[w.t])) {
      ops.push("script");
      const text = words.map((w) => (w.initial ? (p.region === "south" ? initialInTamil(w.t) : w.t.toUpperCase()) + "." : table[w.t])).join(" ");
      return { text, ops };
    }
  }
  // formatting
  let text = words.map((w) => (w.initial ? w.t.toUpperCase() + (r.next() < 0.6 ? "." : "") : w.t)).join(" ");
  const caseStyle = r.next();
  if (caseStyle < 0.5) text = text.toUpperCase();
  else if (caseStyle < 0.9) text = text.replace(/\b[a-z]/g, (c) => c.toUpperCase());
  if (r.next() < 0.1) { text = pick(r, p.female ? ["Smt. ", "Mrs. ", "Ms. ", "Kumari "] : ["Mr. ", "Shri ", "Thiru "]) + text; ops.push("honorific"); }
  if (r.next() < 0.05) { text = text + (p.female ? " D/O " : " S/O ") + p.father.toUpperCase(); ops.push("relation"); }
  if (r.next() < 0.1) { text = text.replace(/\. /g, "."); ops.push("format"); }
  return { text, ops };
}
const TA_INITIAL: Record<string, string> = { k: "க", m: "ம", p: "ப", r: "ர", s: "ச", v: "வ", a: "அ", n: "ந", g: "க", t: "த", b: "ப", d: "த", e: "எ", i: "இ", j: "ஜ", l: "ல", u: "உ", c: "ச", y: "ய", h: "ஹ", o: "ஒ" };
const initialInTamil = (c: string) => TA_INITIAL[c] ?? c.toUpperCase();

// ---------- different people (negatives) ----------
export function otherPerson(r: R, p: Person, pools: Pools): { person: Person; kind: string } {
  const u = r.next();
  const q: Person = JSON.parse(JSON.stringify(p));
  if (u < 0.3) return { person: makePerson(r, pools), kind: "random" };
  if (u < 0.5 && p.region === "south") {
    // same given name, different father (different initial)
    let f = pick(r, pools.tm); let guard = 0;
    while (f[0] === p.father[0] && guard++ < 20) f = pick(r, pools.tm);
    q.father = f; q.initials = [...p.initials.slice(0, -1), f[0]];
    return { person: q, kind: "different_initial" };
  }
  if (u < 0.8) {
    // a confusable given name
    const flat = p.given.join("");
    const group = CONFUSABLE.find((g) => g.includes(flat)) ?? pick(r, CONFUSABLE);
    let g = pick(r, group); let guard = 0;
    while (g === flat && guard++ < 20) g = pick(r, group);
    if (g === flat) return { person: makePerson(r, pools), kind: "random" };
    q.given = [g];
    return { person: q, kind: "confusable_given" };
  }
  // same family: same father / surname, different given name (siblings)
  const pool = p.region === "south" ? (p.female ? pools.tf : pools.tm) : p.region === "north" ? (p.female ? pools.nf : pools.nm) : (p.female ? MUSLIM_F : MUSLIM_M);
  let g = pick(r, pool); let guard = 0;
  while (g === p.given.join(" ") && guard++ < 20) g = pick(r, pool);
  q.given = g.split(" ");
  return { person: q, kind: "sibling" };
}

export type Pools = { tm: string[]; tf: string[]; nm: string[]; nf: string[]; sn: string[] };

/** Splits every name pool so that test names never appear in training. */
export function splitPools(seed: number): { train: Pools; test: Pools } {
  const r = makeRng(seed);
  const split = (a: string[]) => {
    const s = a.slice().sort(() => r.next() - 0.5);
    const cut = Math.floor(s.length * 0.75);
    return [s.slice(0, cut), s.slice(cut)];
  };
  const [tm1, tm2] = split(TAMIL_MALE), [tf1, tf2] = split(TAMIL_FEMALE), [nm1, nm2] = split(NORTH_MALE), [nf1, nf2] = split(NORTH_FEMALE), [sn1, sn2] = split(SURNAMES);
  return { train: { tm: tm1, tf: tf1, nm: nm1, nf: nf1, sn: sn1 }, test: { tm: tm2, tf: tf2, nm: nm2, nf: nf2, sn: sn2 } };
}

export type Pair = { a: string; b: string; same: 0 | 1; kind: string };

export function makePairs(n: number, seed: number, pools: Pools): Pair[] {
  const r = makeRng(seed);
  const out: Pair[] = [];
  for (let i = 0; i < n; i++) {
    const p = makePerson(r, pools);
    const positive = r.next() < 0.5;
    const neg = positive ? null : otherPerson(r, p, pools);
    const keep = neg?.kind === "different_initial";
    const va = render(r, p, { script: r.next() < 0.5, spelling: false, keepInitial: keep }); // the reference document (often Aadhaar)
    if (positive) {
      const vb = render(r, p, { script: true, spelling: true });
      out.push({ a: va.text, b: vb.text, same: 1, kind: vb.ops.filter((o) => !["initial_before", "initial_after"].includes(o)).join("+") || "format" });
    } else {
      const { person, kind } = neg!;
      const vb = render(r, person, { script: true, spelling: true, keepInitial: keep });
      out.push({ a: va.text, b: vb.text, same: 0, kind });
    }
  }
  return out;
}
