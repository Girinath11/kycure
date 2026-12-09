// The family being checked. Lives in memory; kept on the phone only if the user opts in,
// and then without photos or full ID numbers.
import type { Doc, Answers } from "../../core/src/index";

export type UIDoc = Doc & { preview?: string; source: "photo" | "typed" };
export type UIPerson = { id: string; label: string; docs: UIDoc[]; answers: Answers };

const KEY = "kycure.family.v1";
export const uid = () => Math.random().toString(36).slice(2, 10);

export function loadFamily(): UIPerson[] | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as UIPerson[]) : null;
  } catch { return null; }
}
export function saveFamily(f: UIPerson[] | null) {
  try {
    if (!f) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, JSON.stringify(f.map((p) => ({ ...p, docs: p.docs.map(({ preview: _p, ...d }) => d) }))));
  } catch { /* storage unavailable: memory only */ }
}

export function demoFamily(): UIPerson[] {
  return [
    {
      id: uid(), label: "Appa", answers: { mobileLinked: "yes", bankSeeded: "no", accountActive: "yes", ekycDone: "yes" },
      docs: [
        { id: uid(), type: "aadhaar", source: "typed", fields: { name: "Murugan K", nameLocal: "முருகன் க", dob: "1968-06-14", gender: "male", idLast4: "9012" } },
        { id: uid(), type: "bank", source: "typed", fields: { name: "K MURUGESAN", ifsc: "SBIN0001234", idLast4: "5678" } },
        { id: uid(), type: "land", source: "typed", fields: { name: "Murugan Kandasamy" } },
        { id: uid(), type: "pan", source: "typed", fields: { name: "MURUGAN KANDASAMY", fatherName: "KANDASAMY", dob: "1968-06-14", idLast4: "234F" } },
      ],
    },
    {
      id: uid(), label: "Amma", answers: { mobileLinked: "no", bankSeeded: "yes", seededBankIsThis: "yes", accountActive: "no" },
      docs: [
        { id: uid(), type: "aadhaar", source: "typed", fields: { name: "Lakshmi M", nameLocal: "லட்சுமி ம", yob: 1972, gender: "female", idLast4: "3307" } },
        { id: uid(), type: "bank", source: "typed", fields: { name: "M. LATCHUMI", idLast4: "1190" } },
        { id: uid(), type: "ration", source: "typed", fields: { name: "Lakshmi M", dob: "1972-03-02" } },
      ],
    },
  ];
}
