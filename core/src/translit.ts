// Indian scripts to Latin letters, tuned for how names are usually written in English.
// Tamil and Devanagari (Hindi, Marathi) are covered. The output does not have to be
// a perfect transliteration: the name matcher compares phonetic keys that already
// merge sounds such as k/g, t/d and p/b, which Tamil script does not separate.

const TA_VOWELS: Record<string, string> = {
  "அ": "a", "ஆ": "aa", "இ": "i", "ஈ": "ee", "உ": "u", "ஊ": "oo",
  "எ": "e", "ஏ": "e", "ஐ": "ai", "ஒ": "o", "ஓ": "o", "ஔ": "au",
};
const TA_CONS: Record<string, string> = {
  "க": "k", "ங": "n", "ச": "s", "ஞ": "nj", "ட": "t", "ண": "n", "த": "th", "ந": "n",
  "ப": "p", "ம": "m", "ய": "y", "ர": "r", "ல": "l", "வ": "v", "ழ": "zh", "ள": "l",
  "ற": "r", "ன": "n", "ஜ": "j", "ஷ": "sh", "ஸ": "s", "ஹ": "h",
};
const TA_SIGNS: Record<string, string> = {
  "ா": "a", "ி": "i", "ீ": "ee", "ு": "u", "ூ": "oo", "ெ": "e", "ே": "e",
  "ை": "ai", "ொ": "o", "ோ": "o", "ௌ": "au",
};
const TA_VIRAMA = "்";

// In names written in English, Tamil stops are usually voiced between vowels
// and after nasals: முருகன் -> Murugan, கந்தன் -> Kandan, பாண்டியன் -> Pandiyan.
const TA_VOICED: Record<string, string> = { k: "g", t: "d", th: "dh", p: "b", s: "s" };

const DV_VOWELS: Record<string, string> = {
  "अ": "a", "आ": "aa", "इ": "i", "ई": "ee", "उ": "u", "ऊ": "oo", "ऋ": "ri",
  "ए": "e", "ऐ": "ai", "ओ": "o", "औ": "au",
};
const DV_CONS: Record<string, string> = {
  "क": "k", "ख": "kh", "ग": "g", "घ": "gh", "ङ": "n", "च": "ch", "छ": "chh", "ज": "j",
  "झ": "jh", "ञ": "n", "ट": "t", "ठ": "th", "ड": "d", "ढ": "dh", "ण": "n", "त": "t",
  "थ": "th", "द": "d", "ध": "dh", "न": "n", "प": "p", "फ": "ph", "ब": "b", "भ": "bh",
  "म": "m", "य": "y", "र": "r", "ल": "l", "व": "v", "श": "sh", "ष": "sh", "स": "s",
  "ह": "h", "ळ": "l", "क़": "q", "ख़": "kh", "ग़": "g", "ज़": "z", "ड़": "r", "ढ़": "rh", "फ़": "f",
};
const DV_SIGNS: Record<string, string> = {
  "ा": "aa", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo", "ृ": "ri", "े": "e",
  "ै": "ai", "ो": "o", "ौ": "au", "ॉ": "o",
};
const DV_VIRAMA = "्";
const DV_NASAL = new Set(["ं", "ँ"]);
const NUKTA = "़";

export type Script = "latin" | "tamil" | "devanagari" | "other";

export function detectScript(s: string): Script {
  let ta = 0, dv = 0, la = 0;
  for (const ch of s) {
    const c = ch.codePointAt(0)!;
    if (c >= 0x0b80 && c <= 0x0bff) ta++;
    else if (c >= 0x0900 && c <= 0x097f) dv++;
    else if (/[a-z]/i.test(ch)) la++;
  }
  if (ta === 0 && dv === 0) return la > 0 ? "latin" : "other";
  return ta >= dv ? "tamil" : "devanagari";
}

