"use client";
import { useMemo, useState } from "react";
import { checkPerson, readinessScore, normalizeName, type Issue, type LetterKind, type LetterInput } from "../../core/src/index";
import { useLang } from "./LangProvider";
import { docLabel, type Lang } from "../lib/i18n";
import { issueText, diffText, carryLabel, WHERE, SEVERITY_LABEL } from "../lib/issues-text";
import type { UIPerson } from "../lib/state";
import { SpeakButton } from "./Speak";
import { LetterDialog } from "./LetterDialog";
import { Pin, Bag, Letter } from "./Icons";

function Ring({ value }: { value: number }) {
  const r = 46, c = 2 * Math.PI * r;
  const color = value >= 80 ? "#0e7a5f" : value >= 50 ? "#b54708" : "#b42318";
  return (
    <svg className="ring" viewBox="0 0 112 112" role="img" aria-label={`${value} / 100`}>
      <circle cx="56" cy="56" r={r} fill="none" stroke="#ece8de" strokeWidth="11" />
      <circle cx="56" cy="56" r={r} fill="none" stroke={color} strokeWidth="11" strokeLinecap="round" strokeDasharray={`${(c * value) / 100} ${c}`} transform="rotate(-90 56 56)" />
      <text x="56" y="62" textAnchor="middle" fontSize="26" fontWeight="800" fill="#18252a">{value}</text>
    </svg>
  );
}

/** Both names word by word: words that also appear on the other document are green, the rest orange. */
function NameCompare({ a, b, labelA, labelB }: { a: string; b: string; labelA: string; labelB: string }) {
  const ta = normalizeName(a).tokens, tb = normalizeName(b).tokens;
  const has = (t: { text: string }, other: typeof ta) => other.some((o) => o.text === t.text);
  const cap = (w: string) => (w.length === 1 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1));
  const show = (raw: string, toks: typeof ta, other: typeof ta) =>
    /[\u0b80-\u0bff\u0900-\u097f]/.test(raw)
      ? <span className="w">{raw}</span>
      : toks.map((w, i) => <span key={i} className={"w " + (has(w, other) ? "ok" : "diff")}>{cap(w.text)}</span>);
  return (
    <div className="names">
      <span className="muted">{labelA}</span><div>{show(a, ta, tb)}</div>
      <span className="muted">{labelB}</span><div>{show(b, tb, ta)}</div>
    </div>
  );
}

function letterFor(i: Issue): LetterKind | null {
  if (i.kind === "bank_not_seeded" || i.kind === "seeded_other_account") return "bank_seeding";
  if (i.kind === "name_differs" || i.kind === "name_unsure") {
    if (i.params.docType === "bank") return "bank_name";
    if (i.params.docType === "land") return "land_name";
  }
  return null;
}

export function Results({ person }: { person: UIPerson }) {
  const { lang, t } = useLang();
  const issues = useMemo(() => checkPerson(person), [person]);
  const score = readinessScore(issues);
  const problems = issues.filter((i) => ["critical", "high", "medium", "low"].includes(i.severity));
  const [letterOpen, setLetterOpen] = useState<{ kind: LetterKind; base: Omit<LetterInput, "date"> } | null>(null);
  const aadhaar = person.docs.find((d) => d.type === "aadhaar");
  const bank = person.docs.find((d) => d.type === "bank");

  const spoken = [
    `${t("readiness")}: ${score}.`,
    ...problems.map((i) => { const x = issueText(lang, i); return `${x.title}. ${x.detail}`; }),
  ].join(" ");

  return (
    <div className="stack">
      <div className="card score">
        <Ring value={score} />
        <div style={{ flex: 1 }}>
          <h2 style={{ marginBottom: 4 }}>{t("readiness")}</h2>
          <p style={{ margin: 0 }}>{problems.length === 0 ? t("allGood") : `${problems.length} ${t("problemsFound")}`}</p>
          <div style={{ marginTop: 10 }}><SpeakButton text={spoken} /></div>
        </div>
      </div>
      {issues.map((i, k) => {
        const x = issueText(lang, i);
        const lk = letterFor(i);
        const docName = i.params.docType ? docLabel(lang, String(i.params.docType)) : "";
        return (
          <div key={k} className={"issue " + i.severity}>
            <span className={"badge " + i.severity}>{SEVERITY_LABEL[i.severity][lang]}</span>
            <h3>{x.title}</h3>
            {i.match && i.kind.startsWith("name") && i.kind !== "name_ok" && (
              <NameCompare a={String(i.params.aadhaarName)} b={String(i.params.docName)} labelA={docLabel(lang, "aadhaar")} labelB={docName} />
            )}
            {x.detail && <p>{x.detail}</p>}
            {i.match && i.match.diffs.length > 0 && i.kind !== "name_ok" && (
              <ul className="muted" style={{ margin: "0 0 8px", paddingLeft: 18 }}>
                {i.match.diffs.map((d, j) => <li key={j}>{diffText(lang, d)}</li>)}
                <li>{lang === "ta" ? "ஒரே நபர் என்பதற்கான நிகழ்தகவு" : lang === "hi" ? "एक ही व्यक्ति होने की संभावना" : "Chance it is the same person"}: {Math.round(i.match.probability * 100)}%</li>
              </ul>
            )}
            {i.fix && (
              <div className="fixbox">
                <div><b className="row" style={{ gap: 6 }}><Pin />{t("whereToGo")}</b><ul>{i.fix.where.map((w) => <li key={w}>{WHERE[w][lang]}</li>)}</ul></div>
                <div><b className="row" style={{ gap: 6 }}><Bag />{t("whatToCarry")}</b><ul>{i.fix.carry.map((c) => <li key={c}>{carryLabel(lang, c)}</li>)}</ul></div>
              </div>
            )}
            {lk && aadhaar && (
              <div style={{ marginTop: 12 }}>
                <button className="btn secondary small" onClick={() => setLetterOpen({ kind: lk, base: {
                  name: aadhaar.fields.name ?? aadhaar.fields.nameLocal ?? "",
                  wrongName: String(i.params.docName ?? ""),
                  fatherName: aadhaar.fields.fatherName,
                  accountLast4: bank?.fields.idLast4,
                } })}><Letter />{t("makeLetter")}</button>
              </div>
            )}
          </div>
        );
      })}
      {letterOpen && <LetterDialog kind={letterOpen.kind} base={letterOpen.base} onClose={() => setLetterOpen(null)} />}
    </div>
  );
}
export type { Lang };
