// Reads the text that OCR found on a document photo: decides what kind of document it is
// and pulls out the fields that government payments compare (name, date of birth, gender,
// father's name). Identity numbers are masked here and never kept in full.

export type DocType = "aadhaar" | "pan" | "bank" | "voter" | "ration" | "land" | "status" | "other";
export type Gender = "male" | "female" | "transgender";
export type Fields = {
  name?: string;
  nameLocal?: string; // the name in Tamil or Hindi script, when printed
  dob?: string; // YYYY-MM-DD
  yob?: number; // when only the year of birth is printed
  gender?: Gender;
  fatherName?: string;
  idLast4?: string; // last 4 digits of Aadhaar / account / EPIC, for the user to recognise the document
  ifsc?: string;
};
export type Extraction = { type: DocType; confidence: number; fields: Fields; maskedText: string };

const SIGNALS: Record<Exclude<DocType, "other">, (string | RegExp)[]> = {
  aadhaar: ["aadhaar", "aadhar", "आधार", "ஆதார்", "unique identification", "uidai", "enrolment no", "vid :", "your aadhaar no", /\b\d{4}\s\d{4}\s\d{4}\b/, "mera aadhaar"],
  pan: ["income tax department", "permanent account number", "आयकर विभाग", /\b[A-Z]{5}\d{4}[A-Z]\b/],
  bank: ["passbook", "ifsc", "a/c no", "account no", "account number", "cif", "branch", "savings", "bank", "customer id", /\b[A-Z]{4}0[A-Z0-9]{6}\b/],
  voter: ["election commission", "elector", "epic", "निर्वाचन", "தேர்தல்", "voter", /\b[A-Z]{3}\d{7}\b/],
  ration: ["family card", "ration card", "smart card", "குடும்ப அட்டை", "राशन कार्ड", "family head", "குடும்பத் தலைவர்", "pds"],
  land: ["patta", "chitta", "பட்டா", "சிட்டா", "survey no", "khasra", "khatauni", "land record", "adangal", "pattadar"],
  status: ["beneficiary status", "payment status", "ekyc", "e-kyc", "npci", "seeding", "pfms", "fto", "installment", "instalment", "rejected", "payment failed", "dbt", "know your status"],
};

export function classify(text: string): { type: DocType; confidence: number } {
  const low = text.toLowerCase();
  const scores = Object.entries(SIGNALS).map(([type, sigs]) => {
    let s = 0;
    for (const sig of sigs) {
      if (typeof sig === "string") { if (low.includes(sig)) s += sig.length > 6 ? 2 : 1; }
      else if (sig.test(text)) s += 2;
    }
    return { type: type as DocType, s };
  }).sort((a, b) => b.s - a.s);
  const [top, second] = scores;
  if (top.s < 2) return { type: "other", confidence: 0.3 };
  const confidence = Math.min(0.99, 0.5 + 0.1 * top.s - 0.08 * (second?.s ?? 0));
  return { type: top.type, confidence: Math.max(0.35, confidence) };
}

// ---------- masking ----------
export function maskText(text: string): string {
  return text
    .replace(/\b(\d{4})\s?(\d{4})\s?(\d{4})\s?(\d{4})\b/g, (_m, _a, _b, _c, d) => `XXXX XXXX XXXX ${d}`) // 16-digit VID
    .replace(/\b(\d{4})\s?(\d{4})\s?(\d{4})\b/g, (_m, _a, _b, c) => `XXXX XXXX ${c}`) // Aadhaar
    .replace(/\b\d[\d ]{7,24}\d\b/g, (m) => { // bank account numbers, also when OCR adds spaces
      const n = m.replace(/\D/g, "").length;
      if (n < 9) return m;
      let keep = 4;
      return m.split("").reverse().map((c) => (/\d/.test(c) ? (keep-- > 0 ? c : "X") : c)).reverse().join("");
    })
    .replace(/(?<![A-Z])[A-Z]{5}\d{4}[A-Z](?![A-Z])/g, (m) => "XXXXXX" + m.slice(-4)) // PAN
    .replace(/(?<![A-Z])[A-Z]{3}\d{7}(?!\d)/g, (m) => "XXXXXX" + m.slice(-4)); // voter ID (EPIC)
}

