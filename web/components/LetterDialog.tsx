"use client";
import { useMemo, useState } from "react";
import { letter, LETTER_TITLES, type LetterKind, type LetterInput } from "../../core/src/index";
import { useLang } from "./LangProvider";
import { LANGS, type Lang } from "../lib/i18n";

export function LetterDialog({ kind, base, onClose }: { kind: LetterKind; base: Omit<LetterInput, "date">; onClose: () => void }) {
  const { lang, t } = useLang();
  const [lLang, setLLang] = useState<Lang>(lang);
  const [x, setX] = useState<Omit<LetterInput, "date">>(base);
  const [copied, setCopied] = useState(false);
  const today = new Date();
  const date = `${String(today.getDate()).padStart(2, "0")}-${String(today.getMonth() + 1).padStart(2, "0")}-${today.getFullYear()}`;
  const text = useMemo(() => letter(kind, lLang, { ...x, date }), [kind, lLang, x, date]);
  const f = (k: Exclude<keyof LetterInput, "date">, label: string) => (
    <label className="field">{label}<input value={(x[k] as string) ?? ""} onChange={(e) => setX({ ...x, [k]: e.target.value })} /></label>
  );
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* ignore */ } };
  const share = async () => { try { await navigator.share?.({ text }); } catch { /* cancelled */ } };
  return (
    <div className="overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="dialog stack" role="dialog" aria-modal="true" aria-label={LETTER_TITLES[kind][lang]}>
        <h2 className="no-print">{LETTER_TITLES[kind][lang]}</h2>
        <div className="fields no-print">
          <label className="field">{t("letterLang")}
            <select value={lLang} onChange={(e) => setLLang(e.target.value as Lang)}>{LANGS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}</select>
          </label>
          {(kind === "bank_seeding" || kind === "bank_name") && <>{f("bank", t("bankName"))}{f("branch", t("branch"))}</>}
          {kind === "land_name" && <>{f("village", t("village"))}{f("surveyNo", t("surveyNo"))}</>}
          {kind === "scheme_name" && f("scheme", t("scheme"))}
          {f("phone", t("phone"))}{f("place", t("place"))}
        </div>
        <div className="letter" lang={lLang}>{text}</div>
        <p className="muted no-print">{t("letterNote")}</p>
        <div className="row no-print" style={{ justifyContent: "flex-end" }}>
          <button className="btn secondary small" onClick={onClose}>{t("close")}</button>
          <button className="btn secondary small" onClick={copy}>{copied ? t("copied") : t("copy")}</button>
          {typeof navigator !== "undefined" && "share" in navigator && <button className="btn secondary small" onClick={share}>{t("share")}</button>}
          <button className="btn primary small" onClick={() => window.print()}>{t("print")}</button>
        </div>
      </div>
    </div>
  );
}
