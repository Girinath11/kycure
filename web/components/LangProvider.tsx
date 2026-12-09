"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { tr, type Key, type Lang } from "../lib/i18n";

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: Key) => string }>({ lang: "en", setLang: () => {}, t: (k) => tr("en", k) });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("kycure.lang") as Lang | null;
      if (saved === "en" || saved === "ta" || saved === "hi") setLangState(saved);
      else if (navigator.language?.startsWith("ta")) setLangState("ta");
      else if (navigator.language?.startsWith("hi")) setLangState("hi");
    } catch { /* ignore */ }
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = (l: Lang) => { setLangState(l); try { localStorage.setItem("kycure.lang", l); } catch { /* ignore */ } };
  return <Ctx.Provider value={{ lang, setLang, t: (k) => tr(lang, k) }}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx);