// ---------- helpers ----------
const LATIN_NAME = /^[A-Za-z][A-Za-z .'\-]{1,45}$/;
const NOT_NAME = /(specimen|document|government|india|income|department|account|number|permanent|card|date|birth|male|female|address|signature|father|husband|name|valid|issue|bank|branch|ifsc|dob|year|authority|aadhaar|election|commission|elector|identity|download|enrol|help|www|gov|tax|passbook|customer|savings|smart|family|ration|status|vid)/i;

const pad = (n: number) => String(n).padStart(2, "0");
export function parseDate(s: string): string | undefined {
  const m = s.match(/\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})\b/);
  if (!m) return undefined;
  const d = +m[1], mo = +m[2], y = +m[3];
  if (d < 1 || d > 31 || mo < 1 || mo > 12 || y < 1900 || y > 2100) return undefined;
  return `${y}-${pad(mo)}-${pad(d)}`;
}
export function parseGender(s: string): Gender | undefined {
  const low = s.toLowerCase();
  if (/\b(transgender|third gender)\b|திருநங்கை|ट्रांसजेंडर/.test(low)) return "transgender";
  if (/\bfemale\b|பெண்|महिला|स्त्री/.test(low)) return "female";
  if (/\bmale\b|ஆண்|पुरुष/.test(low)) return "male";
  const m = low.match(/\b(sex|gender)\s*[:\-/]?\s*([mf])\b/);
  if (m) return m[2] === "f" ? "female" : "male";
  return undefined;
}
function valueAfterLabel(lines: string[], label: RegExp): string | undefined {
  for (let i = 0; i < lines.length; i++) {
    if (!label.test(lines[i])) continue;
    const after = lines[i].replace(/^.*?[:：]\s*/, "");
    const sameLine = after !== lines[i] ? after.trim() : lines[i].replace(label, "").replace(/^[\s:/\-.]+/, "").trim();
    const nameLike = (v?: string) => !!v && /[A-Za-z\u0b80-\u0bff\u0900-\u097f]{2}/.test(v) && !NOT_NAME.test(v) && !/\d{3,}|\b(no|a\/c|alc)\b/i.test(v);
    if (nameLike(sameLine)) return sameLine;
    const next = lines[i + 1]?.trim();
    if (nameLike(next)) return next;
  }
  return undefined;
}
// OCR often reads the letters of a name as look-alike digits: "Ganesan 5" -> "Ganesan S".
const DIGIT_AS_LETTER: Record<string, string> = { "0": "O", "1": "I", "5": "S", "8": "B", "6": "G", "2": "Z" };
export function fixNameDigits(s: string): string {
  s = s.replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966));
  return s.split(/(\s+)/).map((w) => (/[A-Za-z]/.test(w) || /^\d$/.test(w) ? w.replace(/[012568]/g, (d) => DIGIT_AS_LETTER[d]) : w)).join("");
}
const isLocal = (s: string) => /[\u0b80-\u0bff\u0900-\u097f]/.test(s);
const cleanName = (s?: string) => (s ? fixNameDigits(s.replace(/[|_~*]+/g, "").replace(/\s+/g, " ").trim()) : undefined) || undefined;

// ---------- per document ----------
function aadhaarFields(lines: string[]): Fields {
  const f: Fields = {};
  let dobIdx = lines.findIndex((l) => /(dob|d\.o\.b|d0b|date of birth|birth|जन्म|பிறந்த)/i.test(l));
  if (dobIdx < 0) dobIdx = lines.findIndex((l) => parseDate(l)); // label misread, e.g. "008: 20/09/1996"
  const joined = lines.join("\n");
  const date = dobIdx >= 0 ? parseDate(lines[dobIdx]) : parseDate(joined);
  if (date) f.dob = date;
  else {
    const y = joined.match(/(year of birth|yob|जन्म वर्ष|பிறந்த ஆண்டு)\s*[:\-]?\s*(\d{4})/i);
    if (y) f.yob = +y[2];
  }
  f.gender = parseGender(joined);
  // The English name is printed just above the date-of-birth line; the local-script name above it.
  if (dobIdx > 0) {
    for (let i = dobIdx - 1; i >= Math.max(0, dobIdx - 4); i--) {
      // drop a stray single Tamil/Hindi character OCR adds after an English name ("Selvi ௩")
      const raw = lines[i].trim();
      const l = /[A-Za-z]{3}/.test(raw) ? fixNameDigits(raw.replace(/\s+[^\sA-Za-z0-9]$/, "").replace(/[௦-௯]/g, "")) : raw;
      if (!f.name && LATIN_NAME.test(l) && !NOT_NAME.test(l)) { f.name = l; continue; }
      if (f.name && !f.nameLocal && isLocal(l) && !/(भारत|सरकार|இந்திய|அரசு)/.test(l)) { f.nameLocal = l; break; }
    }
  }
  if (!f.name) f.name = lines.map((l) => l.trim()).find((l) => LATIN_NAME.test(l) && !NOT_NAME.test(l) && l.split(" ").length <= 5);
  const num = joined.match(/\b\d{4}\s?\d{4}\s?(\d{4})\b/);
  if (num) f.idLast4 = num[1];
  const rel = joined.match(/\b(?:S\/O|D\/O|W\/O|C\/O)\s*[:,]?\s*([A-Za-z .]{3,40})/i);
  if (rel) f.fatherName = cleanName(rel[1].split(/,|\n/)[0]);
  return f;
}