function tamilWord(w: string): string {
  const chars = [...w];
  let out = "";
  let prevWasVowelSound = false;
  let prevNasal = false;
  let afterStop = false;
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (TA_VOWELS[ch]) { out += TA_VOWELS[ch]; prevWasVowelSound = true; prevNasal = false; continue; }
    if (ch === "ஃ") { out += "h"; continue; }
    let cons = TA_CONS[ch];
    if (cons === undefined) { if (/[a-z0-9]/i.test(ch)) out += ch.toLowerCase(); continue; }
    // க்ஷ -> ksh
    if (ch === "க" && chars[i + 1] === TA_VIRAMA && chars[i + 2] === "ஷ") { cons = "ksh"; i += 2; }
    const next = chars[i + 1];
    const doubled = next === TA_VIRAMA && chars[i + 2] === ch; // geminate, e.g. ட்ட
    const coda = next === TA_VIRAMA && !doubled; // consonant closing a syllable is not voiced
    if (!doubled && !coda && (prevWasVowelSound || prevNasal) && TA_VOICED[cons] !== undefined && i > 0) cons = TA_VOICED[cons];
    if (ch === "ச" && i === 0) cons = "s";
    if (ch === "ச" && afterStop) cons = "ch"; // ட்ச -> tch (Meenatchi)
    if (doubled) cons = ch === "ற" ? "tr" : ch === "ட" ? "tt" : ch === "ச" ? "ch" : ch === "த" ? "th" : cons + cons.slice(-1);
    if (next === TA_VIRAMA) {
      out += cons;
      if (doubled) i += 2; else i += 1;
      prevNasal = ["ng", "nj", "n", "m"].includes(cons);
      afterStop = ["t", "tt", "k", "p", "r"].includes(cons);
      prevWasVowelSound = false;
      if (doubled) {
        // the geminate's second consonant carries the vowel
        const after = chars[i + 1];
        if (TA_SIGNS[after]) { out += TA_SIGNS[after]; i++; } else out += "a";
        prevWasVowelSound = true; prevNasal = false;
      }
      continue;
    }
    out += cons;
    if (TA_SIGNS[next]) { out += TA_SIGNS[next]; i++; } else out += "a";
    prevWasVowelSound = true;
    prevNasal = false;
    afterStop = false;
  }
  return out;
}

function devanagariWord(w: string): string {
  const chars = [...w.normalize("NFC")];
  const parts: { s: string; inherent: boolean }[] = [];
  for (let i = 0; i < chars.length; i++) {
    let ch = chars[i];
    if (chars[i + 1] === NUKTA) { ch = ch + NUKTA; i++; }
    if (DV_VOWELS[ch]) { parts.push({ s: DV_VOWELS[ch], inherent: false }); continue; }
    if (DV_NASAL.has(ch)) { parts.push({ s: "n", inherent: false }); continue; }
    if (ch === "ः") { parts.push({ s: "h", inherent: false }); continue; }
    const cons = DV_CONS[ch];
    if (cons === undefined) { if (/[a-z0-9]/i.test(ch)) parts.push({ s: ch.toLowerCase(), inherent: false }); continue; }
    const next = chars[i + 1];
    if (next === DV_VIRAMA) { parts.push({ s: cons, inherent: false }); i++; continue; }
    if (DV_SIGNS[next]) { parts.push({ s: cons + DV_SIGNS[next], inherent: false }); i++; continue; }
    parts.push({ s: cons + "a", inherent: true });
  }
  // Schwa deletion: the inherent "a" of the last consonant is not pronounced (राम -> ram).
  const last = parts[parts.length - 1];
  if (last && last.inherent && parts.length > 1) last.s = last.s.slice(0, -1);
  return parts.map((p) => p.s).join("");
}

/** Converts a name in Tamil or Devanagari script to Latin letters; Latin text passes through lower-cased. */
export function toLatin(s: string): string {
  const script = detectScript(s);
  const words = s.split(/[\s.,]+/).filter(Boolean);
  if (script === "tamil") return words.map((w) => (detectScript(w) === "tamil" ? tamilWord(w) : w.toLowerCase())).join(" ");
  if (script === "devanagari") return words.map((w) => (detectScript(w) === "devanagari" ? devanagariWord(w) : w.toLowerCase())).join(" ");
  return s.toLowerCase();
}
