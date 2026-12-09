"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "./LangProvider";
import { LANGS } from "../lib/i18n";
import { Logo } from "./Icons";

export function Header() {
  const { lang, setLang, t } = useLang();
  const path = usePathname();
  const on = (p: string) => (path === p || path === p + "/" ? "on" : "");
  return (
    <header className="top">
      <div className="wrap">
        <Link href="/" className="logo"><Logo /> KYCure</Link>
        <nav className="nav">
          <Link href="/check/" className={on("/check")}>{t("startCheck")}</Link>
          <Link href="/decode/" className={on("/decode")}>{t("startDecode")}</Link>
          <Link href="/about/" className={on("/about")}>{t("about")}</Link>
        </nav>
        <div className="langs" role="group" aria-label="Language">
          {LANGS.map((l) => <button key={l.id} className={lang === l.id ? "on" : ""} onClick={() => setLang(l.id)} lang={l.id}>{l.label}</button>)}
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  const { t } = useLang();
  return (
    <footer><div className="wrap"><p>{t("notGov")}</p><p>KYCure · <a href="https://github.com/Girinath11/kycure">GitHub</a></p></div></footer>
  );
}
