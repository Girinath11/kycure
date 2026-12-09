"use client";
import { useEffect, useState } from "react";
import type { DocType, YesNo, Answers } from "../../../core/src/index";
import { useLang } from "../../components/LangProvider";
import { docLabel } from "../../lib/i18n";
import { loadFamily, saveFamily, demoFamily, uid, type UIPerson, type UIDoc } from "../../lib/state";
import { AddDocButtons, DocDialog } from "../../components/DocDialog";
import { Results } from "../../components/Results";
import { Plus, DOC_ICON, Shield } from "../../components/Icons";

const newPerson = (label: string): UIPerson => ({ id: uid(), label, docs: [], answers: {} });

export default function CheckPage() {
  const { lang, t } = useLang();
  const [family, setFamily] = useState<UIPerson[]>([newPerson("")]);
  const [active, setActive] = useState(0);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [dialog, setDialog] = useState<{ type: DocType; doc?: UIDoc } | null>(null);
  const [remember, setRemember] = useState(false);

  useEffect(() => {
    const saved = loadFamily();
    if (saved && saved.length) { setFamily(saved); setRemember(true); }
    if (location.search.includes("demo")) { setFamily(demoFamily()); setStep(3); }
  }, []);
  useEffect(() => { if (remember) saveFamily(family); }, [family, remember]);

  const person = family[Math.min(active, family.length - 1)];
  const update = (p: UIPerson) => setFamily((f) => f.map((x) => (x.id === p.id ? p : x)));
  const saveDoc = (d: UIDoc) => { update({ ...person, docs: person.docs.some((x) => x.id === d.id) ? person.docs.map((x) => (x.id === d.id ? d : x)) : [...person.docs, d] }); setDialog(null); };
  const answer = (k: keyof Answers, v: YesNo) => update({ ...person, answers: { ...person.answers, [k]: v } });
  const label = (p: UIPerson, i: number) => p.label || (i === 0 ? t("me") : `#${i + 1}`);

  const Q = ({ k, q, help, na }: { k: keyof Answers; q: string; help?: string; na?: boolean }) => (
    <div className="q">
      <b style={{ color: "var(--ink)" }}>{q}</b>
      {help && <div className="muted">{help}</div>}
      <div className="opts">
        {(["yes", "no", "unknown"] as YesNo[]).map((v) => (
          <button key={v} className={"opt " + (person.answers[k] === v ? "on" : "")} onClick={() => answer(k, v)}>{v === "yes" ? t("yes") : v === "no" ? t("no") : na ? t("notApplicable") : t("dontKnow")}</button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="wrap narrow" style={{ paddingTop: 24 }}>
      <div className="stack">
        <div className="card stack">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <b style={{ color: "var(--ink)" }}>{t("family")}</b>
            <button className="btn ghost small" onClick={() => { setFamily(demoFamily()); setActive(0); setStep(3); }}>{t("tryDemo")}</button>
          </div>
          <div className="people">
            {family.map((p, i) => (
              <button key={p.id} className={"chip " + (i === active ? "on" : "")} onClick={() => setActive(i)}>{label(p, i)} · {p.docs.length}</button>
            ))}
            <button className="chip" onClick={() => { setFamily((f) => [...f, newPerson("")]); setActive(family.length); setStep(1); }}><Plus />{t("addPerson")}</button>
          </div>
          <label className="field">{t("personName")}<input value={person.label} onChange={(e) => update({ ...person, label: e.target.value })} /></label>
        </div>

        <div className="row" role="tablist">
          {([1, 2, 3] as const).map((s) => (
            <button key={s} role="tab" aria-selected={step === s} className={"chip " + (step === s ? "on" : "")} onClick={() => setStep(s)}>{t(s === 1 ? "step1" : s === 2 ? "step2" : "step3")}</button>
          ))}
        </div>

        {step === 1 && (
          <div className="card stack">
            <p className="muted" style={{ margin: 0 }}>{t("step1help")}</p>
            {person.docs.map((d) => {
              const I = DOC_ICON[d.type];
              return (
                <div key={d.id} className="doc">
                  {d.preview ? <img src={d.preview} alt="" /> : <div className="ph"><I /></div>}
                  <div style={{ flex: 1 }}>
                    <b style={{ color: "var(--ink)" }}>{docLabel(lang, d.type)}</b>
                    <dl className="kv">
                      {d.fields.name && <><dt>{t("name")}</dt><dd>{d.fields.name}</dd></>}
                      {d.fields.nameLocal && <><dt>{t("nameLocal")}</dt><dd>{d.fields.nameLocal}</dd></>}
                      {(d.fields.dob || d.fields.yob) && <><dt>{t("dob")}</dt><dd>{d.fields.dob ? d.fields.dob.split("-").reverse().join("/") : d.fields.yob}</dd></>}
                      {d.fields.gender && <><dt>{t("gender")}</dt><dd>{t(d.fields.gender)}</dd></>}
                      {d.fields.idLast4 && <><dt>{t("last4").split(" (")[0]}</dt><dd>…{d.fields.idLast4}</dd></>}
                    </dl>
                  </div>
                  <div className="stack" style={{ gap: 4 }}>
                    <button className="btn ghost small" onClick={() => setDialog({ type: d.type, doc: d })}>{t("edit")}</button>
                    <button className="btn ghost small" onClick={() => update({ ...person, docs: person.docs.filter((x) => x.id !== d.id) })}>{t("remove")}</button>
                  </div>
                </div>
              );
            })}
            <AddDocButtons onPick={(type) => setDialog({ type })} />
            <div className="privacy"><Shield /><span>{t("privacy")}</span></div>
            <div className="row" style={{ justifyContent: "flex-end" }}><button className="btn primary" disabled={!person.docs.length} onClick={() => setStep(2)}>{t("next")}</button></div>
          </div>
        )}

        {step === 2 && (
          <div className="card">
            <Q k="mobileLinked" q={t("qMobile")} help={t("qMobileHelp")} />
            <Q k="bankSeeded" q={t("qSeeded")} help={t("qSeededHelp")} />
            {person.answers.bankSeeded === "yes" && <Q k="seededBankIsThis" q={t("qSeededThis")} />}
            <Q k="accountActive" q={t("qActive")} />
            <Q k="ekycDone" q={t("qEkyc")} na />
            <div className="row" style={{ justifyContent: "space-between", marginTop: 12 }}>
              <button className="btn secondary" onClick={() => setStep(1)}>{t("back")}</button>
              <button className="btn primary" onClick={() => setStep(3)}>{t("seeResult")}</button>
            </div>
          </div>
        )}

        {step === 3 && <Results person={person} />}

        <label className="row card" style={{ cursor: "pointer", alignItems: "flex-start" }}>
          <input type="checkbox" checked={remember} onChange={(e) => { setRemember(e.target.checked); if (!e.target.checked) saveFamily(null); }} style={{ width: 22, height: 22, marginTop: 3 }} />
          <span><b style={{ color: "var(--ink)" }}>{t("saveOnPhone")}</b><br /><span className="muted">{t("saveOnPhoneHelp")}</span></span>
        </label>
      </div>
      {dialog && <DocDialog type={dialog.type} initial={dialog.doc} onSave={saveDoc} onClose={() => setDialog(null)} />}
    </div>
  );
}
