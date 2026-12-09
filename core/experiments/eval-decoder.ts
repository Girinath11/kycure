// Status Decoder on messages written differently from its patterns, plus the same messages
// with OCR-style typos. Baseline: look for any pattern phrase as an exact substring.
//   npx tsx experiments/eval-decoder.ts
import { writeFileSync, mkdirSync } from "node:fs";
import { decode, ENTRIES, DECODE_THRESHOLD } from "../src/decoder.js";
import { makeRng } from "../src/nn.js";

const CASES: [string, string][] = [
  ["Payment Failed - Reason: Aadhaar Number is not seeded with NPCI", "not_seeded"],
  ["Aadhaar is not mapped with any bank account in NPCI", "not_seeded"],
  ["Status: Not Enabled for DBT", "not_seeded"],
  ["Your bank account is not linked with Aadhaar for DBT", "not_seeded"],
  ["NPCI Seeding Status : Inactive", "not_seeded"],
  ["Beneficiary Name does not match with Aadhaar", "name_mismatch"],
  ["Name as per bank and name as per Aadhaar are different", "name_mismatch"],
  ["Rejected: Name Mismatch in Bank Account", "name_mismatch"],
  ["Name validation failed at PFMS", "name_mismatch"],
  ["आधार और बैंक में नाम मेल नहीं खाता", "name_mismatch"],
  ["ஆதார் மற்றும் வங்கியில் பெயர் பொருந்தவில்லை", "name_mismatch"],
  ["eKYC Status : Not Done", "ekyc_pending"],
  ["Please complete e-KYC to receive next installment", "ekyc_pending"],
  ["KYC pending for this beneficiary", "ekyc_pending"],
  ["ई-केवाईसी पूरा नहीं हुआ है", "ekyc_pending"],
  ["OTP was not received on my mobile", "auth_failed"],
  ["Aadhaar authentication failed. Mobile not linked", "auth_failed"],
  ["Biometric authentication mismatch at CSC", "auth_failed"],
  ["Demographic authentication failed (name/gender)", "auth_failed"],
  ["Transaction rejected - Account Closed", "account_problem"],
  ["Invalid Account Number / IFSC", "account_problem"],
  ["Account is frozen by the bank", "account_problem"],
  ["Credit failed: account inoperative due to no transactions", "account_problem"],
  ["Bank account validation failed", "account_problem"],
  ["Aadhaar number is inactive", "aadhaar_inactive"],
  ["Your Aadhaar has been deactivated", "aadhaar_inactive"],
  ["Land Seeding Status: No", "land_seeding"],
  ["Land records not verified by state", "land_seeding"],
  ["Pending for approval by State Government", "pending_approval"],
  ["Application under verification at district level", "pending_approval"],
  ["Awaiting approval from Block officer", "pending_approval"],
  ["FTO Generated: Yes, Payment processed", "in_process"],
  ["RFT Signed by State: Yes", "in_process"],
  ["Payment sent to bank, under process", "in_process"],
  ["Payment success but money not received in account", "other_account"],
  ["Amount credited to another bank account", "other_account"],
  ["Rejected - Income Tax Payee", "ineligible"],
  ["Not eligible: government employee", "ineligible"],
  ["Duplicate Aadhaar - already registered", "duplicate"],
  ["This Aadhaar is already used by another beneficiary", "duplicate"],
  ["Date of birth does not match Aadhaar", "dob_gender"],
  ["Gender mismatch between records", "dob_gender"],
];
const UNRELATED = ["Welcome to the portal", "Click here to download the form", "Your registration number is 12345", "Thank you for visiting", "Select your state and district", "Login with mobile number"];

const r = makeRng(5);
function typos(s: string) {
  const chars = [...s]; const n = Math.max(1, Math.round(chars.length * 0.06));
  for (let k = 0; k < n; k++) {
    const i = Math.floor(r.next() * chars.length); const op = r.next();
    if (!/[a-z]/i.test(chars[i])) continue;
    if (op < 0.4) chars.splice(i, 1);
    else if (op < 0.7) chars[i] = ({ a: "e", e: "a", i: "l", l: "1", o: "0", s: "5", n: "m", m: "n", d: "cl", t: "f", r: "n" } as Record<string, string>)[chars[i].toLowerCase()] ?? chars[i];
    else chars.splice(i, 0, chars[i]);
  }
  return chars.join("");
}
const baseline = (s: string) => {
  const low = s.toLowerCase();
  const hit = ENTRIES.find((e) => e.patterns.some((p) => low.includes(p.toLowerCase())));
  return hit?.id ?? null;
};
const ours = (s: string) => { const d = decode(s)[0]; return d.score >= DECODE_THRESHOLD ? d.entry.id : null; };

function score(set: [string, string][], f: (s: string) => string | null) {
  const top1 = set.filter(([s, id]) => f(s) === id).length;
  return { top1, n: set.length };
}
const typoSet = CASES.map(([s, id]) => [typos(s), id] as [string, string]);
const top3 = (set: [string, string][]) => set.filter(([s, id]) => decode(s).filter((d) => d.score >= DECODE_THRESHOLD).some((d) => d.entry.id === id)).length;
const result = {
  clean: { baseline: score(CASES, baseline), ours: score(CASES, ours), oursTop3: top3(CASES) },
  typos: { baseline: score(typoSet, baseline), ours: score(typoSet, ours), oursTop3: top3(typoSet) },
  unrelatedRejected: { baseline: UNRELATED.filter((s) => baseline(s) === null).length, ours: UNRELATED.filter((s) => ours(s) === null).length, n: UNRELATED.length },
  misses: [...CASES, ...typoSet].filter(([s, id]) => ours(s) !== id).map(([s, id]) => ({ s, want: id, got: ours(s) })),
};
mkdirSync(new URL("./results/", import.meta.url), { recursive: true });
writeFileSync(new URL("./results/decoder.json", import.meta.url), JSON.stringify(result, null, 1));
console.log(JSON.stringify({ clean: result.clean, typos: result.typos, unrelated: result.unrelatedRejected }, null, 0));
for (const m of result.misses) console.log("MISS", m.want, "<-", m.got, "|", m.s);
