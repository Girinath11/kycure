// Cross-checks one person's documents against each other and against the facts that
// payments through Aadhaar (DBT) depend on. Every problem comes with where to fix it.
// Text is produced by the app from the issue kind and params, so this file stays
// language-neutral.
import { matchNames, type MatchResult } from "./names.js";
import type { DocType, Fields } from "./extract.js";

export type Doc = { id: string; type: DocType; fields: Fields };
export type YesNo = "yes" | "no" | "unknown";
export type Answers = {
  mobileLinked?: YesNo; // is a working mobile number linked to Aadhaar?
  bankSeeded?: YesNo; // does myAadhaar / NPCI show a bank account as seeded for DBT?
  seededBankIsThis?: YesNo; // is the seeded account the one in the passbook?
  accountActive?: YesNo; // used (any deposit/withdrawal) in the last 12 months?
  ekycDone?: YesNo; // for PM-KISAN and similar schemes
};
export type Person = { id: string; label: string; docs: Doc[]; answers: Answers };

export type Severity = "ok" | "info" | "low" | "medium" | "high" | "critical";
export type Where = "bank" | "aadhaar_centre" | "csc" | "pan_service" | "taluk_office" | "election_office" | "ration_office" | "online";
export type IssueKind =
  | "no_aadhaar" | "name_ok" | "name_format" | "name_differs" | "name_unsure" | "name_different_person"
  | "dob_mismatch" | "dob_year_only" | "dob_year_mismatch" | "gender_mismatch" | "father_differs"
  | "mobile_not_linked" | "bank_not_seeded" | "seeded_other_account" | "account_inactive" | "ekyc_pending"
  | "unknown_mobile" | "unknown_seeding";

export type Issue = {
  kind: IssueKind;
  severity: Severity;
  docIds: string[];
  params: Record<string, string | number>;
  match?: MatchResult;
  fix?: { where: Where[]; fixDoc?: string; carry: string[] };
};

const WHERE_FOR: Record<DocType, Where> = {
  aadhaar: "aadhaar_centre", pan: "pan_service", bank: "bank", voter: "election_office", ration: "ration_office", land: "taluk_office", status: "online", other: "online",
};

const SEV_RANK: Record<Severity, number> = { ok: 0, info: 1, low: 2, medium: 3, high: 4, critical: 5 };
export const worst = (issues: Issue[]): Severity => issues.reduce<Severity>((w, i) => (SEV_RANK[i.severity] > SEV_RANK[w] ? i.severity : w), "ok");

