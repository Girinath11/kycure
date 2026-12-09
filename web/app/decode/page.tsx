"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { decode, DECODE_THRESHOLD, type Decoded } from "../../../core/src/index";
import { useLang } from "../../components/LangProvider";
import { LANGS } from "../../lib/i18n";
import { readDocument, type OcrProgress } from "../../lib/ocr";
import { WHERE } from "../../lib/issues-text";
import { SpeakButton } from "../../components/Speak";
import { Camera, Mic, Pin } from "../../components/Icons";

const EXAMPLES = ["Aadhaar not seeded in NPCI", "Name Mismatch", "eKYC Status: No", "Land Seeding: No", "Account dormant / inoperative", "FTO Processed: Yes", "Pending for approval at State"];

export default function DecodePage() {
  const { lang, t } = useLang();
  const [text, setText] = useState("");
  const [result, setResult] = useState<Decoded | null>(null);
  const [busy, setBusy] = useState<OcrProgress | null>(null);
  const [listening, setListening] = useState(false);
  const [canListen, setCanListen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => { setCanListen(!!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)); }, []);

  const run = (s = text) => { if (s.trim()) setResult(decode(s)); };
  const photo = async (f?: File | null) => {
    if (!f) return;
    setBusy({ stage: "loading", progress: 0, firstLoad: true });
    try { const r = await readDocument(f, setBusy); setText(r.text.trim()); run(r.text); } finally { setBusy(null); }
  };
  const listen = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec = new SR();
    rec.lang = LANGS.find((l) => l.id === lang)!.speech;
    rec.onresult = (e: any) => { const s = e.results[0][0].transcript; setText(s); run(s); };
    rec.onend = () => setListening(false);
    setListening(true); rec.start();
  };
  const top = result?.[0];
  const ok = top && top.score >= DECODE_THRESHOLD;
  const others = result?.slice(1).filter((r) => r.score >= DECODE_THRESHOLD && top && r.score >= top.score * 0.75) ?? [];

  return (
    <div className="wrap narrow" style={{ paddingTop: 24 }}>
      <div className="stack">
        <div>
          <h1 style={{ fontSize: 32 }}>{t("decodeTitle")}</h1>
          <p className="muted">{t("decodeHelp")}</p>
        </div>
        <div className="card stack">
          <textarea rows={4} value={text} placeholder={t("decodePlaceholder")} onChange={(e) => setText(e.target.value)} aria-label={t("decodeTitle")} />
          <div className="row">
            <button className="btn primary" onClick={() => run()} disabled={!text.trim()}>{t("explain")}</button>
            <button className="btn secondary" onClick={() => fileRef.current?.click()}><Camera />{t("takePhoto")}</button>
            {canListen && <button className="btn secondary" onClick={listen} disabled={listening}><Mic />{listening ? t("listening") : t("speak")}</button>}
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => photo(e.target.files?.[0])} />
          </div>
          {busy && <div className="stack"><span className="muted">{t("reading")}</span><div className="progress"><div style={{ width: `${Math.round(busy.stage === "reading" ? 50 + 50 * busy.progress : 50 * busy.progress)}%` }} /></div></div>}
          <div>
            <div className="muted" style={{ marginBottom: 6 }}>{t("examples")}</div>
            <div className="examples">{EXAMPLES.map((e) => <button key={e} onClick={() => { setText(e); run(e); }}>{e}</button>)}</div>
          </div>
        </div>
        {result && !ok && <div className="card"><p style={{ margin: 0 }}>{t("notSure")}</p><p style={{ margin: "10px 0 0" }}><Link href="/check/">{t("startCheck")} →</Link></p></div>}
        {ok && top && (
          <div className={"card decoded " + top.entry.tone}>
            <div className="meter">{t("confidence")}: {Math.round(Math.min(1, top.score) * 100)}%</div>
            <h2>{top.entry.title[lang]}</h2>
            <h3 style={{ marginTop: 12 }}>{t("whatItMeans")}</h3>
            <p>{top.entry.meaning[lang]}</p>
            <h3>{t("whatToDo")}</h3>
            <ol>{top.entry.steps.map((s, i) => <li key={i}>{s[lang]}</li>)}</ol>
            <p className="row muted" style={{ gap: 6, marginTop: 10 }}><Pin />{top.entry.where.map((w) => WHERE[w][lang]).join(" · ")}</p>
            <div className="row">
              <SpeakButton text={`${top.entry.title[lang]}. ${top.entry.meaning[lang]} ${top.entry.steps.map((s) => s[lang]).join(" ")}`} />
              <Link className="btn secondary small" href="/check/">{t("startCheck")}</Link>
            </div>
          </div>
        )}
        {ok && others.length > 0 && (
          <div className="card">
            <b>{t("alsoPossible")}</b>
            <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>{others.map((o) => <li key={o.entry.id}>{o.entry.title[lang]}</li>)}</ul>
          </div>
        )}
      </div>
    </div>
  );
}
