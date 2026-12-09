import { describe, it, expect } from "vitest";
import { matchNames, toLatin, extract, maskText, checkPerson, decode, DECODE_THRESHOLD, letter, looseKey } from "../src/index.js";

describe("transliteration", () => {
  it("writes Tamil and Hindi names the way they are spelled in English", () => {
    expect(toLatin("முருகன்")).toBe("murugan");
    expect(toLatin("மீனாட்சி")).toBe("meenatchi");
    expect(toLatin("राजेश")).toBe("raajesh");
  });
  it("merges common spelling variants in the phonetic key", () => {
    expect(looseKey("ramasamy")).toBe(looseKey("ramaswamy"));
    expect(looseKey("lakshmi")).toBe(looseKey("latchumi"));
    expect(looseKey("pandiyan")).toBe(looseKey("pandian"));
  });
});

describe("NaamMatch", () => {
  it("treats initial position and case as format only", () => {
    expect(matchNames("K. Murugan", "MURUGAN K").verdict).toBe("format_only");
  });
  it("flags a different father's initial as a different person", () => {
    expect(matchNames("K. Murugan", "S. Murugan").verdict).toBe("different_person");
  });
  it("recognises spelling variants and expanded initials as the same person", () => {
    for (const [a, b] of [["P. Ramasamy", "Ramaswamy P"], ["K. Murugan", "Murugan Kandasamy"], ["Rama Krishnan", "Ramakrishnan"], ["லட்சுமி", "Lakshmi"]]) {
      const r = matchNames(a, b);
      expect(r.probability, `${a} / ${b}`).toBeGreaterThan(0.7);
      expect(r.verdict).not.toBe("exact");
    }
  });
  it("keeps confusable names apart", () => {
    for (const [a, b] of [["Murugan", "Muruganandam"], ["Priya S", "Priyanka S"], ["Selvi M", "Selvam M"]]) expect(matchNames(a, b).probability, `${a} / ${b}`).toBeLessThan(0.35);
  });
  it("explains what differs", () => {
    const kinds = matchNames("Rajesh Kumar Sharma", "Rajesh Sharma").diffs.map((d) => d.kind);
    expect(kinds).toContain("missing_word");
  });
});

const AADHAAR = `भारत सरकार
Government of India
முருகன் க
Murugan K
DOB: 14/06/1982
MALE / ஆண்
4821 7734 9012
आधार - आम आदमी का अधिकार`;
const PASSBOOK = `STATE BANK OF INDIA
Branch: Pollachi
IFSC: SBIN0001234
Customer Name: K MURUGESAN
A/c No: 30212345678
CIF No: 8123456789`;
const PAN = `INCOME TAX DEPARTMENT GOVT. OF INDIA
Permanent Account Number Card
ABCDE1234F
नाम / Name
MURUGAN KANDASAMY
पिता का नाम / Father's Name
KANDASAMY
जन्म की तारीख / Date of Birth
14/06/1983`;

describe("document reading", () => {
  it("reads an Aadhaar card and masks the number", () => {
    const e = extract(AADHAAR);
    expect(e.type).toBe("aadhaar");
    expect(e.fields).toMatchObject({ name: "Murugan K", dob: "1982-06-14", gender: "male", idLast4: "9012" });
    expect(e.fields.nameLocal).toBe("முருகன் க");
    expect(e.maskedText).not.toContain("4821");
  });
  it("reads a passbook", () => {
    const e = extract(PASSBOOK);
    expect(e.type).toBe("bank");
    expect(e.fields).toMatchObject({ name: "K MURUGESAN", ifsc: "SBIN0001234", idLast4: "5678" });
    expect(maskText(PASSBOOK)).not.toContain("30212345678");
  });
  it("reads a PAN card", () => {
    const e = extract(PAN);
    expect(e.type).toBe("pan");
    expect(e.fields).toMatchObject({ name: "MURUGAN KANDASAMY", fatherName: "KANDASAMY", dob: "1983-06-14", idLast4: "234F" });
  });
});

describe("cross-check", () => {
  it("finds the name and date-of-birth problems that stop payments", () => {
    const docs = [AADHAAR, PASSBOOK, PAN].map((t, i) => ({ id: "d" + i, ...extract(t) }));
    const issues = checkPerson({ id: "p", label: "Appa", docs: docs.map((d) => ({ id: d.id, type: d.type, fields: d.fields })), answers: { mobileLinked: "yes", bankSeeded: "no" } });
    const kinds = issues.map((i) => i.kind);
    expect(kinds).toContain("bank_not_seeded");
    expect(kinds).toContain("dob_mismatch");
    expect(issues.find((i) => i.params.docType === "bank" && i.kind.startsWith("name"))?.kind).toMatch(/name_(unsure|different_person|differs)/);
    expect(issues[0].severity).toBe("critical");
  });
});

describe("status decoder", () => {
  it("understands portal messages, typos included", () => {
    expect(decode("Payment Status: Aadhaar not seeded in NPCI")[0].entry.id).toBe("not_seeded");
    expect(decode("NAME MISMACH WITH AADHAR")[0].entry.id).toBe("name_mismatch");
    expect(decode("eKYC Status : No")[0].entry.id).toBe("ekyc_pending");
    expect(decode("Land Seeding : NO")[0].entry.id).toBe("land_seeding");
    expect(decode("FTO Processed : Yes")[0].entry.id).toBe("in_process");
    expect(decode("Account dormant / inoperative")[0].entry.id).toBe("account_problem");
  });
  it("does not invent a meaning for unrelated text", () => {
    expect(decode("hello how are you")[0].score).toBeLessThan(DECODE_THRESHOLD);
  });
});

describe("letters", () => {
  it("fills a bank letter in Tamil with the masked account", () => {
    const t = letter("bank_name", "ta", { name: "Murugan K", wrongName: "K MURUGESAN", accountLast4: "5678", date: "09-12-2026" });
    expect(t).toContain("Murugan K");
    expect(t).toContain("XXXXXX5678");
    expect(t).toContain("பொருள்");
  });
});