export function checkPerson(p: Person): Issue[] {
  const issues: Issue[] = [];
  const aadhaar = p.docs.find((d) => d.type === "aadhaar");
  const others = p.docs.filter((d) => d !== aadhaar && d.type !== "status");
  if (!aadhaar) issues.push({ kind: "no_aadhaar", severity: "info", docIds: [], params: {} });

  if (aadhaar) {
    const refName = aadhaar.fields.name ?? aadhaar.fields.nameLocal;
    for (const d of others) {
      const name = d.fields.name ?? d.fields.nameLocal;
      if (refName && name) {
        const m = matchNames(refName, name);
        const params = { docType: d.type, aadhaarName: refName, docName: name };
        const fix = { where: [WHERE_FOR[d.type]], fixDoc: d.type, carry: ["aadhaar_copy", "doc_original:" + d.type, "photo"] };
        if (m.verdict === "exact") issues.push({ kind: "name_ok", severity: "ok", docIds: [aadhaar.id, d.id], params, match: m });
        else if (m.verdict === "format_only") issues.push({ kind: "name_format", severity: "low", docIds: [aadhaar.id, d.id], params, match: m });
        else if (m.verdict === "same_person_differs") {
          // an expanded or missing initial is less likely to fail a match than a spelling change
          const mild = m.diffs.every((x) => ["format", "script", "order", "initial_expanded", "missing_initial"].includes(x.kind));
          issues.push({ kind: "name_differs", severity: mild ? "medium" : "high", docIds: [aadhaar.id, d.id], params, match: m, fix });
        }
        else if (m.verdict === "unsure") issues.push({ kind: "name_unsure", severity: "high", docIds: [aadhaar.id, d.id], params, match: m, fix });
        else issues.push({ kind: "name_different_person", severity: "critical", docIds: [aadhaar.id, d.id], params, match: m, fix });
      }
      // date of birth
      const a = aadhaar.fields, f = d.fields;
      if (f.dob && a.dob && f.dob !== a.dob) {
        issues.push({ kind: "dob_mismatch", severity: "high", docIds: [aadhaar.id, d.id], params: { docType: d.type, aadhaarDob: a.dob, docDob: f.dob },
          fix: { where: [WHERE_FOR[d.type], "aadhaar_centre"], carry: ["birth_proof", "aadhaar_copy"] } });
      } else if (f.dob && !a.dob && a.yob) {
        const y = +f.dob.slice(0, 4);
        if (y !== a.yob) issues.push({ kind: "dob_year_mismatch", severity: "high", docIds: [aadhaar.id, d.id], params: { docType: d.type, aadhaarYob: a.yob, docDob: f.dob },
          fix: { where: ["aadhaar_centre"], carry: ["birth_proof"] } });
        else issues.push({ kind: "dob_year_only", severity: "medium", docIds: [aadhaar.id, d.id], params: { docType: d.type, aadhaarYob: a.yob, docDob: f.dob },
          fix: { where: ["aadhaar_centre"], carry: ["birth_proof"] } });
      }
      if (f.gender && a.gender && f.gender !== a.gender)
        issues.push({ kind: "gender_mismatch", severity: "high", docIds: [aadhaar.id, d.id], params: { docType: d.type, aadhaarGender: a.gender, docGender: f.gender },
          fix: { where: [WHERE_FOR[d.type]], carry: ["aadhaar_copy"] } });
    }
  }
  // father's name across documents that print it
  const withFather = p.docs.filter((d) => d.fields.fatherName);
  for (let i = 0; i + 1 < withFather.length; i++) {
    const x = withFather[i], y = withFather[i + 1];
    const m = matchNames(x.fields.fatherName!, y.fields.fatherName!);
    if (m.verdict !== "exact" && m.verdict !== "format_only")
      issues.push({ kind: "father_differs", severity: "low", docIds: [x.id, y.id], params: { a: x.fields.fatherName!, b: y.fields.fatherName!, typeA: x.type, typeB: y.type }, match: m });
  }

  // facts the person answers
  const ans = p.answers;
  if (ans.mobileLinked === "no") issues.push({ kind: "mobile_not_linked", severity: "high", docIds: [], params: {}, fix: { where: ["aadhaar_centre"], carry: ["aadhaar_original", "mobile_phone"] } });
  if (ans.mobileLinked === "unknown" || ans.mobileLinked === undefined) issues.push({ kind: "unknown_mobile", severity: "info", docIds: [], params: {} });
  if (ans.bankSeeded === "no") issues.push({ kind: "bank_not_seeded", severity: "critical", docIds: [], params: {}, fix: { where: ["bank"], carry: ["aadhaar_copy", "passbook", "npci_consent_form"] } });
  if (ans.bankSeeded === "yes" && ans.seededBankIsThis === "no") issues.push({ kind: "seeded_other_account", severity: "high", docIds: [], params: {}, fix: { where: ["bank"], carry: ["aadhaar_copy", "passbook", "npci_consent_form"] } });
  if (ans.bankSeeded === "unknown" || ans.bankSeeded === undefined) issues.push({ kind: "unknown_seeding", severity: "info", docIds: [], params: {} });
  if (ans.accountActive === "no") issues.push({ kind: "account_inactive", severity: "high", docIds: [], params: {}, fix: { where: ["bank"], carry: ["aadhaar_copy", "passbook", "photo"] } });
  if (ans.ekycDone === "no") issues.push({ kind: "ekyc_pending", severity: "high", docIds: [], params: {}, fix: { where: ["online", "csc"], carry: ["aadhaar_original", "mobile_phone"] } });

  return issues.sort((x, y) => SEV_RANK[y.severity] - SEV_RANK[x.severity]);
}

/** 0-100: how ready this person's papers are for a direct benefit transfer. */
export function readinessScore(issues: Issue[]): number {
  // Each problem removes a share of what is left, so many small problems never reach zero
  // and one critical problem always weighs more than one high problem.
  const cost: Record<Severity, number> = { ok: 0, info: 0.02, low: 0.05, medium: 0.12, high: 0.25, critical: 0.45 };
  return Math.round(100 * issues.reduce((s, i) => s * (1 - cost[i.severity]), 1));
}
