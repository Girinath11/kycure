"use client";
import Link from "next/link";
import { useLang } from "../components/LangProvider";
import { Camera, Shield, Letter } from "../components/Icons";

export default function Home() {
  const { t, lang } = useLang();
  const stuck: Record<string, string[]> = {
    en: ["Aadhaar: MURUGAN K", "Bank: K MURUGESAN", "Payment failed: Name mismatch"],
    ta: ["ஆதார்: MURUGAN K", "வங்கி: K MURUGESAN", "பணம் தோல்வி: பெயர் பொருந்தவில்லை"],
    hi: ["आधार: MURUGAN K", "बैंक: K MURUGESAN", "भुगतान विफल: नाम मेल नहीं"],
  };
  return (
    <div className="wrap">
      <section className="hero">
        <div className="eyebrow">KYCure</div>
        <h1>{t("tagline")}</h1>
        <p className="lead">{t("heroSub")}</p>
        <div className="row" style={{ margin: "22px 0 18px" }}>
          <Link className="btn primary" href="/check/"><Camera />{t("startCheck")}</Link>
          <Link className="btn secondary" href="/decode/"><Letter />{t("startDecode")}</Link>
        </div>
        <div className="privacy"><Shield /><span>{t("privacy")}</span></div>
      </section>

      <section className="card" style={{ margin: "10px 0 22px", display: "grid", gap: 8 }} aria-label="Example">
        {stuck[lang].map((s, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700, color: i === 2 ? "var(--critical)" : "var(--ink)" }}>
            <span style={{ width: 10, height: 10, borderRadius: 99, background: i === 2 ? "var(--critical)" : "var(--marigold)" }} />{s}
          </div>
        ))}
      </section>

      <section className="grid3">
        {(["1", "2", "3"] as const).map((n) => (
          <div className="card" key={n}>
            <div className="step-n">{n}</div>
            <h3>{t(`how${n}t` as "how1t")}</h3>
            <p className="muted" style={{ margin: 0 }}>{t(`how${n}` as "how1")}</p>
          </div>
        ))}
      </section>
      <p className="muted" style={{ marginTop: 22 }}>{t("whoFor")}</p>
    </div>
  );
}
