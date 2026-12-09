"use client";
import { useEffect, useState } from "react";
import { useLang } from "./LangProvider";
import { LANGS } from "../lib/i18n";
import { Speaker } from "./Icons";

/** Reads text aloud with the phone's own voices (no server). */
export function SpeakButton({ text }: { text: string }) {
  const { lang, t } = useLang();
  const [speaking, setSpeaking] = useState(false);
  const [ok, setOk] = useState(false);
  useEffect(() => { setOk(typeof window !== "undefined" && "speechSynthesis" in window); }, []);
  useEffect(() => () => { if (ok) window.speechSynthesis.cancel(); }, [ok]);
  if (!ok) return null;
  const speak = () => {
    const s = window.speechSynthesis;
    if (speaking) { s.cancel(); setSpeaking(false); return; }
    const u = new SpeechSynthesisUtterance(text);
    const code = LANGS.find((l) => l.id === lang)!.speech;
    u.lang = code;
    const v = s.getVoices().find((v) => v.lang === code) ?? s.getVoices().find((v) => v.lang.startsWith(lang));
    if (v) u.voice = v;
    u.rate = 0.95;
    u.onend = () => setSpeaking(false);
    s.cancel(); s.speak(u); setSpeaking(true);
  };
  return <button className="btn secondary small no-print" onClick={speak}><Speaker />{speaking ? t("stop") : t("readAloud")}</button>;
}
