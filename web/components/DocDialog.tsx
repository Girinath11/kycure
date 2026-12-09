"use client";
import { useRef, useState } from "react";
import { extract, type DocType, type Fields } from "../../core/src/index";
import { useLang } from "./LangProvider";
import { docLabel } from "../lib/i18n";
import { readDocument, type OcrProgress } from "../lib/ocr";
import { uid, type UIDoc } from "../lib/state";
import { Camera, Keyboard, DOC_ICON } from "./Icons";

export const DOC_TYPES: DocType[] = ["aadhaar", "bank", "pan", "voter", "ration", "land"];

export function AddDocButtons({ onPick }: { onPick: (t: DocType) => void }) {
  const { lang } = useLang();
  return (
    <div className="doctypes">
      {DOC_TYPES.map((d) => { const I = DOC_ICON[d]; return <button key={d} className="doctype" onClick={() => onPick(d)}><I />{docLabel(lang, d)}</button>; })}
    </div>
  );
}

/** Add or edit one document: read a photo on the device, or type the details. */
export function DocDialog({ type, initial, onSave, onClose }: { type: DocType; initial?: UIDoc; onSave: (d: UIDoc) => void; onClose: () => void }) {
  const { lang, t } = useLang();
  const [mode, setMode] = useState<"choose" | "reading" | "form">(initial ? "form" : "choose");
  const [docType, setDocType] = useState<DocType>(initial?.type ?? type);
  const [fields, setFields] = useState<Fields>(initial?.fields ?? {});
  const [preview, setPreview] = useState<string | undefined>(initial?.preview);
  const [progress, setProgress] = useState<OcrProgress | null>(null);
  const [guess, setGuess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const onFile = async (f?: File | null) => {
    if (!f) return;
    setMode("reading"); setError(null);
    try {
      const r = await readDocument(f, setProgress);
      const ex = extract(r.text);
      setPreview(r.preview);
      setFields(ex.fields);
      if (ex.type !== "other" && ex.type !== "status" && ex.type !== docType) setGuess(ex.type);
      setMode("form");
    } catch {
      setError("OCR failed. Please type the details instead.");
      setMode("form");
    }
  };
  const set = (k: keyof Fields, v: string) => setFields((p) => {
    const n: Fields = { ...p };
    if (v === "") delete n[k]; else (n as Record<string, unknown>)[k] = k === "yob" ? +v : v;
    return n;
  });
  const save = () => onSave({ id: initial?.id ?? uid(), type: docType, fields, preview, source: preview ? "photo" : "typed" });
  const hasDob = docType !== "bank" && docType !== "land";
  const hasGender = docType === "aadhaar" || docType === "voter";
  const hasFather = docType === "pan" || docType === "voter" || docType === "aadhaar";

  return (
    <div className="overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="dialog stack" role="dialog" aria-modal="true" aria-label={docLabel(lang, docType)}>
        <h2>{docLabel(lang, docType)}</h2>
        {mode === "choose" && (
          <>
            <div className="row">
              <button className="btn primary" onClick={() => fileRef.current?.click()}><Camera />{t("takePhoto")}</button>
              <button className="btn secondary" onClick={() => setMode("form")}><Keyboard />{t("typeIt")}</button>
            </div>
            <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => onFile(e.target.files?.[0])} />
            <p className="muted">{t("maskedNote")}</p>
          </>
        )}
        {mode === "reading" && (
          <div className="stack">
            <p><b>{t("reading")}</b></p>
            {progress?.firstLoad && progress.stage === "loading" && <p className="muted">{t("readingFirst")}</p>}
            <div className="progress"><div style={{ width: `${Math.round((progress?.stage === "reading" ? 50 + 50 * progress.progress : 50 * (progress?.progress ?? 0)))}%` }} /></div>
          </div>
        )}
        {mode === "form" && (
          <div className="stack">
            {error && <p style={{ color: "var(--critical)" }}>{error}</p>}
            {preview && (
              <div className="row" style={{ alignItems: "flex-start" }}>
                <img src={preview} alt="" style={{ width: 160, borderRadius: 10, border: "1px solid var(--line)" }} />
                <p className="muted" style={{ flex: 1, minWidth: 180 }}>{t("maskedNote")} {t("checkFields")}</p>
              </div>
            )}
            {guess && (
              <p className="muted">{t("ocrConfidence")} <b>{docLabel(lang, guess)}</b>.{" "}
                <button className="btn ghost small" onClick={() => { setDocType(guess as DocType); setGuess(null); }}>{docLabel(lang, guess)} ✓</button></p>
            )}
            <div className="fields">
              <label className="field">{t("docType")}
                <select value={docType} onChange={(e) => setDocType(e.target.value as DocType)}>
                  {DOC_TYPES.map((d) => <option key={d} value={d}>{docLabel(lang, d)}</option>)}
                </select>
              </label>
              <label className="field">{t("name")}<input value={fields.name ?? ""} onChange={(e) => set("name", e.target.value)} autoComplete="off" /></label>
              {(docType === "aadhaar" || fields.nameLocal) && <label className="field">{t("nameLocal")}<input value={fields.nameLocal ?? ""} onChange={(e) => set("nameLocal", e.target.value)} /></label>}
              {hasDob && <label className="field">{t("dob")}<input type="date" value={fields.dob ?? ""} onChange={(e) => set("dob", e.target.value)} /></label>}
              {docType === "aadhaar" && !fields.dob && <label className="field">{t("yob")}<input inputMode="numeric" maxLength={4} value={fields.yob ?? ""} onChange={(e) => set("yob", e.target.value.replace(/\D/g, ""))} /></label>}
              {hasGender && (
                <label className="field">{t("gender")}
                  <select value={fields.gender ?? ""} onChange={(e) => set("gender", e.target.value)}>
                    <option value="">{t("notPrinted")}</option><option value="male">{t("male")}</option><option value="female">{t("female")}</option><option value="transgender">{t("transgender")}</option>
                  </select>
                </label>
              )}
              {hasFather && <label className="field">{t("fatherName")}<input value={fields.fatherName ?? ""} onChange={(e) => set("fatherName", e.target.value)} /></label>}
              <label className="field">{t("last4")}<input inputMode="numeric" maxLength={4} value={fields.idLast4 ?? ""} onChange={(e) => set("idLast4", e.target.value.slice(-4))} /></label>
            </div>
            <p className="muted">{t("checkFields")}</p>
          </div>
        )}
        <div className="row" style={{ justifyContent: "flex-end" }}>
          <button className="btn secondary small" onClick={onClose}>{t("cancel")}</button>
          {mode === "form" && <button className="btn primary small" onClick={save} disabled={!fields.name && !fields.nameLocal}>{t("save")}</button>}
        </div>
      </div>
    </div>
  );
}