function panFields(lines: string[]): Fields {
  const f: Fields = {};
  const joined = lines.join("\n");
  f.name = valueAfterLabel(lines, /^(?!.*father).*\b(name|नाम)\b/i);
  f.fatherName = valueAfterLabel(lines, /(father'?s name|पिता का नाम)/i);
  if (!f.name) {
    // old PAN layout: name, then father's name, then date of birth, below the header
    const names = lines.map((l) => l.trim()).filter((l) => /^[A-Z][A-Z .]{2,45}$/.test(l) && !NOT_NAME.test(l));
    f.name = names[0]; f.fatherName = f.fatherName ?? names[1];
  }
  f.dob = parseDate(joined);
  const pan = joined.match(/\b[A-Z]{5}\d{4}[A-Z]\b/);
  if (pan) f.idLast4 = pan[0].slice(-4);
  return f;
}

function bankFields(lines: string[]): Fields {
  const f: Fields = {};
  const joined = lines.join("\n");
  f.name = valueAfterLabel(lines, /(customer name|account holder|a\/c holder|name of (the )?account|^\s*name\b|\bname\s*[:：]|खाताधारक|பெயர்)/i);
  const ifsc = joined.match(/\b[A-Z]{4}0[A-Z0-9]{6}\b/);
  if (ifsc) f.ifsc = ifsc[0];
  const acc = joined.match(/(?:a\/c|account)\s*(?:no|number)?\.?\s*[:\-]?\s*(\d{9,18})/i) ?? joined.match(/\b(\d{9,18})\b/);
  if (acc) f.idLast4 = acc[1].slice(-4);
  const dob = joined.match(/(dob|date of birth)[^\n]*/i);
  if (dob) f.dob = parseDate(dob[0]);
  return f;
}

function voterFields(lines: string[]): Fields {
  const f: Fields = {};
  const joined = lines.join("\n");
  f.name = valueAfterLabel(lines, /(elector'?s name|^\s*name\b|^\s*n[a-z]{1,3}e\s*:|निर्वाचक का नाम|வாக்காளர் பெயர்|^\s*பெயர்)/i);
  f.fatherName = valueAfterLabel(lines, /(father'?s name|husband'?s name|पिता का नाम|पति का नाम|தந்தை|கணவர்)/i);
  f.gender = parseGender(joined);
  f.dob = parseDate(joined);
  if (!f.dob) { const y = joined.match(/year of birth\s*[:\-]?\s*(\d{4})/i); if (y) f.yob = +y[1]; }
  const epic = joined.match(/\b[A-Z]{3}\d{7}\b/);
  if (epic) f.idLast4 = epic[0].slice(-4);
  return f;
}

function genericFields(lines: string[], label: RegExp): Fields {
  const joined = lines.join("\n");
  return { name: valueAfterLabel(lines, label), dob: parseDate(joined), gender: parseGender(joined) };
}

export function extract(ocrText: string): Extraction {
  ocrText = ocrText.replace(/[\u200b-\u200d\ufeff]/g, "");
  // table borders and stray marks at the edges of lines are dropped
  const lines = ocrText.split(/\r?\n/).map((l) => l.replace(/^[\s|¦!:;,.'"`]+|[\s|¦!;,'"`]+$/g, "").replace(/\s+/g, " ").trim()).filter(Boolean);
  const { type, confidence } = classify(ocrText);
  let fields: Fields = {};
  if (type === "aadhaar") fields = aadhaarFields(lines);
  else if (type === "pan") fields = panFields(lines);
  else if (type === "bank") fields = bankFields(lines);
  else if (type === "voter") fields = voterFields(lines);
  else if (type === "ration") fields = genericFields(lines, /(family head|head of (the )?family|name of (the )?head|குடும்பத் தலைவர்|^\s*name\b|मुखिया)/i);
  else if (type === "land") fields = genericFields(lines, /(pattadar|owner|pattadhar|பட்டாதாரர்|உரிமையாளர்|^\s*name\b|खातेदार)/i);
  for (const k of ["name", "fatherName", "nameLocal"] as const) {
    let v = cleanName(fields[k]);
    if (v && k !== "nameLocal" && isLocal(v) && /[A-Za-z]{3}/.test(v)) v = v.replace(/[\u0b80-\u0bff\u0900-\u097f]+/g, "").replace(/\s*\/\s*/g, " ").trim();
    if (v) fields[k] = v; else delete fields[k];
  }
  if (fields.name && isLocal(fields.name) && !fields.nameLocal) { fields.nameLocal = fields.name; }
  for (const k of Object.keys(fields) as (keyof Fields)[]) if (fields[k] === undefined) delete fields[k];
  return { type, confidence, fields, maskedText: maskText(ocrText) };
}
