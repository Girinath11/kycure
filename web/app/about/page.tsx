"use client";
import Link from "next/link";
import { useLang } from "../../components/LangProvider";
import { Shield } from "../../components/Icons";

const INTRO = {
  en: "KYCure checks a family's documents against each other the way government payment systems do, and explains every problem in plain words. Below is how it works and how well each part was tested.",
  ta: "அரசுப் பணம் அனுப்பும் அமைப்புகள் ஒப்பிடுவது போலவே KYCure குடும்ப ஆவணங்களை ஒன்றோடொன்று ஒப்பிட்டு, ஒவ்வொரு சிக்கலையும் எளிய மொழியில் விளக்குகிறது. இது எப்படி வேலை செய்கிறது, ஒவ்வொரு பகுதியும் எவ்வளவு சோதிக்கப்பட்டது என்பது கீழே (ஆங்கிலத்தில்).",
  hi: "KYCure परिवार के दस्तावेज़ों को आपस में वैसे ही मिलाता है जैसे सरकारी भुगतान सिस्टम मिलाते हैं, और हर समस्या सरल शब्दों में समझाता है। नीचे बताया है कि यह कैसे काम करता है और हर हिस्से की जाँच कैसे हुई (अंग्रेज़ी में)।",
};

export default function About() {
  const { t, lang } = useLang();
  return (
    <div className="wrap narrow" style={{ paddingTop: 24 }}>
      <div className="stack">
        <h1 style={{ fontSize: 32 }}>{t("about")}</h1>
        <p className="lead">{INTRO[lang]}</p>
        <div className="privacy"><Shield /><span>{t("privacy")}</span></div>

        <div className="card stack" lang="en">
          <h2>The problem</h2>
          <p>Direct Benefit Transfers go to the bank account seeded with a person's Aadhaar in the NPCI mapper, and many schemes check that the name, date of birth and gender on each record match Aadhaar. A spelling difference, an initial written differently, an unseeded or dormant account, or pending eKYC is enough to stop a payment the person is entitled to. Government portals already help people find schemes; KYCure helps after that, when the money does not arrive.</p>
        </div>

        <div className="card stack" lang="en">
          <h2>What runs on your phone</h2>
          <ol style={{ margin: 0, paddingLeft: 20 }}>
            <li><b>Document reader.</b> Tesseract OCR compiled to WebAssembly reads English, Tamil and Hindi on the device. Our extractor finds the document type and the fields that matter, fixes common OCR slips (an "S" read as "5"), and masks Aadhaar, account, PAN and voter numbers in both the text and the preview image. The photo itself is discarded.</li>
            <li><b>NaamMatch.</b> Our name matcher for Indian names: transliteration from Tamil and Devanagari, a phonetic key built for Indian spellings (Ramasamy/Ramaswamy, Lakshmi/Latchumi), token alignment that understands initials, word order and joined words, and a small neural network (19 features, 32-16 hidden units) trained with our own backpropagation and Adam code. It explains each difference instead of giving only a score.</li>
            <li><b>Cross-check engine.</b> Compares every document with Aadhaar, plus the facts the person confirms (mobile linked, bank seeded, account active, eKYC), and turns each problem into where to go, what to carry and, where it helps, a ready letter in English, Tamil or Hindi.</li>
            <li><b>Status Decoder.</b> A character n-gram TF-IDF matcher (written from scratch) maps payment and status messages, even with typos, to 13 explained causes with next steps.</li>
          </ol>
        </div>

        <div className="card stack" lang="en">
          <h2>How well it works</h2>
          <p className="muted">All numbers come from the experiment scripts in the repository. The name and status tests use data we generated, and the document images are specimens we rendered, so real-world accuracy still has to be measured with real users.</p>
          <h3>Name matching (10,000 pairs; names never seen in training)</h3>
          <table className="table">
            <thead><tr><th>Method</th><th>F1</th><th>Different father&apos;s initial caught</th></tr></thead>
            <tbody>
              <tr><td>Exact match</td><td>0.390</td><td>100% (but misses 76% of real matches)</td></tr>
              <tr><td>Jaro-Winkler</td><td>0.830</td><td>34%</td></tr>
              <tr><td>Soundex (word set)</td><td>0.890</td><td>23%</td></tr>
              <tr><td className="us">NaamMatch</td><td className="us">0.986</td><td className="us">97%</td></tr>
            </tbody>
          </table>
          <h3>Document reading (160 specimen cards, half degraded like phone photos)</h3>
          <table className="table">
            <tbody>
              <tr><td>Document type</td><td>159 / 160</td></tr>
              <tr><td>Name exactly right</td><td>91% clear · 90% phone-like</td></tr>
              <tr><td>Date of birth</td><td>100% clear · 91% phone-like</td></tr>
              <tr><td>ID numbers masked</td><td>159 / 160</td></tr>
            </tbody>
          </table>
          <p className="muted">Because OCR can still slip, every field is shown for the person to confirm before checking.</p>
          <h3>Status Decoder (42 messages worded differently from its patterns)</h3>
          <table className="table">
            <tbody>
              <tr><td>Keyword lookup</td><td>25 / 42 · with typos 13 / 42</td></tr>
              <tr><td className="us">Our TF-IDF matcher</td><td className="us">40 / 42 · with typos 39 / 42</td></tr>
            </tbody>
          </table>
        </div>

        <div className="card stack" lang="en">
          <h2>Limits</h2>
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>KYCure cannot see government or bank records. It checks the documents and answers you give, and points to the official place to confirm or fix each one.</li>
            <li>Systems differ in how strictly they compare names; KYCure flags any difference that could matter and says how risky it looks.</li>
            <li>Rules and procedures change. Always follow what the official office or website says.</li>
          </ul>
        </div>
        <p><Link href="/check/">{t("startCheck")} →</Link></p>
      </div>
    </div>
  );
}
